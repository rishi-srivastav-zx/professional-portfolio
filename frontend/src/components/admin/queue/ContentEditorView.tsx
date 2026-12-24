"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  Save,
  Upload,
} from "lucide-react";
import {
  contentService,
  type ContentMutationPayload,
  type ContentRecord,
} from "@/api/services/content/content.service";
import { getErrorMessage } from "@/api/utils/errorHandler";
import JoditEditorWrapper from "@/components/shared/JoditEditorWrapper";
import { useCms } from "@/lib/cms";
import { PROFILE } from "@/lib/profile";
import type { BlogCategory, BlogPost } from "@/types";
import {
  ConfirmDialog,
  ImagePickerField,
  TagInput,
} from "../AdminPrimitives";
import { BlogPreviewModal } from "../blog/BlogPreviewModal";
import { BlogSeoStep } from "../blog/BlogSeoStep";
import {
  BLOG_EDITOR_CATEGORIES,
  isValidBlogSlug,
  slugifyBlog,
} from "../blog/blogUtils";

type StepId = 0 | 1 | 2 | 3;

const STEPS = [
  { id: 0 as StepId, label: "Basic Info", short: "Title & slug", icon: FileText },
  { id: 1 as StepId, label: "Featured Image", short: "Cover & alt", icon: ImageIcon },
  { id: 2 as StepId, label: "Content", short: "Rich editor", icon: Layers },
  { id: 3 as StepId, label: "SEO Settings", short: "Meta & OG", icon: Globe },
] as const;

function extractHtmlFromBlocks(record?: ContentRecord | null): string {
  if (!record) return "";
  if (typeof record.content === "string") return record.content;
  if (!Array.isArray(record.content)) return "";
  return record.content
    .map((block) => {
      if (block.type === "paragraph") return block.text;
      if (block.type === "heading") return `<h${block.level} id="${block.id}">${block.text}</h${block.level}>`;
      if (block.type === "quote") return `<blockquote>${block.text}</blockquote>`;
      if (block.type === "callout") return `<aside><strong>${block.title}</strong><p>${block.text}</p></aside>`;
      if (block.type === "code") return `<pre><code>${block.code}</code></pre>`;
      if (block.type === "list") {
        const tag = block.ordered ? "ol" : "ul";
        return `<${tag}>${block.items.map((i) => `<li>${i}</li>`).join("")}</${tag}>`;
      }
      return "";
    })
    .join("\n");
}

interface ContentEditorViewProps {
  record: ContentRecord | null;
  contextLabel: "queue" | "live";
  onSaved: (saved: ContentRecord) => void;
  onCancel: () => void;
}

