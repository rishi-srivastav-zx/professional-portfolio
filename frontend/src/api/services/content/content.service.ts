import type { BlogContentBlock } from "@/types";
import { axiosClient } from "../../client/axiosClient";
import { API_ENDPOINTS } from "../../constants/apiEndpoints";

export type ContentLifecycleStatus = "DRAFT" | "QUEUE" | "LIVE";

export interface ContentRecord {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: BlogContentBlock[];
  category: string;
  tags: string[];
  author: string;
  featuredImage: string;
  featuredImageFileId: string | null;
  featuredAlt: string;
  readTime: string;
  featured: boolean;
  metaTitle: string | null;
  metaDescription: string | null;
  keywords: string[];
  canonicalUrl: string | null;
  status: ContentLifecycleStatus;
  queueOrder: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContentListParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: ContentLifecycleStatus | "NON_LIVE" | "ALL";
  sort?: "newest" | "oldest" | "updated" | "queueOrder";
}

export interface ContentListResponse {
  success: boolean;
  items: ContentRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  counts: {
    total: number;
    draft: number;
    queue: number;
    live: number;
  };
  categories: Array<{ name: string; count: number }>;
}

export interface ContentMutationPayload {
  title: string;
  slug: string;
  excerpt: string;
  content: string | BlogContentBlock[];
  category: string;
  tags: string[];
  author: string;
  featuredImage: string;
  featuredImageFileId?: string | null;
  featuredAlt?: string;
  readTime?: string;
  featured?: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
  keywords?: string[];
  canonicalUrl?: string | null;
  status?: "DRAFT" | "QUEUE";
}

export interface ParsedImportRow {
  rowNumber: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  author: string;
  featuredImage: string;
  metaTitle: string | null;
  metaDescription: string | null;
  keywords: string[];
  status: "DRAFT" | "QUEUE";
}

export interface ImportRowError {
  rowNumber: number;
  title: string;
  slug: string;
  errors: string[];
}

export interface BulkPreviewResponse {
  success: boolean;
  validRows: ParsedImportRow[];
  invalidRows: ImportRowError[];
  headerErrors: string[];
  summary: {
    totalRows: number;
    validCount: number;
    invalidCount: number;
  };
}

export interface BulkCommitResponse {
  success: boolean;
  importedCount: number;
  failedCount: number;
  failed: Array<{ slug: string; title: string; error: string }>;
  items: ContentRecord[];
}

export const contentService = {
  async list(params: ContentListParams): Promise<ContentListResponse> {
    const { data } = await axiosClient.get<ContentListResponse>(
      API_ENDPOINTS.CONTENT.BASE,
      { params },
    );
    return data;
  },

  async getById(id: string): Promise<ContentRecord> {
    const { data } = await axiosClient.get<{ success: boolean; data: ContentRecord }>(
      `${API_ENDPOINTS.CONTENT.BASE}/${id}`,
    );
    return data.data;
  },

  async create(payload: ContentMutationPayload): Promise<ContentRecord> {
    const { data } = await axiosClient.post<{ success: boolean; data: ContentRecord }>(
      API_ENDPOINTS.CONTENT.BASE,
      payload,
    );
    return data.data;
  },

  async update(
    id: string,
    payload: Omit<Partial<ContentMutationPayload>, "status">,
  ): Promise<ContentRecord> {
    const { data } = await axiosClient.patch<{ success: boolean; data: ContentRecord }>(
      `${API_ENDPOINTS.CONTENT.BASE}/${id}`,
      payload,
    );
    return data.data;
  },

  async publish(id: string): Promise<ContentRecord> {
    const { data } = await axiosClient.post<{ success: boolean; data: ContentRecord }>(
      `${API_ENDPOINTS.CONTENT.BASE}/${id}/publish`,
    );
    return data.data;
  },

  async moveToQueue(id: string): Promise<ContentRecord> {
    const { data } = await axiosClient.post<{ success: boolean; data: ContentRecord }>(
      `${API_ENDPOINTS.CONTENT.BASE}/${id}/queue`,
    );
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await axiosClient.delete(`${API_ENDPOINTS.CONTENT.BASE}/${id}`);
  },

  async bulkDelete(ids: string[]): Promise<number> {
    const { data } = await axiosClient.post<{ success: boolean; deletedCount: number }>(
      API_ENDPOINTS.CONTENT.BULK_DELETE,
      { ids },
    );
    return data.deletedCount;
  },

  async bulkStatus(ids: string[], status: ContentLifecycleStatus): Promise<number> {
    const { data } = await axiosClient.post<{ success: boolean; updatedCount: number }>(
      API_ENDPOINTS.CONTENT.BULK_STATUS,
      { ids, status },
    );
    return data.updatedCount;
  },

  async downloadTemplate(format: "xlsx" | "csv"): Promise<void> {
    const response = await axiosClient.get<Blob>(API_ENDPOINTS.CONTENT.TEMPLATE, {
      params: { format },
      responseType: "blob",
    });
    const url = window.URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = `content-queue-template.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  async previewBulkImport(file: File): Promise<BulkPreviewResponse> {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await axiosClient.post<BulkPreviewResponse>(
      API_ENDPOINTS.CONTENT.BULK_PREVIEW,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return data;
  },

  async commitBulkImport(rows: ParsedImportRow[]): Promise<BulkCommitResponse> {
    const { data } = await axiosClient.post<BulkCommitResponse>(
      API_ENDPOINTS.CONTENT.BULK_COMMIT,
      { rows },
    );
    return data;
  },

  async uploadImageToImageKit(
    file: File,
    folder = "/portfolio/blogs",
    preset: "blogFeatured" | "blogContent" | "profile" | "projectThumbnail" | "default" = "blogFeatured",
  ): Promise<{
    fileId: string;
    url: string;
    name: string;
    width: number;
    height: number;
    size: number;
    compression?: {
      originalSize: number;
      compressedSize: number;
      compressionPercent: number;
      format: string;
    };
  }> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);
    formData.append("preset", preset);
    const { data } = await axiosClient.post<{
      success: boolean;
      data: {
        fileId: string;
        url: string;
        name: string;
        width: number;
        height: number;
        size: number;
        compression?: {
          originalSize: number;
          compressedSize: number;
          compressionPercent: number;
          format: string;
        };
      };
    }>(API_ENDPOINTS.MEDIA.UPLOAD, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.data;
  },

  async listMedia(): Promise<{
    configured: boolean;
    items: Array<{
      fileId: string;
      name: string;
      url: string;
      thumbnailUrl: string;
      size: number;
      width: number;
      height: number;
      fileType: string;
      filePath: string;
      createdAt: string;
    }>;
  }> {
    const { data } = await axiosClient.get<{
      success: boolean;
      configured: boolean;
      items: Array<{
        fileId: string;
        name: string;
        url: string;
        thumbnailUrl: string;
        size: number;
        width: number;
        height: number;
        fileType: string;
        filePath: string;
        createdAt: string;
      }>;
    }>(API_ENDPOINTS.MEDIA.BASE);
    return { configured: data.configured, items: data.items };
  },

  async deleteMedia(fileId: string): Promise<void> {
    await axiosClient.delete(`${API_ENDPOINTS.MEDIA.BASE}/${fileId}`);
  },
};
