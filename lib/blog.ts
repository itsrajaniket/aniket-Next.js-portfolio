import fs from "fs";
import path from "path";
import type { BlogPost } from "@/types";
import { projects } from "./projects";

const PDF_DIR = path.join(process.cwd(), "public/content/pdfs");
const CONTENT_DIR = path.join(process.cwd(), "content/blog");
const PROJECTS_DIR = path.join(process.cwd(), "project_readme");

// Stable publication dates for static PDF guides & project case studies
// (avoids filesystem mtime shifting dates across CI/Vercel deployments)
const PDF_DATES: Record<string, string> = {
  "15_Critical_Interview_Concepts.pdf": "2026-03-18",
  "Frontend_Interview_Prep_Plan_12weeks.pdf": "2026-03-12",
  "React Interview Questions 90% of Candidetes Cannot Answer.pdf": "2026-02-28",
  "TOP 50 JS interview questions.pdf": "2026-02-14",
  "JavaScript & React Interview Questions.pdf": "2026-01-25",
  "Must-Know JavaScript Questions That Test Your Logic.pdf": "2026-01-12",
  "Top 10 Redux Question.pdf": "2025-12-20",
  "frontend_must_knows.pdf": "2025-12-05",
};

const CASE_STUDY_DATES: Record<string, string> = {
  "govscan-ai": "2026-12-11",
  "crowdlight": "2026-12-08",
  "notice-board": "2026-12-04",
  "reviewclick-ai": "2026-05-01",
  "ai-house-planner": "2026-05-01",
  "claude-counter": "2026-04-20",
  "habit-builder-kit": "2026-04-10",
  "markdown-studio": "2026-03-15",
  "beatreactor-synth": "2026-03-01",
  "corporate-job-tracker": "2026-02-15",
  "maharani-food-plaza": "2026-02-01",
};

// ── Simple Dev Cache ──────────────────────────────────────────────────────
let cachedPosts: BlogPost[] | null = null;
let lastCacheTime = 0;
const CACHE_DURATION = 5000;

