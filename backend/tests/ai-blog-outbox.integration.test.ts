import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { prisma } from "../src/config/database.js";
import {
  bulkUpdateContentStatus,
  createContentItem,
  deleteContentItem,
  publishContentItem,
  updateContentItem,
} from "../src/services/content.service.js";
import { enqueueSyncOutboxEvent } from "../src/services/ai/ingestion/outbox-worker.service.js";

describe("Step 05.1 Integration — Blog CMS Transactional Outbox", () => {
  let blogId: string | null = null;
  const rollbackId = `rollback-blog-${Date.now()}`;

  after(async () => {
    if (blogId) {
      await prisma.syncOutboxEvent
        .deleteMany({ where: { entityType: "BLOG", entityId: blogId } })
        .catch(() => undefined);
      await prisma.contentItem.deleteMany({ where: { id: blogId } }).catch(() => undefined);
    }
    await prisma.syncOutboxEvent
      .deleteMany({ where: { entityType: "BLOG", entityId: rollbackId } })
      .catch(() => undefined);
    await prisma.$disconnect();
  });

  it("enqueues atomic outbox events on publish/update/unpublish/delete, prevents duplicate pending events, and rolls back cleanly", async () => {
    const suffix = Date.now();

    // 1. Create DRAFT/QUEUE article (does NOT enqueue public indexing outbox event yet)
    const created = await createContentItem({
      title: `Outbox Blog ${suffix}`,
      slug: `outbox-blog-${suffix}`,
      excerpt: "Testing atomic transactional outbox for blog articles.",
      content: [{ type: "paragraph", text: "Initial blog body." }],
      category: "Engineering",
      tags: ["PostgreSQL", "RAG"],
      author: "Rishi",
      featuredImage: "https://ik.imagekit.io/demo/blog.png",
      featuredAlt: "Outbox Blog",
      readTime: "3 min read",
      featured: false,
      keywords: [],
      status: "QUEUE",
    });
    blogId = created.id;

    const afterCreate = await prisma.syncOutboxEvent.count({
      where: { entityType: "BLOG", entityId: blogId },
    });
    assert.equal(afterCreate, 0);

    // 2. Publish article → atomically enqueues UPSERT event
    const published = await publishContentItem(blogId);
    assert.equal(published.status, "LIVE");

    const afterPublish = await prisma.syncOutboxEvent.findMany({
      where: { entityType: "BLOG", entityId: blogId, status: "PENDING" },
    });
    assert.equal(afterPublish.length, 1);
    assert.equal(afterPublish[0].operation, "UPSERT");

    // 3. Update article while event is PENDING → deduplicates (still 1 pending event!)
    await updateContentItem(blogId, { excerpt: "Updated excerpt text." });
    const afterUpdate = await prisma.syncOutboxEvent.findMany({
      where: { entityType: "BLOG", entityId: blogId, status: "PENDING" },
    });
    assert.equal(afterUpdate.length, 1);
    assert.equal(afterUpdate[0].operation, "UPSERT");

    // 4. Unpublish via bulkUpdateContentStatus(DRAFT) → still 1 collapsed PENDING UPSERT
    await bulkUpdateContentStatus([blogId], "DRAFT");
    const afterUnpublish = await prisma.syncOutboxEvent.findMany({
      where: { entityType: "BLOG", entityId: blogId, status: "PENDING" },
    });
    assert.equal(afterUnpublish.length, 1);
    assert.equal(afterUnpublish[0].operation, "UPSERT");

    // 5. Delete article → collapses pending event to DELETE atomically
    await deleteContentItem(blogId);
    const afterDelete = await prisma.syncOutboxEvent.findMany({
      where: { entityType: "BLOG", entityId: blogId, status: "PENDING" },
    });
    assert.equal(afterDelete.length, 1);
    assert.equal(afterDelete[0].operation, "DELETE");

    // Clean up deleted blog's outbox row
    await prisma.syncOutboxEvent.deleteMany({
      where: { entityType: "BLOG", entityId: blogId },
    });
    blogId = null;

    // 6. Transaction rollback leaves ZERO orphan outbox events
    await assert.rejects(() =>
      prisma.$transaction(async (tx) => {
        await enqueueSyncOutboxEvent(tx, {
          entityType: "BLOG",
          entityId: rollbackId,
          operation: "UPSERT",
        });
        throw new Error("Simulated transaction failure");
      }),
    );

    const orphanCount = await prisma.syncOutboxEvent.count({
      where: { entityType: "BLOG", entityId: rollbackId },
    });
    assert.equal(orphanCount, 0);
  });
});
