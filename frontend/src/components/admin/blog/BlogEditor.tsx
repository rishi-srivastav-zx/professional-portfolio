"use client";

import { useEffect, useMemo, useState } from "react";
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
} from "lucide-react";
import { PROFILE } from "@/lib/profile";
import type { BlogContentBlock } from "@/types";
import type { AdminBlogPost, ContentStatus } from "@/types/cms";
import {
  ConfirmDialog,
  ImagePickerField,
  TagInput,
} from "../AdminPrimitives";
import { BlogBlockEditor } from "./BlogBlockEditor";
import { BlogPreviewModal } from "./BlogPreviewModal";
import { BlogSeoStep } from "./BlogSeoStep";
import {
  BLOG_EDITOR_CATEGORIES,
  calculateReadingTime,
  countContentWords,
  isValidBlogSlug,
  slugifyBlog,
  toPublicBlogPost,
} from "./blogUtils";

export type BlogDraftState = Omit<AdminBlogPost, "id" | "updatedAt"> & { id?: string };

type StepId = 0 | 1 | 2 | 3;

const STEPS = [
  { id: 0 as StepId, label: "Basic Info", short: "Title & slug", icon: FileText },
  { id: 1 as StepId, label: "Featured Image", short: "Cover & alt", icon: ImageIcon },
  { id: 2 as StepId, label: "Content", short: "Rich editor", icon: Layers },
  { id: 3 as StepId, label: "SEO Settings", short: "Meta & OG", icon: Globe },
] as const;

interface BlogEditorProps {
  initialDraft: BlogDraftState;
  existingSlugs: string[];
  allTags: string[];
  isEditing: boolean;
  onSave: (draft: BlogDraftState) => void;
  onCancel: () => void;
}