export function ContentEditorView({
  record,
  contextLabel,
  onSaved,
  onCancel,
}: ContentEditorViewProps) {
  const { notify, addMediaAsset } = useCms();
  const isEditing = Boolean(record);

  const [currentStep, setCurrentStep] = useState<StepId>(0);
  const [title, setTitle] = useState(record?.title ?? "");
  const [slug, setSlug] = useState(record?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [excerpt, setExcerpt] = useState(record?.excerpt ?? "");
  const [category, setCategory] = useState(record?.category ?? "Development");
  const [tags, setTags] = useState<string[]>(record?.tags ?? []);
  const [author, setAuthor] = useState(record?.author ?? "");
  const [featuredImage, setFeaturedImage] = useState(record?.featuredImage ?? "");
  const [featuredImageFileId, setFeaturedImageFileId] = useState<string | null>(
    record?.featuredImageFileId ?? null,
  );
  const [uploadingImage, setUploadingImage] = useState(false);
  const [featuredAlt, setFeaturedAlt] = useState(record?.featuredAlt ?? "");
  const [htmlContent, setHtmlContent] = useState(() => extractHtmlFromBlocks(record));
  const [metaTitle, setMetaTitle] = useState(record?.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = useState(record?.metaDescription ?? "");
  const [keywords, setKeywords] = useState<string[]>(record?.keywords ?? []);
  const [canonicalUrl, setCanonicalUrl] = useState(record?.canonicalUrl ?? "");

  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);

  const isDirty = useMemo(() => {
    if (!record) {
      return Boolean(title || excerpt || htmlContent);
    }
    return (
      title !== record.title ||
      slug !== record.slug ||
      excerpt !== record.excerpt ||
      category !== record.category ||
      author !== record.author ||
      featuredImage !== record.featuredImage ||
      htmlContent !== extractHtmlFromBlocks(record) ||
      metaTitle !== (record.metaTitle ?? "") ||
      metaDescription !== (record.metaDescription ?? "")
    );
  }, [record, title, slug, excerpt, category, author, featuredImage, htmlContent, metaTitle, metaDescription]);

  const validate = (): { ok: boolean; firstStep: StepId | null } => {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Title is required.";
    const cleanSlug = slug.trim();
    if (!cleanSlug) next.slug = "Slug is required.";
    else if (!isValidBlogSlug(cleanSlug)) next.slug = "Use lowercase letters, numbers, and hyphens only.";
    if (!excerpt.trim()) next.excerpt = "Excerpt is required.";
    if (!featuredImage.trim()) next.featuredImage = "Featured image URL is required.";
    if (!htmlContent.replace(/<[^>]+>/g, "").trim()) next.content = "Content is required.";

    setErrors(next);
    if (next.title || next.slug || next.excerpt) return { ok: false, firstStep: 0 };
    if (next.featuredImage) return { ok: false, firstStep: 1 };
    if (next.content) return { ok: false, firstStep: 2 };
    return { ok: true, firstStep: null };
  };

  const handleSave = async (createStatus: "DRAFT" | "QUEUE" = "QUEUE") => {
    const result = validate();
    if (!result.ok) {
      if (result.firstStep !== null) setCurrentStep(result.firstStep);
      return;
    }

    setSaving(true);
    setApiError(null);
    const siteBase = PROFILE.contact.portfolioUrl.replace(/\/$/, "");
    const cleanSlug = slug.trim();

    const basePayload: ContentMutationPayload = {
      title: title.trim(),
      slug: cleanSlug,
      excerpt: excerpt.trim(),
      content: htmlContent,
      category: category.trim(),
      tags,
      author: author.trim() || PROFILE.fullName,
      featuredImage: featuredImage.trim(),
      featuredImageFileId,
      featuredAlt: featuredAlt.trim() || title.trim(),
      metaTitle: metaTitle.trim() || null,
      metaDescription: metaDescription.trim() || null,
      keywords,
      canonicalUrl: canonicalUrl.trim() || `${siteBase}/blog/${cleanSlug}`,
    };

    try {
      let saved: ContentRecord;
      if (record) {
        // Note: `status` is NOT sent on update so backend ALWAYS preserves QUEUE/LIVE/DRAFT lifecycle!
        saved = await contentService.update(record.id, basePayload);
        notify(
          record.status === "LIVE" ? "Live content updated" : "Queue item updated",
          record.status === "LIVE"
            ? "Changes saved. Item remains LIVE."
            : `Changes saved. Item remains ${record.status}.`,
        );
      } else {
        saved = await contentService.create({
          ...basePayload,
          status: createStatus,
        });
        notify(
          createStatus === "DRAFT" ? "Saved as Draft" : "Added to Queue",
          saved.title,
        );
      }
      onSaved(saved);
    } catch (error) {
      setApiError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const previewPost: BlogPost = {
    id: record?.id?.slice(0, 6) ?? "NEW",
    slug: slug || "preview-slug",
    title: title || "Untitled Article",
    excerpt: excerpt || "Excerpt preview...",
    category: (BLOG_EDITOR_CATEGORIES.includes(category as Exclude<BlogCategory, "All Articles">)
      ? category
      : "Development") as Exclude<BlogCategory, "All Articles">,
    tags,
    coverImage: featuredImage || "/assets/images/thumbs/service-fullstack-bright.jpg",
    coverAlt: featuredAlt || title || "Featured image",
    publishedAt: (record?.publishedAt ?? new Date().toISOString()).slice(0, 10),
    updatedAt: (record?.updatedAt ?? new Date().toISOString()).slice(0, 10),
    readTime: record?.readTime ?? "3 min read",
    featured: record?.featured ?? false,
    content: [{ type: "paragraph", text: htmlContent || "Write content to preview." }],
  };

  const statusBadgeClass =
    record?.status === "LIVE"
      ? "cms-badge-success"
      : record?.status === "DRAFT"
        ? "cms-badge-warning"
        : "cms-badge-info";

  return (
    <div className="cms-stack" style={{ gap: 14 }}>
      {/* Top Action Bar */}
      <div className="cms-blog-editor-bar">
        <div className="cms-row" style={{ gap: 10 }}>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={() => (isDirty ? setDiscardOpen(true) : onCancel())}
          >
            <ArrowLeft size={14} /> Back to {contextLabel === "live" ? "Live" : "Queue"}
          </button>
          <div>
            <div className="cms-row" style={{ gap: 8 }}>
              <h1 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>
                {isEditing ? "Edit Content" : "New Queue Content"}
              </h1>
              {record ? (
                <span className={`cms-badge ${statusBadgeClass}`}>{record.status}</span>
              ) : (
                <span className="cms-badge cms-badge-info">NEW</span>
              )}
            </div>
            <p style={{ fontSize: 12, color: "var(--cms-text-muted)", marginTop: 2 }}>
              {record?.status === "LIVE"
                ? "Editing keeps this item LIVE and preserves its published date."
                : record?.status === "QUEUE"
                  ? "Editing keeps this item in QUEUE until explicitly published."
                  : "Save directly to Queue or keep as Draft."}
            </p>
          </div>
        </div>

        <div className="cms-row" style={{ gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={() => setPreviewOpen(true)}
          >
            <Eye size={14} /> Preview
          </button>
          {!isEditing ? (
            <>
              <button
                type="button"
                className="cms-btn cms-btn-secondary cms-btn-sm"
                disabled={saving}
                onClick={() => void handleSave("DRAFT")}
              >
                <Save size={14} /> Save Draft
              </button>
              <button
                type="button"
                className="cms-btn cms-btn-primary cms-btn-sm"
                disabled={saving}
                onClick={() => void handleSave("QUEUE")}
              >
                <CheckCircle2 size={14} /> {saving ? "Saving..." : "Add to Queue"}
              </button>
            </>
          ) : (
            <button
              type="button"
              className="cms-btn cms-btn-primary cms-btn-sm"
              disabled={saving}
              onClick={() => void handleSave()}
            >
              <CheckCircle2 size={14} />
              {saving
                ? "Saving..."
                : record?.status === "LIVE"
                  ? "Save Live Changes"
                  : "Save Queue Changes"}
            </button>
          )}
        </div>
      </div>

      {/* Stepper */}
      <nav className="cms-blog-stepper" aria-label="Content editor steps">
        {STEPS.map((step) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;
          const done = step.id < currentStep;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setCurrentStep(step.id)}
              className={`cms-blog-step ${isActive ? "is-active" : ""} ${done ? "is-done" : ""}`}
            >
              <span className="cms-blog-step-num">
                {done ? <Check size={12} /> : step.id + 1}
              </span>
              <span className="cms-blog-step-copy">
                <span className="cms-blog-step-label">
                  <Icon size={13} /> {step.label}
                </span>
                <span className="cms-blog-step-sub">{step.short}</span>
              </span>
            </button>
          );
        })}
      </nav>

      {apiError ? (
        <div
          role="alert"
          style={{
            display: "flex",
            gap: 8,
            alignItems: "center",
            padding: "10px 14px",
            borderRadius: "var(--cms-radius-md)",
            background: "var(--cms-danger-soft)",
            border: "1px solid var(--cms-danger)",
            color: "var(--cms-danger)",
            fontSize: 13,
          }}
        >
          <AlertTriangle size={15} />
          <span>{apiError}</span>
        </div>
      ) : null}

      <section className="cms-card">
        {currentStep === 0 ? (
          <>
            <div className="cms-card-header">
              <div>
                <h2 className="cms-card-title">Step 1 · Basic Information</h2>
                <p className="cms-card-subtitle">Title, slug, excerpt, category, author, and tags.</p>
              </div>
            </div>
            <div className="cms-card-body cms-stack" style={{ gap: 14 }}>
              <div className="cms-field" style={{ margin: 0 }}>
                <label className="cms-label" htmlFor="q-title">Title *</label>
                <input
                  id="q-title"
                  className={`cms-input ${errors.title ? "has-error" : ""}`}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!slugTouched) setSlug(slugifyBlog(e.target.value));
                  }}
                  placeholder="Enter article title"
                />
                {errors.title ? <span className="cms-blog-err">{errors.title}</span> : null}
              </div>

              <div className="cms-field" style={{ margin: 0 }}>
                <div className="cms-row-between">
                  <label className="cms-label" htmlFor="q-slug" style={{ margin: 0 }}>Slug *</label>
                  <button
                    type="button"
                    className="cms-btn cms-btn-ghost cms-btn-sm"
                    onClick={() => {
                      setSlugTouched(false);
                      setSlug(slugifyBlog(title));
                    }}
                  >
                    Regenerate from title
                  </button>
                </div>
                <div className="cms-blog-slug-group">
                  <span className="cms-blog-slug-prefix">/blog/</span>
                  <input
                    id="q-slug"
                    className={`cms-input ${errors.slug ? "has-error" : ""}`}
                    style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, flex: 1, minWidth: 0 }}
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(slugifyBlog(e.target.value));
                    }}
                    placeholder="article-slug"
                  />
                </div>
                {errors.slug ? <span className="cms-blog-err">{errors.slug}</span> : null}
              </div>

              <div className="cms-field" style={{ margin: 0 }}>
                <label className="cms-label" htmlFor="q-excerpt">Excerpt *</label>
                <textarea
                  id="q-excerpt"
                  className={`cms-textarea ${errors.excerpt ? "has-error" : ""}`}
                  rows={3}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Short summary for cards and search snippets"
                />
                {errors.excerpt ? <span className="cms-blog-err">{errors.excerpt}</span> : null}
              </div>

              <div className="cms-grid cms-grid-3" style={{ gap: 12 }}>
                <div className="cms-field" style={{ margin: 0 }}>
                  <label className="cms-label" htmlFor="q-category">Category *</label>
                  <select
                    id="q-category"
                    className="cms-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {BLOG_EDITOR_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="cms-field" style={{ margin: 0 }}>
                  <label className="cms-label" htmlFor="q-author">Author</label>
                  <input
                    id="q-author"
                    className="cms-input"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder={PROFILE.fullName}
                  />
                </div>
                <div className="cms-field" style={{ margin: 0 }}>
                  <span className="cms-label">Tags</span>
                  <TagInput values={tags} onChange={setTags} placeholder="Add tag & Enter" />
                </div>
              </div>
            </div>
          </>
        ) : null}

        {currentStep === 1 ? (
          <>
            <div className="cms-card-header">
              <div>
                <h2 className="cms-card-title">Step 2 · Featured Image</h2>
                <p className="cms-card-subtitle">Recommended 16:9 aspect ratio.</p>
              </div>
            </div>
            <div className="cms-card-body cms-grid cms-grid-2" style={{ gap: 20, alignItems: "start" }}>
              <div className="cms-blog-cover-preview">
                {featuredImage ? (
                  <img src={featuredImage} alt={featuredAlt || title || "Featured preview"} />
                ) : (
                  <div className="cms-blog-cover-empty">16:9 cover preview</div>
                )}
              </div>
              <div className="cms-stack" style={{ gap: 14 }}>
                <div className="cms-row-between" style={{ gap: 10 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--cms-text-secondary)" }}>
                    Upload via ImageKit CDN
                  </span>
                  <label
                    className="cms-btn cms-btn-secondary cms-btn-sm"
                    style={{ cursor: uploadingImage ? "wait" : "pointer" }}
                  >
                    <Upload size={13} />
                    {uploadingImage ? "Uploading..." : "Upload to ImageKit"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      disabled={uploadingImage}
                      style={{ display: "none" }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (!file) return;
                        setUploadingImage(true);
                        setApiError(null);
                        void contentService
                          .uploadImageToImageKit(file)
                          .then((res) => {
                            setFeaturedImage(res.url);
                            setFeaturedImageFileId(res.fileId);
                            addMediaAsset({
                              fileName: res.name,
                              url: res.url,
                              category: "Portfolio",
                              dimensions: `${res.width} × ${res.height}`,
                              size: `${Math.max(1, Math.round(res.size / 1024))} KB`,
                              altText: title || res.name,
                            });
                            const savedPct = res.compression?.compressionPercent;
                            notify(
                              "Image uploaded",
                              savedPct && savedPct > 0
                                ? `Compressed (${savedPct}% smaller) & saved to Media Library.`
                                : "Saved to ImageKit & Media Library.",
                            );
                          })
                          .catch((err) => {
                            setApiError(getErrorMessage(err));
                          })
                          .finally(() => setUploadingImage(false));
                      }}
                    />
                  </label>
                </div>

                <ImagePickerField
                  label="Featured Image URL *"
                  value={featuredImage}
                  folder="/portfolio/blogs"
                  preset="blogFeatured"
                  onUploaded={(meta) => setFeaturedImageFileId(meta.fileId)}
                  onChange={(url) => {
                    setFeaturedImage(url);
                    setFeaturedImageFileId(null);
                  }}
                />
                {errors.featuredImage ? <span className="cms-blog-err">{errors.featuredImage}</span> : null}
                <div className="cms-field" style={{ margin: 0 }}>
                  <label className="cms-label" htmlFor="q-alt">Image Alt Text</label>
                  <input
                    id="q-alt"
                    className="cms-input"
                    value={featuredAlt}
                    onChange={(e) => setFeaturedAlt(e.target.value)}
                    placeholder="Accessible description of the image"
                  />
                </div>
              </div>
            </div>
          </>
        ) : null}

        {currentStep === 2 ? (
          <>
            <div className="cms-card-header">
              <div>
                <h2 className="cms-card-title">Step 3 · Rich Content Editor</h2>
                <p className="cms-card-subtitle">Write formatted content with headings, code blocks, lists, and media.</p>
              </div>
            </div>
            <div className="cms-card-body">
              {errors.content ? <p className="cms-blog-err" style={{ marginBottom: 10 }}>{errors.content}</p> : null}
              <JoditEditorWrapper
                value={htmlContent}
                height={380}
                placeholder="Write your article content..."
                onChange={setHtmlContent}
              />
            </div>
          </>
        ) : null}

        {currentStep === 3 ? (
          <>
            <div className="cms-card-header">
              <div>
                <h2 className="cms-card-title">Step 4 · Metadata, Canonical URL &amp; Keywords</h2>
                <p className="cms-card-subtitle">Live Google Search snippet and auto-picked Open Graph card.</p>
              </div>
            </div>
            <div className="cms-card-body">
              <BlogSeoStep
                title={title}
                slug={slug}
                excerpt={excerpt}
                tags={tags}
                category={category}
                coverImage={featuredImage}
                seo={{
                  seoTitle: metaTitle,
                  metaDescription,
                  keywords,
                  canonicalUrl,
                }}
                onChangeSeo={(patch) => {
                  if (patch.seoTitle !== undefined) setMetaTitle(patch.seoTitle);
                  if (patch.metaDescription !== undefined) setMetaDescription(patch.metaDescription);
                  if (patch.keywords !== undefined) setKeywords(patch.keywords);
                  if (patch.canonicalUrl !== undefined) setCanonicalUrl(patch.canonicalUrl);
                }}
              />
            </div>
          </>
        ) : null}

        <div className="cms-blog-step-footer">
          <button
            type="button"
            className="cms-btn cms-btn-secondary"
            disabled={currentStep === 0}
            onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1) as StepId)}
          >
            <ArrowLeft size={14} /> Previous
          </button>
          <span style={{ fontSize: 12.5, color: "var(--cms-text-muted)" }}>
            Step {currentStep + 1} of {STEPS.length} — {STEPS[currentStep].label}
          </span>
          {currentStep < STEPS.length - 1 ? (
            <button
              type="button"
              className="cms-btn cms-btn-primary"
              onClick={() => setCurrentStep((prev) => Math.min(3, prev + 1) as StepId)}
            >
              Next: {STEPS[currentStep + 1].label} <ArrowRight size={14} />
            </button>
          ) : (
            <button
              type="button"
              className="cms-btn cms-btn-primary"
              disabled={saving}
              onClick={() => void handleSave(record ? undefined : "QUEUE")}
            >
              <CheckCircle2 size={14} />
              {saving ? "Saving..." : isEditing ? "Save Changes" : "Add to Queue"}
            </button>
          )}
        </div>
      </section>

      <BlogPreviewModal open={previewOpen} post={previewPost} onClose={() => setPreviewOpen(false)} />

      <ConfirmDialog
        open={discardOpen}
        title="Discard unsaved changes?"
        description="Your edits have not been saved yet. Go back anyway?"
        confirmLabel="Discard"
        onCancel={() => setDiscardOpen(false)}
        onConfirm={() => {
          setDiscardOpen(false);
          onCancel();
        }}
      />
    </div>
  );
}
