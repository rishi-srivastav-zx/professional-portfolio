import { ContentLifecycleStatus, Prisma, type ContentItem } from "@prisma/client";
import { prisma } from "../config/database.js";
import { safeDeleteImageKitAsset } from "./imagekit.service.js";
import { AppError } from "../utils/appError.js";
import {
  estimateReadTimeFromContent,
  type BulkCommitRow,
  type CreateContentInput,
  type ListContentQuery,
  type UpdateContentInput,
} from "../validators/content.validator.js";

function mapPrismaError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      throw new AppError("A content item with this slug already exists.", 409);
    }
    if (error.code === "P2025") {
      throw new AppError("Content item not found.", 404);
    }
  }
  throw error;
}

export async function listContentItems(query: ListContentQuery) {
  const { page, limit, search, category, status, sort } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.ContentItemWhereInput = {};

  if (status === "NON_LIVE") {
    where.status = { in: [ContentLifecycleStatus.DRAFT, ContentLifecycleStatus.QUEUE] };
  } else if (status !== "ALL") {
    where.status = status;
  }

  if (category && category !== "all" && category !== "All Categories") {
    where.category = category;
  }

  if (search && search.trim().length > 0) {
    const q = search.trim();
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
      { author: { contains: q, mode: "insensitive" } },
    ];
  }

  let orderBy: Prisma.ContentItemOrderByWithRelationInput[];
  switch (sort) {
    case "oldest":
      orderBy = [{ createdAt: "asc" }];
      break;
    case "updated":
      orderBy = [{ updatedAt: "desc" }];
      break;
    case "queueOrder":
      orderBy = [{ queueOrder: "asc" }, { createdAt: "asc" }];
      break;
    case "newest":
    default:
      orderBy = [{ createdAt: "desc" }];
      break;
  }

  const [items, totalFiltered, draftCount, queueCount, liveCount, categoryGroups] =
    await Promise.all([
      prisma.contentItem.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      prisma.contentItem.count({ where }),
      prisma.contentItem.count({ where: { status: ContentLifecycleStatus.DRAFT } }),
      prisma.contentItem.count({ where: { status: ContentLifecycleStatus.QUEUE } }),
      prisma.contentItem.count({ where: { status: ContentLifecycleStatus.LIVE } }),
      prisma.contentItem.groupBy({
        by: ["category"],
        _count: { category: true },
        orderBy: { category: "asc" },
      }),
    ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total: totalFiltered,
      totalPages: Math.max(1, Math.ceil(totalFiltered / limit)),
    },
    counts: {
      total: draftCount + queueCount + liveCount,
      draft: draftCount,
      queue: queueCount,
      live: liveCount,
    },
    categories: categoryGroups.map((g) => ({
      name: g.category,
      count: g._count.category,
    })),
  };
}

export async function getContentById(id: string): Promise<ContentItem> {
  const item = await prisma.contentItem.findUnique({ where: { id } });
  if (!item) {
    throw new AppError("Content item not found.", 404);
  }
  return item;
}

export async function getPublicLiveContent(limit = 50): Promise<ContentItem[]> {
  return prisma.contentItem.findMany({
    where: { status: ContentLifecycleStatus.LIVE },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: Math.min(100, Math.max(1, limit)),
  });
}

export async function getPublicLiveBySlug(slug: string): Promise<ContentItem> {
  const item = await prisma.contentItem.findFirst({
    where: { slug, status: ContentLifecycleStatus.LIVE },
  });
  if (!item) {
    throw new AppError("Published article not found.", 404);
  }
  return item;
}

export async function createContentItem(
  input: CreateContentInput,
  userId?: string,
): Promise<ContentItem> {
  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.contentItem.findUnique({
        where: { slug: input.slug },
        select: { id: true },
      });
      if (existing) {
        throw new AppError(`Slug "${input.slug}" already exists.`, 409);
      }

      const maxOrderAgg = await tx.contentItem.aggregate({
        where: { status: { in: [ContentLifecycleStatus.DRAFT, ContentLifecycleStatus.QUEUE] } },
        _max: { queueOrder: true },
      });
      const nextQueueOrder = (maxOrderAgg._max.queueOrder ?? 0) + 1;

      return tx.contentItem.create({
        data: {
          title: input.title,
          slug: input.slug,
          excerpt: input.excerpt,
          content: input.content as Prisma.InputJsonValue,
          category: input.category,
          tags: input.tags,
          author: input.author,
          featuredImage: input.featuredImage,
          featuredImageFileId: input.featuredImageFileId ?? null,
          featuredAlt: input.featuredAlt || input.title,
          readTime: input.readTime || estimateReadTimeFromContent(input.content),
          featured: input.featured ?? false,
          metaTitle: input.metaTitle ?? null,
          metaDescription: input.metaDescription ?? null,
          keywords: input.keywords ?? [],
          canonicalUrl: input.canonicalUrl ?? null,
          status: input.status ?? ContentLifecycleStatus.QUEUE,
          queueOrder: nextQueueOrder,
          publishedAt: null,
          createdById: userId ?? null,
        },
      });
    });
  } catch (error) {
    mapPrismaError(error);
  }
}