export function BlogEditor({
  initialDraft,
  existingSlugs,
  allTags,
  isEditing,
  onSave,
  onCancel,
}: BlogEditorProps) {
  const [draft, setDraft] = useState<BlogDraftState>(initialDraft);
  const [currentStep, setCurrentStep] = useState<StepId>(0);
  const [slugTouched, setSlugTouched] = useState(isEditing || Boolean(initialDraft.slug));
  const [autoReadTime] = useState(!isEditing);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const initialSerialized = useMemo(() => JSON.stringify(initialDraft), [initialDraft]);
  const isDirty = useMemo(() => JSON.stringify(draft) !== initialSerialized, [draft, initialSerialized]);

  const wordCount = useMemo(() => countContentWords(draft.content), [draft.content]);
  const computedReadTime = useMemo(() => calculateReadingTime(draft.content), [draft.content]);

  useEffect(() => {
    if (autoReadTime) {
      setDraft((prev) =>
        prev.readTime === computedReadTime ? prev : { ...prev, readTime: computedReadTime },
      );
    }
  }, [autoReadTime, computedReadTime]);

  const updateField = <K extends keyof BlogDraftState>(key: K, value: BlogDraftState[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (errors[key as string]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key as string];
        return next;
      });
    }
  };

  const handleTitleChange = (title: string) => {
    setDraft((prev) => ({
      ...prev,
      title,
      slug: slugTouched ? prev.slug : slugifyBlog(title),
    }));
    if (errors.title || errors.slug) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.title;
        if (!slugTouched) delete next.slug;
        return next;
      });
    }
  };

  const updateSeo = (patch: Partial<NonNullable<BlogDraftState["seo"]>>) => {
    setDraft((prev) => ({
      ...prev,
      seo: { ...(prev.seo ?? {}), ...patch },
    }));
  };

  const getStepErrors = (step: StepId): Record<string, string> => {
    const next: Record<string, string> = {};
    if (step === 0) {
      if (!draft.title.trim()) next.title = "Blog title is required.";
      const cleanSlug = draft.slug.trim();
      if (!cleanSlug) next.slug = "Slug is required.";
      else if (!isValidBlogSlug(cleanSlug)) next.slug = "Use lowercase letters, numbers, and hyphens only.";
      else if (existingSlugs.includes(cleanSlug)) next.slug = "This slug is already used by another blog post.";
      if (!draft.excerpt.trim()) next.excerpt = "Short excerpt is required for cards and SEO.";
    } else if (step === 1) {
      if (!draft.coverImage.trim()) next.coverImage = "Cover image URL is required.";
    } else if (step === 2) {
      if (draft.content.length === 0) next.content = "Add at least one content block.";
    }
    return next;
  };

  const validateAll = (): { valid: boolean; firstErrorStep: StepId | null } => {
    const combined: Record<string, string> = {};
    let firstErrorStep: StepId | null = null;

    for (const step of STEPS) {
      const stepErrs = getStepErrors(step.id);
      if (Object.keys(stepErrs).length > 0 && firstErrorStep === null) {
        firstErrorStep = step.id;
      }
      Object.assign(combined, stepErrs);
    }

    setErrors(combined);
    return { valid: Object.keys(combined).length === 0, firstErrorStep };
  };

  const handleSave = (overrideStatus?: ContentStatus) => {
    const result = validateAll();
    if (!result.valid) {
      if (result.firstErrorStep !== null) {
        setCurrentStep(result.firstErrorStep);
      }
      return;
    }

    const siteBase = PROFILE.contact.portfolioUrl.replace(/\/$/, "");
    const cleanSlug = draft.slug.trim();
    onSave({
      ...draft,
      title: draft.title.trim(),
      slug: cleanSlug,
      excerpt: draft.excerpt.trim(),
      coverAlt: draft.coverAlt.trim() || draft.title.trim(),
      status: overrideStatus ?? draft.status,
      readTime: autoReadTime ? computedReadTime : draft.readTime.trim() || computedReadTime,
      seo: {
        seoTitle: draft.seo?.seoTitle?.trim() || `${draft.title.trim()} — ${PROFILE.fullName}`,
        metaDescription: draft.seo?.metaDescription?.trim() || draft.excerpt.trim(),
        keywords: draft.seo?.keywords?.length ? draft.seo.keywords : draft.tags,
        canonicalUrl: draft.seo?.canonicalUrl?.trim() || `${siteBase}/blog/${cleanSlug}`,
        ogImage: draft.seo?.ogImage?.trim() || draft.coverImage.trim(),
        ogDescription: draft.seo?.ogDescription?.trim() || draft.excerpt.trim(),
      },
    });
  };

  const handleNextStep = () => {
    const stepErrs = getStepErrors(currentStep);
    if (Object.keys(stepErrs).length > 0) {
      setErrors((prev) => ({ ...prev, ...stepErrs }));
      return;
    }
    if (currentStep < STEPS.length - 1) {
      setCurrentStep((prev) => (prev + 1) as StepId);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => (prev - 1) as StepId);
    }
  };

  const handleBack = () => {
    if (isDirty) {
      setDiscardOpen(true);
    } else {
      onCancel();
    }
  };

  const unusedSuggestedTags = allTags.filter((tag) => !draft.tags.includes(tag)).slice(0, 8);

  const hasErrorForStep = (stepId: StepId): boolean => {
    if (stepId === 0) return Boolean(errors.title || errors.slug || errors.excerpt);
    if (stepId === 1) return Boolean(errors.coverImage);
    if (stepId === 2) return Boolean(errors.content);
    return false;
  };

  const isStepCompleted = (stepId: StepId): boolean => {
    if (stepId === 0) return Boolean(draft.title.trim() && draft.slug.trim() && draft.excerpt.trim());
    if (stepId === 1) return Boolean(draft.coverImage.trim());
    if (stepId === 2) return draft.content.length > 0;
    return Boolean(draft.seo?.seoTitle || draft.seo?.metaDescription);
  };

  return (
    <div className="cms-stack" style={{ gap: 14 }}>
      {/* Top Action Bar */}
      <div className="cms-blog-editor-bar">
        <div className="cms-row" style={{ gap: 10 }}>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={handleBack}
          >
            <ArrowLeft size={14} /> Back to Blogs
          </button>
          <div>
            <div className="cms-row" style={{ gap: 8 }}>
              <h1 style={{ fontSize: 17, fontWeight: 700, color: "var(--cms-text)", margin: 0 }}>
                {isEditing ? "Edit Blog Post" : "Create New Blog"}
              </h1>
              <span
                className={`cms-badge ${draft.status === "published" ? "cms-badge-success" : "cms-badge-warning"}`}
              >
                {draft.status === "published" ? "Published" : "Draft"}
              </span>
              {isDirty ? (
                <span className="cms-badge cms-badge-info">Unsaved changes</span>
              ) : null}
            </div>
            <p style={{ fontSize: 12, color: "var(--cms-text-muted)", marginTop: 2 }}>
              Step {currentStep + 1} of {STEPS.length} · {wordCount} words · {autoReadTime ? computedReadTime : draft.readTime} · {draft.content.length} blocks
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
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={() => handleSave("draft")}
          >
            <Save size={14} /> Save Draft
          </button>
          <button
            type="button"
            className="cms-btn cms-btn-primary cms-btn-sm"
            onClick={() => handleSave(isEditing ? draft.status : "published")}
          >
            <CheckCircle2 size={14} />
            {isEditing ? "Save Changes" : "Publish Blog"}
          </button>
        </div>
      </div>

      {/* Horizontal Stepper Navigation */}
      <nav className="cms-blog-stepper" aria-label="Blog editor steps">
        {STEPS.map((step) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;
          const hasErr = hasErrorForStep(step.id);
          const done = !hasErr && isStepCompleted(step.id) && step.id < currentStep;

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setCurrentStep(step.id)}
              aria-current={isActive ? "step" : undefined}
              className={`cms-blog-step ${isActive ? "is-active" : ""} ${hasErr ? "has-error" : ""} ${done ? "is-done" : ""}`}
            >
              <span className="cms-blog-step-num">
                {done ? <Check size={12} /> : step.id + 1}
              </span>
              <span className="cms-blog-step-copy">
                <span className="cms-blog-step-label">
                  <Icon size={13} />
                  {step.label}
                </span>
                <span className="cms-blog-step-sub">{step.short}</span>
              </span>
            </button>
          );
        })}
      </nav>

      {/* Step Error Banner */}
      {Object.keys(errors).length > 0 && hasErrorForStep(currentStep) ? (
        <div
          role="alert"
          style={{
            display: "flex",
            gap: 10,
            alignItems: "center",
            padding: "10px 14px",
            borderRadius: "var(--cms-radius-md)",
            background: "var(--cms-danger-soft)",
            border: "1px solid var(--cms-danger)",
            color: "var(--cms-danger)",
            fontSize: 13,
          }}
        >
          <AlertTriangle size={15} style={{ flexShrink: 0 }} />
          <span>Please complete the required fields highlighted in this step before continuing.</span>
        </div>
      ) : null}

      {/* Active Step Content Card */}
      <section className="cms-card">
        {/* Step 1: Basic Information */}
        {currentStep === 0 ? (
          <>
            <div className="cms-card-header">
              <div className="cms-row" style={{ gap: 8 }}>
                <FileText size={16} style={{ color: "var(--cms-info)" }} />
                <div>
                  <h2 className="cms-card-title">Step 1 · Basic Information</h2>
                  <p className="cms-card-subtitle">Title, URL slug, summary excerpt, category, and tags.</p>
                </div>
              </div>
            </div>
            <div className="cms-card-body cms-stack" style={{ gap: 14 }}>
              <div className="cms-field" style={{ margin: 0 }}>
                <label className="cms-label" htmlFor="blog-title">
                  Blog Title *
                </label>
                <input
                  id="blog-title"
                  className={`cms-input ${errors.title ? "has-error" : ""}`}
                  value={draft.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Building Scalable Next.js Apps Without Over-Engineering"
                />
                {errors.title ? <span className="cms-blog-err">{errors.title}</span> : null}
              </div>

              <div className="cms-field" style={{ margin: 0 }}>
                <div className="cms-row-between">
                  <label className="cms-label" htmlFor="blog-slug" style={{ margin: 0 }}>
                    URL Slug *
                  </label>
                  <button
                    type="button"
                    className="cms-btn cms-btn-ghost cms-btn-sm"
                    style={{ fontSize: 11.5, padding: "2px 8px" }}
                    onClick={() => {
                      setSlugTouched(false);
                      updateField("slug", slugifyBlog(draft.title));
                    }}
                  >
                    Regenerate from title
                  </button>
                </div>
                <div className="cms-blog-slug-group">
                  <span className="cms-blog-slug-prefix">/blog/</span>
                  <input
                    id="blog-slug"
                    className={`cms-input ${errors.slug ? "has-error" : ""}`}
                    style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, flex: 1, minWidth: 0 }}
                    value={draft.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      updateField("slug", slugifyBlog(e.target.value));
                    }}
                    placeholder="your-article-slug"
                  />
                </div>
                {errors.slug ? <span className="cms-blog-err">{errors.slug}</span> : null}
              </div>

              <div className="cms-field" style={{ margin: 0 }}>
                <label className="cms-label" htmlFor="blog-excerpt">
                  Short Excerpt *
                </label>
                <textarea
                  id="blog-excerpt"
                  className={`cms-textarea ${errors.excerpt ? "has-error" : ""}`}
                  rows={3}
                  value={draft.excerpt}
                  onChange={(e) => updateField("excerpt", e.target.value)}
                  placeholder="Concise 1–2 sentence summary shown on listing cards and search results."
                />
                {errors.excerpt ? <span className="cms-blog-err">{errors.excerpt}</span> : null}
              </div>

              <div className="cms-grid cms-grid-2" style={{ gap: 14 }}>
                <div className="cms-field" style={{ margin: 0 }}>
                  <label className="cms-label" htmlFor="blog-category">
                    Category
                  </label>
                  <select
                    id="blog-category"
                    className="cms-select"
                    value={draft.category}
                    onChange={(e) =>
                      updateField("category", e.target.value as BlogDraftState["category"])
                    }
                  >
                    {BLOG_EDITOR_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="cms-field" style={{ margin: 0 }}>
                  <span className="cms-label">Tags</span>
                  <TagInput
                    values={draft.tags}
                    onChange={(next) => updateField("tags", next)}
                    placeholder="Add tag & press Enter"
                  />
                </div>
              </div>

              {unusedSuggestedTags.length > 0 ? (
                <div className="cms-row" style={{ gap: 6, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 11.5, color: "var(--cms-text-muted)" }}>Quick add:</span>
                  {unusedSuggestedTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className="cms-btn cms-btn-ghost cms-btn-sm"
                      style={{
                        fontSize: 11,
                        padding: "2px 8px",
                        border: "1px solid var(--cms-border)",
                      }}
                      onClick={() => updateField("tags", [...draft.tags, tag])}
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </>
        ) : null}

        {/* Step 2: Featured Image */}
        {currentStep === 1 ? (
          <>
            <div className="cms-card-header">
              <div className="cms-row" style={{ gap: 8 }}>
                <ImageIcon size={16} style={{ color: "var(--cms-info)" }} />
                <div>
                  <h2 className="cms-card-title">Step 2 · Featured Image</h2>
                  <p className="cms-card-subtitle">Recommended 16:9 aspect ratio for listing cards and article headers.</p>
                </div>
              </div>
            </div>
            <div className="cms-card-body">
              <div className="cms-grid cms-grid-2" style={{ gap: 20, alignItems: "start" }}>
                <div className="cms-blog-cover-preview">
                  {draft.coverImage ? (
                    <img src={draft.coverImage} alt={draft.coverAlt || draft.title || "Cover preview"} />
                  ) : (
                    <div className="cms-blog-cover-empty">
                      <ImageIcon size={24} />
                      <span>16:9 cover preview</span>
                    </div>
                  )}
                </div>

                <div className="cms-stack" style={{ gap: 14 }}>
                  <ImagePickerField
                    label="Cover Image URL *"
                    value={draft.coverImage}
                    folder="/portfolio/blogs"
                    preset="blogFeatured"
                    onChange={(url) => updateField("coverImage", url)}
                  />
                  {errors.coverImage ? <span className="cms-blog-err">{errors.coverImage}</span> : null}

                  <div className="cms-field" style={{ margin: 0 }}>
                    <label className="cms-label" htmlFor="blog-cover-alt">
                      Image Alt Text
                    </label>
                    <textarea
                      id="blog-cover-alt"
                      className="cms-textarea"
                      rows={3}
                      value={draft.coverAlt}
                      onChange={(e) => updateField("coverAlt", e.target.value)}
                      placeholder="Describe the cover image clearly for accessibility and SEO"
                    />
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : null}

        {/* Step 3: Content Block Editor */}
        {currentStep === 2 ? (
          <>
            <div className="cms-card-header">
              <div className="cms-row" style={{ gap: 8 }}>
                <Layers size={16} style={{ color: "var(--cms-info)" }} />
                <div>
                  <h2 className="cms-card-title">Step 3 · Content Blocks</h2>
                  <p className="cms-card-subtitle">
                    Build your article with structured <code>BlogContentBlock[]</code> blocks.
                  </p>
                </div>
              </div>
              <span className="cms-badge cms-badge-neutral">{draft.content.length} blocks</span>
            </div>
            <div className="cms-card-body">
              {errors.content ? (
                <p className="cms-blog-err" style={{ marginBottom: 10 }}>
                  {errors.content}
                </p>
              ) : null}
              <BlogBlockEditor
                blocks={draft.content}
                onChange={(blocks: BlogContentBlock[]) => updateField("content", blocks)}
              />
            </div>
          </>
        ) : null}

        {/* Step 4: SEO Settings */}
        {currentStep === 3 ? (
          <>
            <div className="cms-card-header">
              <div className="cms-row" style={{ gap: 8 }}>
                <Globe size={16} style={{ color: "var(--cms-info)" }} />
                <div>
                  <h2 className="cms-card-title">Step 4 · Metadata, Canonical URL &amp; Keywords</h2>
                  <p className="cms-card-subtitle">
                    Configure high-performing search snippets, automatic canonical URLs, meta keywords, and social preview cards.
                  </p>
                </div>
              </div>
            </div>
            <div className="cms-card-body">
              <BlogSeoStep
                title={draft.title}
                slug={draft.slug}
                excerpt={draft.excerpt}
                tags={draft.tags}
                category={draft.category}
                coverImage={draft.coverImage}
                seo={draft.seo ?? {}}
                onChangeSeo={updateSeo}
              />
            </div>
          </>
        ) : null}

        {/* Stepper Footer Navigation */}
        <div className="cms-blog-step-footer">
          <button
            type="button"
            className="cms-btn cms-btn-secondary"
            onClick={handlePrevStep}
            disabled={currentStep === 0}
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
              onClick={handleNextStep}
            >
              Next: {STEPS[currentStep + 1].label}
              <ArrowRight size={14} />
            </button>
          ) : (
            <button
              type="button"
              className="cms-btn cms-btn-primary"
              onClick={() => handleSave(isEditing ? draft.status : "published")}
            >
              <CheckCircle2 size={14} />
              {isEditing ? "Save Changes" : "Publish Blog"}
            </button>
          )}
        </div>
      </section>

      <BlogPreviewModal
        open={previewOpen}
        post={toPublicBlogPost(draft)}
        onClose={() => setPreviewOpen(false)}
      />

      <ConfirmDialog
        open={discardOpen}
        title="Discard unsaved changes?"
        description="You have unsaved edits in this blog post. If you go back now, those changes will be lost."
        confirmLabel="Discard changes"
        onCancel={() => setDiscardOpen(false)}
        onConfirm={() => {
          setDiscardOpen(false);
          onCancel();
        }}
      />
    </div>
  );
}
