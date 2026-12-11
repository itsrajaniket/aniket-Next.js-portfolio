import type { Project } from "@/types";

import habitImg from "@/public/images/projects/project-habit.jpg";
import markdownImg from "@/public/images/projects/project-markdown.png";
import beatreactorImg from "@/public/images/projects/project-beatreactor.jpg";
import jobtrackerImg from "@/public/images/projects/project-jobtracker.jpg";
import maharaniImg from "@/public/images/projects/project-maharani.jpg";
import weatherImg from "@/public/images/projects/project-weather.jpg";
import speechImg from "@/public/images/projects/project-speech.jpg";
import qrImg from "@/public/images/projects/project-qr.jpg";
import dogImg from "@/public/images/projects/project-dog.jpg";
import claudeImg from "@/public/images/projects/project-claude.png";
import reviewclickImg from "@/public/images/projects/project-reviewclick.png";
import aihouseplanImg from "@/public/images/projects/project-aihouseplan.png";
import govscanImg from "@/public/images/projects/project-govscan.jpg";
import crowdlightImg from "@/public/images/projects/project-crowdlight.jpg";
import noticeboardImg from "@/public/images/projects/project-noticeboard.jpg";

export const projects: Project[] = [
  {
    id: "govscan-ai",
    title: "GovScan AI",
    description:
      "Autonomous, local-first intelligence radar that discovers Indian government & PSU job notifications, evaluates eligibility clause-by-clause via Google Gemini, and delivers alerts to Telegram, Excel, and an interactive dashboard.",
    tags: ["NODE.JS", "GEMINI API", "SQLITE", "TELEGRAM API"],
    github: "https://github.com/itsrajaniket/GovScan-AI",
    live: "https://itsrajaniket.github.io/GovScan-AI/",
    image: govscanImg,
    icon: "fas fa-satellite-dish",
    featured: true,
    accentColor: "emerald",
    hasCaseStudy: true,
  },
  {
    id: "crowdlight",
    title: "CrowdLight",
    description:
      "Zero-install synchronized smartphone light show engine for stadiums and concerts using WebSockets, sub-1ms NTP clock sync, Web Audio synthesis, and a < 25 KB audience client.",
    tags: ["WEBSOCKETS", "NODE.JS", "WEB AUDIO API", "HTML5 / CSS3"],
    github: "https://github.com/itsrajaniket/CrowdLight",
    live: "https://crowdlight-4u52.onrender.com/",
    image: crowdlightImg,
    icon: "fas fa-bolt",
    featured: true,
    accentColor: "cyan",
    hasCaseStudy: true,
  },
  {
    id: "notice-board",
    title: "Notice Board App",
    description:
      "Full-stack announcement board with database-level priority sorting that pins Urgent notices first, category badges, and a dark/light glassmorphism UI built with Next.js, Prisma, and TiDB Cloud.",
    tags: ["NEXT.JS", "REACT", "PRISMA", "TIDB", "TAILWIND CSS"],
    github: "https://github.com/itsrajaniket/notice-board",
    live: "https://notice-board-tau-seven.vercel.app/",
    image: noticeboardImg,
    icon: "fas fa-thumbtack",
    featured: true,
    accentColor: "indigo",
    hasCaseStudy: true,
  },
  {
    id: "reviewclick-ai",
    title: "ReviewClick AI",
    description:
      "A high-performance reputation management platform that turns physical business scans into 5-star Google Reviews using a frictionless AI funnel and Gemini 1.5 Flash.",
    tags: ["NEXT.JS", "GEMINI AI", "SUPABASE", "CLERK"],
    github: "https://github.com/itsrajaniket",
    live: "https://reviewclick.vercel.app/",
    image: reviewclickImg,
    icon: "fas fa-magic",
    featured: true,
    accentColor: "blue",
    hasCaseStudy: true,
  },
  {
    id: "ai-house-planner",
    title: "AI House Map Planner",
    description:
      "Proportional residential 2D floor plan generation tool with structural staircase vertical locking and traditional Vastu Shastra orientation guidelines.",
    tags: ["NEXT.JS", "TYPESCRIPT", "GEMINI API", "TAILWIND CSS"],
    github: "https://github.com/itsrajaniket/aihouseplanner",
    live: "https://aihouseplanner.vercel.app/",
    image: aihouseplanImg,
    icon: "fas fa-home",
    featured: true,
    accentColor: "teal",
    hasCaseStudy: true,
  },
  {
    id: "claude-counter",
    title: "Token Tracker for Claude",
    description:
      "A privacy-first modern browser extension for Claude.ai granting real-time token tracking, 5-minute context cache countdowns, and exact session usage bars injected seamlessly into the native UI.",
    tags: ["JAVASCRIPT", "MANIFEST V3", "WEB APIS"],
    github: "https://github.com/itsrajaniket/Claude-Counter-Browser-Extension",
    live: "https://github.com/itsrajaniket/Claude-Counter-Browser-Extension",
    image: claudeImg,
    icon: "fas fa-puzzle-piece",
    featured: true,
    accentColor: "emerald",
    hasCaseStudy: true,
  },
  {
    id: "habit-builder-kit",
    title: "Habit Builder Kit",
    description:
      "A productivity app for building and tracking daily habits. Features streak tracking, progress visualizations, and a reminder system — all offline-first.",
    tags: ["REACT", "REDUX", "TAILWIND"],
    github: "https://github.com/itsrajaniket",
    live: "https://habit-builder-kit.vercel.app/",
    image: habitImg,
    icon: "fas fa-check-circle",
    featured: true,
    accentColor: "cyan",
    hasCaseStudy: true,
  },
  {
    id: "markdown-studio",
    title: "Markdown Studio",
    description:
      "A feature-rich React editor with real-time preview, synchronized scrolling, and multi-format export (MD/DOCX). Includes XSS protection and syntax highlighting.",
    tags: ["REACT", "PRISM.JS", "MARKED"],
    github: "https://github.com/itsrajaniket/Your-Markdown-Editor",
    live: "https://markdown-studio-pro.netlify.app/",
    image: markdownImg,
    icon: "fas fa-file-code",
    featured: true,
    accentColor: "indigo",
    hasCaseStudy: true,
  },
  {
    id: "beatreactor-synth",
    title: "BeatReactor Synth",
    description:
      "A cyberpunk music station with a dual-sound engine, real-time keyboard mapping, and built-in recording using the Web Audio API.",
    tags: ["WEB AUDIO API", "JS ES6+", "NEON UI"],
    github: "https://github.com/itsrajaniket/BeatReactor",
    live: "https://itsrajaniket.github.io/BeatReactor/",
    image: beatreactorImg,
    icon: "fas fa-compact-disc",
    featured: true,
    accentColor: "purple",
    hasCaseStudy: true,
  },
  {
    id: "corporate-job-tracker",
    title: "Corporate Job Tracker",
    description:
      "A Kanban-style job application tracker with drag-and-drop columns, deadline alerts, company notes, and CSV export.",
    tags: ["REACT", "DND-KIT", "TAILWIND"],
    github: "https://github.com/itsrajaniket",
    live: "https://corporate-job-tracker.vercel.app/",
    image: jobtrackerImg,
    icon: "fas fa-briefcase",
    featured: true,
    accentColor: "violet",
    hasCaseStudy: true,
  },
  {
    id: "maharani-food-plaza",
    title: "Maharani Food Plaza",
    description:
      "A freelance restaurant website with GSAP scroll animations, interactive menu, and EmailJS-powered reservation form.",
    tags: ["HTML", "CSS", "JS", "GSAP"],
    github: "https://github.com/itsrajaniket",
    live: "https://itsrajaniket.github.io/freelance-restaurant-app/",
    image: maharaniImg,
    icon: "fas fa-utensils",
    accentColor: "amber",
    hasCaseStudy: true,
  },
  {
    id: "weather-app",
    title: "Weather App",
    description:
      "Real-time weather data via OpenWeather API with dynamic backgrounds and smooth animated transitions.",
    tags: ["REST API", "JS"],
    github: "https://github.com/itsrajaniket/Weather-App",
    live: "https://itsrajaniket.github.io/Weather-App/",
    image: weatherImg,
    icon: "fas fa-cloud-sun",
    accentColor: "sky",
  },
  {
    id: "text-to-speech",
    title: "Text-to-Speech",
    description:
      "An accessibility tool converting text to natural-sounding speech using the browser Web Speech API.",
    tags: ["WEB SPEECH API", "JS"],
    github: "https://github.com/itsrajaniket/Text-to-Speech-Converter",
    live: "https://itsrajaniket.github.io/Text-to-Speech-Converter/",
    image: speechImg,
    icon: "fas fa-volume-up",
    accentColor: "teal",
  },
  {
    id: "qr-code-generator",
    title: "QR Code Generator",
    description:
      "Instantly generates scannable QR codes for any URL or text with download support and a clean UI.",
    tags: ["JS", "CANVAS API", "HTML"],
    github: "https://github.com/itsrajaniket/QR-Code-Generator",
    live: "https://itsrajaniket.github.io/QR-Code-Generator/",
    image: qrImg,
    icon: "fas fa-qrcode",
    accentColor: "green",
  },
  {
    id: "dog-api-gallery",
    title: "Dog API Gallery",
    description:
      "Fetches random dog images and breed info using async JavaScript — a clean demo of REST API consumption.",
    tags: ["FETCH API", "JSON", "JS"],
    github: "https://github.com/itsrajaniket/dog-api-project",
    live: "https://itsrajaniket.github.io/dog-api-project/",
    image: dogImg,
    icon: "fas fa-dog",
    accentColor: "orange",
  },
];