/**
 * Editing an item strictly PRESERVES its lifecycle `status`, `queueOrder`, and `publishedAt`!
 * - Editing a QUEUE item keeps it in QUEUE (never publishes).
 * - Editing a LIVE item keeps it LIVE (never moves it back to Queue).
 */
export async function updateContentItem(
  id: string,
  input: UpdateContentInput,
): Promise<ContentItem> {
  let oldFileIdToClean: string | null = null;
  let updated: ContentItem;

  try {
    updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.contentItem.findUnique({ where: { id } });
      if (!existing) {
        throw new AppError("Content item not found.", 404);
      }

      if (input.slug && input.slug !== existing.slug) {
        const collision = await tx.contentItem.findUnique({
          where: { slug: input.slug },
          select: { id: true },
        });
        if (collision) {
          throw new AppError(`Slug "${input.slug}" already exists.`, 409);
        }
      }

      if (
        input.featuredImageFileId !== undefined &&
        existing.featuredImageFileId &&
        input.featuredImageFileId !== existing.featuredImageFileId
      ) {
        oldFileIdToClean = existing.featuredImageFileId;
      }

      return tx.contentItem.update({
        where: { id },
        data: {
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.slug !== undefined ? { slug: input.slug } : {}),
          ...(input.excerpt !== undefined ? { excerpt: input.excerpt } : {}),
          ...(input.content !== undefined
            ? {
                content: input.content as Prisma.InputJsonValue,
                readTime: input.readTime || estimateReadTimeFromContent(input.content),
              }
            : input.readTime !== undefined
              ? { readTime: input.readTime }
              : {}),
          ...(input.category !== undefined ? { category: input.category } : {}),
          ...(input.tags !== undefined ? { tags: input.tags } : {}),
          ...(input.author !== undefined ? { author: input.author } : {}),
          ...(input.featuredImage !== undefined ? { featuredImage: input.featuredImage } : {}),
          ...(input.featuredImageFileId !== undefined
            ? { featuredImageFileId: input.featuredImageFileId }
            : {}),
          ...(input.featuredAlt !== undefined ? { featuredAlt: input.featuredAlt } : {}),
          ...(input.featured !== undefined ? { featured: input.featured } : {}),
          ...(input.metaTitle !== undefined ? { metaTitle: input.metaTitle } : {}),
          ...(input.metaDescription !== undefined ? { metaDescription: input.metaDescription } : {}),
          ...(input.keywords !== undefined ? { keywords: input.keywords } : {}),
          ...(input.canonicalUrl !== undefined ? { canonicalUrl: input.canonicalUrl } : {}),
          // Explicitly preserve lifecycle state:
          status: existing.status,
          queueOrder: existing.queueOrder,
          publishedAt: existing.publishedAt,
        },
      });
    });
  } catch (error) {
    mapPrismaError(error);
  }

  // Delete old ImageKit asset ONLY after DB update succeeded and if unshared
  if (oldFileIdToClean) {
    void safeDeleteImageKitAsset(oldFileIdToClean, { excludeContentId: id });
  }

  return updated;
}

export async function publishContentItem(id: string): Promise<ContentItem> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.contentItem.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Content item not found.", 404);
    }
    if (existing.status === ContentLifecycleStatus.LIVE) {
      throw new AppError("This content item is already live.", 409);
    }

    return tx.contentItem.update({
      where: { id },
      data: {
        status: ContentLifecycleStatus.LIVE,
        publishedAt: existing.publishedAt ?? new Date(),
      },
    });
  });
}

export async function moveContentToQueue(id: string): Promise<ContentItem> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.contentItem.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Content item not found.", 404);
    }
    if (existing.status === ContentLifecycleStatus.LIVE) {
      throw new AppError("Live items cannot be moved back to Queue via this action.", 409);
    }

    const maxOrderAgg = await tx.contentItem.aggregate({
      where: { status: ContentLifecycleStatus.QUEUE },
      _max: { queueOrder: true },
    });

    return tx.contentItem.update({
      where: { id },
      data: {
        status: ContentLifecycleStatus.QUEUE,
        queueOrder: existing.queueOrder || (maxOrderAgg._max.queueOrder ?? 0) + 1,
      },
    });
  });
}

