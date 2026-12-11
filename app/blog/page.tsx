import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts, formatDate } from "@/lib/blog";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BlogExplorer, { type SerializedBlogPost } from "@/components/blog/BlogExplorer";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Blog | Aniket Raj — Full-Stack & AI Dev",
  description:
    "Technical deep dives on React, Next.js, AI/GenAI integration, and full-stack MERN development by Aniket Raj.",
  keywords: [
    "React",
    "Next.js",
    "MERN",
    "AI",
    "GenAI",
    "Full Stack",
    "Aniket Raj",
    "JavaScript",
    "Node.js",
  ],
  authors: [{ name: "Aniket Raj", url: "https://www.rajaniket.com" }],
  alternates: {
    canonical: "https://www.rajaniket.com/blog",
  },
  openGraph: {
    title: "Blog | Aniket Raj — Full-Stack & AI Dev",
    description:
      "Technical deep dives on React, Next.js, AI/GenAI integration, and full-stack MERN development.",
    url: "https://www.rajaniket.com/blog",
    siteName: "Aniket Raj",
    images: [
      {
        url: "https://www.rajaniket.com/og-image.png",
        width: 1200,
        height: 630,
        alt: "Aniket Raj — Blog",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog | Aniket Raj",
    description:
      "Technical deep dives on React, Next.js, AI/GenAI integration, and full-stack MERN development.",
    images: ["https://www.rajaniket.com/og-image.png"],
  },
};

function BlogJsonLd({ postCount }: { postCount: number }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Aniket Raj — Blog",
    description:
      "Technical articles on React, Next.js, AI/GenAI, and full-stack MERN development.",
    url: "https://www.rajaniket.com/blog",
    author: {
      "@type": "Person",
      name: "Aniket Raj",
      url: "https://www.rajaniket.com",
    },
    numberOfItems: postCount,
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export default function BlogListPage() {
  const rawPosts = getAllPosts();
  const posts: SerializedBlogPost[] = rawPosts.map((p) => ({
    slug: p.slug,
    title: p.title,
    description: p.description,
    date: p.date,
    formattedDate: formatDate(p.date),
    readingTime: p.readingTime,
    tags: p.tags,
    coverImage:
      typeof p.coverImage === "string"
        ? p.coverImage
        : p.coverImage?.src,
    category: p.category ?? (p.type === "pdf" ? "pdf" : "article"),
    fileSize: p.fileSize,
  }));

  return (
    <>
      <Navbar />

      <BlogJsonLd postCount={posts.length} />

      <main className="min-h-screen pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <header className="mb-12">
            <span className="text-accent font-mono tracking-widest uppercase text-sm mb-4 block">
              Writing &amp; Resources
            </span>
            <h1 className="text-4xl lg:text-6xl font-black text-main mb-4 font-display tracking-tight">
              The Technical <span className="text-accent">Journal</span>
            </h1>
            <p className="text-muted text-lg max-w-2xl leading-relaxed">
              Technical deep dives, project case studies, and interview preparation guides from building production full-stack &amp; AI apps.
            </p>
            <div className="flex items-center gap-4 mt-6">
              <div className="w-20 h-1 bg-gradient-to-r from-primary to-accent rounded-full" />
              {posts.length > 0 && (
                <span className="text-muted text-sm font-mono">
                  {posts.length} {posts.length === 1 ? "entry" : "entries"}
                </span>
              )}
            </div>
          </header>

          {posts.length === 0 ? <EmptyState /> : <BlogExplorer posts={posts} />}
        </div>
      </main>

      <Footer />
    </>
  );
}

function EmptyState() {
  return (
    <div className="glass rounded-2xl p-12 text-center border border-surfaceBorder/10">
      <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-5">
        <i className="fas fa-pen-nib text-accent text-2xl" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold text-main mb-2">First post dropping soon</h2>
      <p className="text-muted text-sm max-w-xs mx-auto leading-relaxed">
        Writing about React, Next.js, AI integration, and things I learn building real projects.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 mt-6 text-accent text-sm font-semibold hover:underline"
      >
        ← Back to portfolio
      </Link>
    </div>
  );
}
