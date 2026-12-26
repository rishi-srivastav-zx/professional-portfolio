"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BLOG_CATEGORIES, formatBlogDate } from "@/lib";
import type { BlogCategory, BlogPost } from "@/types";

interface BlogListingClientProps {
  posts: BlogPost[];
}

const CHUNK_SIZE = 10;
const INITIAL_VISIBLE_COUNT = 10;
const LOAD_MORE_STEP = 10;

function BlogSliderRow({
  posts,
  rowIndex,
}: {
  posts: BlogPost[];
  rowIndex: number;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (posts.length <= 1) return;
    const track = trackRef.current;
    if (!track) return;

    const mqMobile = window.matchMedia("(max-width: 767px)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const getCards = () =>
      Array.from(track.querySelectorAll<HTMLElement>(".blg-card"));

    const scrollToCard = (index: number) => {
      const cards = getCards();
      const target = cards[index];
      if (!target) return;
      const offset =
        target.offsetLeft - (track.clientWidth - target.clientWidth) / 2;
      track.scrollTo({ left: Math.max(0, offset), behavior: "smooth" });
      setActiveIndex(index);
    };

    const onScroll = () => {
      if (!mqMobile.matches) return;
      const cards = getCards();
      if (cards.length === 0) return;
      const center = track.scrollLeft + track.clientWidth / 2;
      let nearest = 0;
      let minDist = Infinity;
      cards.forEach((card, i) => {
        const cardCenter = card.offsetLeft + card.clientWidth / 2;
        const dist = Math.abs(cardCenter - center);
        if (dist < minDist) {
          minDist = dist;
          nearest = i;
        }
      });
      setActiveIndex(nearest);
    };

    let resumeTimer: number | undefined;
    const pause = () => {
      pausedRef.current = true;
      if (resumeTimer) window.clearTimeout(resumeTimer);
    };
    const resumeLater = () => {
      if (resumeTimer) window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        pausedRef.current = false;
      }, 4000);
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("touchstart", pause, { passive: true });
    track.addEventListener("touchend", resumeLater, { passive: true });
    track.addEventListener("pointerdown", pause, { passive: true });
    track.addEventListener("pointerup", resumeLater, { passive: true });

    let current = 0;
    const interval = window.setInterval(() => {
      if (!mqMobile.matches || mqReduced.matches || pausedRef.current) return;
      const cards = getCards();
      if (cards.length <= 1) return;
      current = (current + 1) % cards.length;
      scrollToCard(current);
    }, 3600 + rowIndex * 250);

    return () => {
      window.clearInterval(interval);
      if (resumeTimer) window.clearTimeout(resumeTimer);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("touchstart", pause);
      track.removeEventListener("touchend", resumeLater);
      track.removeEventListener("pointerdown", pause);
      track.removeEventListener("pointerup", resumeLater);
    };
  }, [posts.length, rowIndex]);

  const handleDotClick = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.querySelectorAll<HTMLElement>(".blg-card"));
    const target = cards[index];
    if (!target) return;
    const offset =
      target.offsetLeft - (track.clientWidth - target.clientWidth) / 2;
    track.scrollTo({ left: Math.max(0, offset), behavior: "smooth" });
    setActiveIndex(index);
  };

  return (
    <div className="blg-slider-group">
      <div ref={trackRef} className="blg-grid">
        {posts.map((post) => (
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
              <Link href={`/blog/${post.slug}`} className="blg-inline-link">
                Read Article
                <i className="ph-bold ph-arrow-up-right" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
      {posts.length > 1 && (
        <div
          className="blg-slider-dots"
          aria-label={`Article row ${rowIndex + 1} slides`}
        >
          {posts.map((post, index) => (
            <button
              key={post.id}
              type="button"
              className={`blg-slider-dot${
                index === activeIndex ? " is-active" : ""
              }`}
              onClick={() => handleDotClick(index)}
              aria-label={`View article ${index + 1}: ${post.title}`}
              aria-current={index === activeIndex ? "true" : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}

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

  const chunkedRows = useMemo(() => {
    const rows: BlogPost[][] = [];
    for (let i = 0; i < visiblePosts.length; i += CHUNK_SIZE) {
      rows.push(visiblePosts.slice(i, i + CHUNK_SIZE));
    }
    return rows;
  }, [visiblePosts]);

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

        {chunkedRows.length > 0 ? (
          <div className="blg-chunk-stack">
            {chunkedRows.map((rowPosts, rowIndex) => (
              <BlogSliderRow
                key={`row-${rowIndex}-${rowPosts[0]?.id ?? "empty"}`}
                posts={rowPosts}
                rowIndex={rowIndex}
              />
            ))}
          </div>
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

        {hasMore && (
          <div className="blg-load-more-wrap">
            <button
              type="button"
              className="blg-load-more-btn"
              onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}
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
