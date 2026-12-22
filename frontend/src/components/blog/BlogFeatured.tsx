import Link from "next/link";
import { formatBlogDate } from "@/lib";
import type { BlogPost } from "@/types";

export function BlogFeatured({ post }: { post: BlogPost }) {
  return (
    <section
      className="blg-featured-section"
      aria-label="Featured article"
    >
      <div className="blg-container">
        <div className="blg-section-label">
          <span>Featured Article</span>
          <span>No. {post.id}</span>
        </div>

        <article className="blg-featured-grid">
          <Link
            href={`/blog/${post.slug}`}
            className="blg-featured-media"
            aria-label={`Read ${post.title}`}
          >
            <img
              src={post.coverImage}
              alt={post.coverAlt}
              width={1344}
              height={756}
              decoding="async"
            />
            <span className="blg-media-notch" aria-hidden="true">
              <i className="ph-bold ph-arrow-up-right" />
            </span>
          </Link>

          <div className="blg-featured-body">
            <div>
              <span className="blg-cat-pill is-accent">{post.category}</span>
              <h2 className="blg-featured-title">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="blg-featured-excerpt">{post.excerpt}</p>
            </div>

            <div className="d-flex flex-column gap-4">
              <div className="blg-meta-row">
                <span>{formatBlogDate(post.publishedAt)}</span>
                <span>•</span>
                <span>{post.readTime}</span>
              </div>

              <Link href={`/blog/${post.slug}`} className="blg-read-btn">
                Read Article
                <i className="ph-bold ph-arrow-right" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
