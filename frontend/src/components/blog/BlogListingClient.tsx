"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BLOG_CATEGORIES, formatBlogDate } from "@/lib";
import type { BlogCategory, BlogPost } from "@/types";

interface BlogListingClientProps {
  posts: BlogPost[];
}

const INITIAL_VISIBLE_COUNT = 10;
const LOAD_MORE_STEP = 10;

export function BlogListingClient({ posts }: BlogListingClientProps) {
  const [activeCategory, setActiveCategory] =
    useState<BlogCategory>("All Articles");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCat =
        activeCategory === "All Articles" || post.category === activeCategory;
      const matchesQuery =
        q.length === 0 ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [posts, activeCategory, query]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const hasMore = filteredPosts.length > visibleCount;

  return (
    <section className="blg-listing-section" aria-label="Article collection">
        <div className="blg-container">
          <div className="blg-toolbar">
            <div
              className="blg-filter-scroll"
              role="tablist"
              aria-label="Filter articles by category"
            >
              {BLOG_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === category}
                  className={`blg-filter-btn${
                    activeCategory === category ? " is-active" : ""
                  }`}
                  onClick={() => {
                    setActiveCategory(category);
                    setVisibleCount(INITIAL_VISIBLE_COUNT);
                  }}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="blg-search-wrap">
              <i
                className="ph ph-magnifying-glass blg-search-icon"
                aria-hidden="true"
              />
              <input
                type="search"
                className="blg-search-input"
                placeholder="Search articles..."
                aria-label="Search blog articles"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(INITIAL_VISIBLE_COUNT);
                }}
              />
            </div>
          </div>

          <div className="blg-grid">
            {visiblePosts.length > 0 ? (
              visiblePosts.map((post) => (
                <article key={post.id} className="blg-card">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="blg-card-media"
                    aria-label={`Read ${post.title}`}
                  >
                    <img
                      src={post.coverImage}
                      alt={post.coverAlt}
                      width={1344}
                      height={756}
                      loading="lazy"
                      decoding="async"
                    />
                  </Link>

                  <div className="blg-card-top">
                    <span className="blg-cat-pill">{post.category}</span>
                    <div className="blg-meta-row">
                      <span>{formatBlogDate(post.publishedAt)}</span>
                      <span>•</span>
                      <span>{post.readTime}</span>
                    </div>
                  </div>

                  <h3 className="blg-card-title">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h3>

                  <p className="blg-card-excerpt">{post.excerpt}</p>

                  <div className="blg-card-footer">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="blg-inline-link"
                    >
                      Read Article
                      <i
                        className="ph-bold ph-arrow-up-right"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </article>
              ))
            ) : (
              <div className="blg-empty">
                <p className="mb-3" style={{ fontSize: "1.1rem", fontWeight: 600 }}>
                  No articles matched your filter.
                </p>
                <button
                  type="button"
                  className="blg-filter-btn is-active"
                  onClick={() => {
                    setActiveCategory("All Articles");
                    setQuery("");
                    setVisibleCount(INITIAL_VISIBLE_COUNT);
                  }}
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>

          {hasMore && (
            <div className="blg-load-more-wrap">
              <button
                type="button"
                className="blg-load-more-btn"
                onClick={() =>
                  setVisibleCount((prev) => prev + LOAD_MORE_STEP)
                }
              >
                Load More Articles
                <i className="ph-bold ph-arrow-down" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </section>
  );
}