function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(".pdf", "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatPdfTitle(filename: string): string {
  return filename
    .replace(/\.pdf$/i, "")
    .replace(/[-_]/g, " ")
    .replace(/\bCandidetes\b/gi, "Candidates")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function buildPdfPost(file: string, sizeBytes: number): BlogPost {
  const slug = slugify(file);
  const title = formatPdfTitle(file);
  const lower = title.toLowerCase();

  let description = "A comprehensive technical guide for frontend and backend mastery.";
  let tags = ["Deep Dive", "Guide"];

  if (lower.includes("interview") || lower.includes("knows") || lower.includes("question")) {
    tags = ["Interview Prep", "Frontend"];
    description = "Master common technical interview patterns, core concepts, and architecture decisions.";
  } else if (lower.includes("react")) {
    tags = ["React", "Performance"];
    description = "Advanced patterns for scaling high-performance React applications.";
  } else if (lower.includes("redux")) {
    tags = ["Redux", "State Management"];
    description = "Essential Redux architecture questions and practical state management patterns.";
  }

  return {
    slug: `/blog/${slug}`,
    title,
    description,
    date: PDF_DATES[file] ?? "2026-01-01",
    readingTime: "PDF Guide",
    tags,
    category: "pdf",
    type: "pdf",
    pdfUrl: `/content/pdfs/${encodeURIComponent(file)}`,
    fileSize: formatBytes(sizeBytes),
  };
}

// ── Human Readable Date Formatter ─────────────────────────────────────────
export function formatDate(dateStr: string) {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function parseFrontmatter(raw: string): { data: Record<string, string>; content: string } {
  const fmRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/;
  const match = raw.match(fmRegex);
  if (!match) return { data: {}, content: raw };

  const data: Record<string, string> = {};
  match[1].split("\n").forEach((line) => {
    const [key, ...rest] = line.split(":");
    if (key && rest.length) data[key.trim()] = rest.join(":").trim().replace(/^["']|["']$/g, "");
  });

  return { data, content: match[2] };
}

export function getAllPosts(): BlogPost[] {
  const now = Date.now();
  if (cachedPosts && now - lastCacheTime < CACHE_DURATION) {
    return cachedPosts;
  }

  const posts: BlogPost[] = [];

  // 1. Load MDX Blog Posts
  if (fs.existsSync(CONTENT_DIR)) {
    const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".mdx"));
    files.forEach((file) => {
      try {
        const raw = fs.readFileSync(path.join(CONTENT_DIR, file), "utf-8");
        const { data } = parseFrontmatter(raw);
        const slug = file.replace(".mdx", "");

        posts.push({
          slug: `/blog/${slug}`,
          title: data.title ?? slug,
          description: data.description ?? "Deep dive into modern web development and architectural patterns.",
          date: data.date ?? "2026-05-01",
          readingTime: data.readingTime ?? "5 min read",
          tags: data.tags ? data.tags.split(",").map((t: string) => t.trim()) : ["Engineering"],
          coverImage: data.coverImage,
          category: "article",
          type: "mdx",
        });
      } catch (e) {
        console.error(`Error reading blog post ${file}:`, e);
      }
    });
  }

  // 2. Load Project Readmes as Case Studies
  if (fs.existsSync(PROJECTS_DIR)) {
    projects.forEach((project) => {
      if (project.hasCaseStudy) {
        posts.push({
          slug: `/projects/${project.id}`,
          title: project.title,
          description: project.description,
          date: CASE_STUDY_DATES[project.id] ?? "2026-05-01",
          readingTime: "Case Study",
          tags: ["Case Study", ...project.tags.slice(0, 2)],
          coverImage: project.image,
          category: "case-study",
          type: "mdx",
        });
      }
    });
  }

  // 3. Load PDF Guides
  if (fs.existsSync(PDF_DIR)) {
    const files = fs.readdirSync(PDF_DIR).filter((f) => f.toLowerCase().endsWith(".pdf"));
    files.forEach((file) => {
      try {
        const stats = fs.statSync(path.join(PDF_DIR, file));
        posts.push(buildPdfPost(file, stats.size));
      } catch (e) {
        console.error(`Error reading PDF ${file}:`, e);
      }
    });
  }

  const sorted = posts.sort((a, b) => (a.date < b.date ? 1 : -1));
  cachedPosts = sorted;
  lastCacheTime = now;
  return sorted;
}

export function getPostBySlug(slug: string): { post: BlogPost; content: string } | null {
  const filePath = path.join(CONTENT_DIR, `${slug}.mdx`);
  if (fs.existsSync(filePath)) {
    const raw = fs.readFileSync(filePath, "utf-8");
    const { data, content } = parseFrontmatter(raw);
    const post: BlogPost = {
      slug: `/blog/${slug}`,
      title: data.title ?? slug,
      description: data.description ?? "Deep dive into modern web development.",
      date: data.date ?? "2026-05-01",
      readingTime: data.readingTime ?? "5 min read",
      tags: data.tags ? data.tags.split(",").map((t: string) => t.trim()) : ["Engineering"],
      coverImage: data.coverImage,
      category: "article",
      type: "mdx",
    };
    return { post, content };
  }

  if (fs.existsSync(PDF_DIR)) {
    const pdfs = fs.readdirSync(PDF_DIR);
    const match = pdfs.find((p) => slugify(p) === slug);
    if (match) {
      const stats = fs.statSync(path.join(PDF_DIR, match));
      return { post: buildPdfPost(match, stats.size), content: "" };
    }
  }

  return null;
}

export function getAllSlugs(): string[] {
  const posts: string[] = [];
  if (fs.existsSync(CONTENT_DIR)) {
    posts.push(...fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".mdx")).map((f) => f.replace(".mdx", "")));
  }
  if (fs.existsSync(PDF_DIR)) {
    posts.push(...fs.readdirSync(PDF_DIR).filter((f) => f.toLowerCase().endsWith(".pdf")).map((f) => slugify(f)));
  }
  return posts;
}

export function getRelatedPosts(currentSlug: string): { prev?: BlogPost; next?: BlogPost } {
  const allPosts = getAllPosts();
  const targetSlug = `/blog/${currentSlug}`;
  const currentIndex = allPosts.findIndex((p) => p.slug === targetSlug);

  if (currentIndex === -1) return {};

  return {
    prev: allPosts[currentIndex + 1],
    next: allPosts[currentIndex - 1],
  };
}
