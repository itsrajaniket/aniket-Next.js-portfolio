"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

export interface SerializedBlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  formattedDate: string;
  readingTime: string;
  tags: string[];
  coverImage?: string;
  category: "article" | "case-study" | "pdf";
  fileSize?: string;
}

type CategoryFilter = "all" | "article" | "case-study" | "pdf";

const CATEGORY_LABELS: Record<SerializedBlogPost["category"], string> = {
  article: "Article",
  "case-study": "Case Study",
  pdf: "PDF Guide",
};

const CATEGORY_BADGE_CLASSES: Record<SerializedBlogPost["category"], string> = {
  article: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "case-study": "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  pdf: "bg-amber-500/10 text-amber-400 border-amber-500/20",
};

export default function BlogExplorer({ posts }: { posts: SerializedBlogPost[] }) {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    return {
      all: posts.length,
      article: posts.filter((p) => p.category === "article").length,
      "case-study": posts.filter((p) => p.category === "case-study").length,
      pdf: posts.filter((p) => p.category === "pdf").length,
    };
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (activeCategory !== "all" && post.category !== activeCategory) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, activeCategory, query]);

  const tabs: { key: CategoryFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: counts.all },
    { key: "article", label: "Articles", count: counts.article },
    { key: "case-study", label: "Case Studies", count: counts["case-study"] },
    { key: "pdf", label: "PDF Guides", count: counts.pdf },
  ];

  return (
    <div>
      {/* Filter tabs & search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter posts by category">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeCategory === tab.key}
              onClick={() => setActiveCategory(tab.key)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border transition-all ${
                activeCategory === tab.key
                  ? "bg-accent text-inverseText border-accent shadow-[0_0_20px_rgba(var(--accent),0.3)]"
                  : "glass border-surfaceBorder/10 text-muted hover:border-accent/50 hover:text-accent"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <i
            className="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-muted text-xs pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles, tags..."
            aria-label="Search blog posts"
            className="w-full pl-9 pr-8 py-2.5 rounded-xl glass border border-surfaceBorder/15 text-sm text-main placeholder:text-muted/60 focus:outline-none focus:border-accent/60 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-main text-xs px-1"
            >
              <i className="fas fa-times" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Posts */}
      {filtered.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center border border-surfaceBorder/10">
          <p className="text-muted text-base mb-4">
            No posts matched your filter or search query.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              setQuery("");
            }}
            className="px-5 py-2.5 rounded-xl bg-accent text-inverseText text-sm font-bold hover:scale-105 transition-transform"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((post, index) => (
            <PostCard
              key={post.slug}
              post={post}
              isLatest={index === 0 && activeCategory === "all" && query.trim() === ""}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PostCard({ post, isLatest }: { post: SerializedBlogPost; isLatest: boolean }) {
  return (
    <article
      className={`group glass rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-accent/5 overflow-hidden ${
        isLatest
          ? "border-accent/25 bg-accent/[0.03]"
          : "border-surfaceBorder/10 hover:border-accent/30"
      }`}
    >
      <Link
        href={post.slug}
        className="flex flex-col sm:flex-row"
        aria-label={`Read: ${post.title}`}
      >
        {post.coverImage && (
          <div className="relative w-full sm:w-56 h-44 sm:h-auto shrink-0 overflow-hidden bg-card/80 border-b sm:border-b-0 sm:border-r border-surfaceBorder/10">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 640px) 100vw, 224px"
            />
          </div>
        )}

        <div className={`flex-1 flex flex-col justify-between ${isLatest ? "p-7" : "p-6"}`}>
          <div>
            {/* Category + Latest + Tags */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {isLatest && (
                <span className="text-[10px] font-bold tracking-widest uppercase bg-accent text-inverseText px-3 py-1 rounded-full">
                  Latest
                </span>
              )}
              <span
                className={`text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full border ${CATEGORY_BADGE_CLASSES[post.category]}`}
              >
                {CATEGORY_LABELS[post.category]}
              </span>
              {post.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="tech-tag text-[10px] font-bold tracking-wider uppercase bg-accent/10 text-accent border border-accent/20 px-2.5 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Title */}
            <h2
              className={`font-bold text-main mb-2 group-hover:text-accent transition-colors leading-tight ${
                isLatest ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
              }`}
            >
              {post.title}
            </h2>

            {/* Description */}
            <p className="text-muted text-sm sm:text-base leading-relaxed mb-5 line-clamp-2">
              {post.description}
            </p>
          </div>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-5 text-xs text-muted/80 font-medium pt-4 border-t border-surfaceBorder/10">
            <time dateTime={post.date} className="flex items-center gap-2">
              <i className="fas fa-calendar-alt text-accent/60" aria-hidden="true" />
              {post.formattedDate}
            </time>
            <span className="flex items-center gap-2">
              <i className="fas fa-clock text-accent/60" aria-hidden="true" />
              {post.readingTime}
              {post.fileSize ? ` · ${post.fileSize}` : ""}
            </span>
            <span className="ml-auto text-accent font-bold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
              Read <span aria-hidden="true">→</span>
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