export async function deleteContentItem(id: string): Promise<void> {
  let fileIdToClean: string | null = null;
  try {
    const existing = await prisma.contentItem.findUnique({
      where: { id },
      select: { featuredImageFileId: true },
    });
    if (!existing) {
      throw new AppError("Content item not found.", 404);
    }
    fileIdToClean = existing.featuredImageFileId;
    await prisma.contentItem.delete({ where: { id } });
  } catch (error) {
    mapPrismaError(error);
  }

  // Safely clean up unshared ImageKit asset after DB delete
  if (fileIdToClean) {
    void safeDeleteImageKitAsset(fileIdToClean);
  }
}

export async function bulkDeleteContentItems(ids: string[]): Promise<number> {
  const existing = await prisma.contentItem.findMany({
    where: { id: { in: ids } },
    select: { featuredImageFileId: true },
  });
  const fileIds = Array.from(
    new Set(
      existing
        .map((r) => r.featuredImageFileId)
        .filter((fid): fid is string => Boolean(fid)),
    ),
  );

  const result = await prisma.contentItem.deleteMany({
    where: { id: { in: ids } },
  });

  for (const fid of fileIds) {
    void safeDeleteImageKitAsset(fid);
  }

  return result.count;
}

export async function bulkUpdateContentStatus(
  ids: string[],
  status: ContentLifecycleStatus,
): Promise<number> {
  return prisma.$transaction(async (tx) => {
    if (status === ContentLifecycleStatus.LIVE) {
      const res = await tx.contentItem.updateMany({
        where: {
          id: { in: ids },
          status: { not: ContentLifecycleStatus.LIVE },
        },
        data: {
          status: ContentLifecycleStatus.LIVE,
          publishedAt: new Date(),
        },
      });
      return res.count;
    }

    const res = await tx.contentItem.updateMany({
      where: { id: { in: ids } },
      data: {
        status,
        ...(status === ContentLifecycleStatus.DRAFT ? { publishedAt: null } : {}),
      },
    });
    return res.count;
  });
}

export async function getAllExistingSlugs(): Promise<Set<string>> {
  const rows = await prisma.contentItem.findMany({
    select: { slug: true },
  });
  return new Set(rows.map((r) => r.slug));
}

export async function bulkImportContentRows(
  rows: BulkCommitRow[],
  userId?: string,
) {
  return prisma.$transaction(async (tx) => {
    const existingRows = await tx.contentItem.findMany({
      select: { slug: true },
    });
    const existingSlugs = new Set(existingRows.map((r) => r.slug));

    const maxOrderAgg = await tx.contentItem.aggregate({
      where: { status: { in: [ContentLifecycleStatus.DRAFT, ContentLifecycleStatus.QUEUE] } },
      _max: { queueOrder: true },
    });
    let nextOrder = (maxOrderAgg._max.queueOrder ?? 0) + 1;

    const imported: ContentItem[] = [];
    const failed: Array<{ slug: string; title: string; error: string }> = [];

    for (const row of rows) {
      if (existingSlugs.has(row.slug)) {
        failed.push({
          slug: row.slug,
          title: row.title,
          error: `Duplicate slug "${row.slug}" already exists.`,
        });
        continue;
      }

      const created = await tx.contentItem.create({
        data: {
          title: row.title,
          slug: row.slug,
          excerpt: row.excerpt,
          content: row.content as Prisma.InputJsonValue,
          category: row.category,
          tags: row.tags,
          author: row.author,
          featuredImage: row.featuredImage,
          featuredAlt: row.featuredAlt || row.title,
          readTime: row.readTime || estimateReadTimeFromContent(row.content),
          featured: false,
          metaTitle: row.metaTitle ?? null,
          metaDescription: row.metaDescription ?? null,
          keywords: row.keywords ?? [],
          canonicalUrl: row.canonicalUrl ?? null,
          status:
            row.status === ContentLifecycleStatus.DRAFT
              ? ContentLifecycleStatus.DRAFT
              : ContentLifecycleStatus.QUEUE,
          queueOrder: nextOrder,
          publishedAt: null,
          createdById: userId ?? null,
        },
      });

      existingSlugs.add(row.slug);
      nextOrder += 1;
      imported.push(created);
    }

    return {
      importedCount: imported.length,
      failedCount: failed.length,
      failed,
      items: imported,
    };
  });
}
