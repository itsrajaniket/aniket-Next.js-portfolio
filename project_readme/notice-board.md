# 📌 Notice Board Application

![Next.js](https://img.shields.io/badge/Next.js-16.2.10-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19.2.4-blue?style=for-the-badge&logo=react)
![Prisma](https://img.shields.io/badge/Prisma-5.22.0-1B222D?style=for-the-badge&logo=prisma)
![TiDB](https://img.shields.io/badge/TiDB-Cloud-white?style=for-the-badge&logo=tidb)
![TailwindCSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC?style=for-the-badge&logo=tailwind-css)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

A responsive, production-ready notice board to create, manage, and view important announcements efficiently.

---

## 1. Project Overview

Notice Board Application is a full-stack web application designed for broadcasting announcements across an organization, school, or community. Groups often struggle with scattered communication channels, leading to missed updates and confusion.

> **One-Line Value Proposition:** Centralizes announcements with database-level priority sorting so urgent information is always seen first.

---

## 2. Live Demo & Visuals

- **Live Demo:** [https://notice-board-tau-seven.vercel.app/](https://notice-board-tau-seven.vercel.app/)
- **Source Code:** [https://github.com/itsrajaniket/notice-board](https://github.com/itsrajaniket/notice-board)

![Notice Board Dashboard](/images/projects/project-noticeboard.jpg)

---

## 3. Tech Stack & Choices

| Technology | Version | Category | Why Chosen |
| :--- | :--- | :--- | :--- |
| **Next.js (Pages Router)** | `16.2.10` | Core | Built-in API routes and SSR without managing a separate backend server. |
| **React** | `19.2.4` | Core | Component-based UI creation with clean, predictable state management. |
| **Prisma** | `5.22.0` | Storage & APIs | Type-safe ORM generating optimized SQL queries and preventing runtime schema mismatches. |
| **TiDB Cloud** | Latest | Storage & APIs | Serverless MySQL-compatible database with automatic scaling. |
| **Tailwind CSS** | `4.x` | Styling | Utility-first styling engine for rapid glassmorphism and responsive layout iteration. |
| **date-fns** | `4.4.0` | Utilities | Lightweight date formatting without Moment.js bundle overhead. |
| **lucide-react** | `1.23.0` | Assets | Tree-shakeable, customizable SVG icon components. |
| **next-themes** | `0.4.4` | Utilities | Seamless light/dark mode toggling without Next.js hydration flicker. |

---

## 4. Core Features

### Notice Management ⭐
- **What it does:** Create, read, update, and delete announcements through a unified interface (`src/pages/notice/form.tsx`).
- **User experience:** Dynamic form validation with immediate loading and submission feedback.

### Priority Sorting ⭐
- **What it does:** Enforces database-level sorting where `Urgent` notices bypass chronological ordering and pin directly to the top of the feed.
- **User experience:** Critical alerts stand out with distinct red/neon styling alongside category badges (`Exam`, `Event`, `General`, etc.).

### Premium UI & Dark Mode ⭐
- **What it does:** Glassmorphism interface with integrated `next-themes` light/dark toggling.
- **User experience:** Smooth micro-animations, hover lifts, and zero flicker across theme transitions.

### Server-Side Validation
- **What it does:** Intercepts API payloads in Next.js handlers to validate data types, required fields, and Prisma enum bounds before database writes.

---

## 5. Architecture & Project Structure

Monolithic serverless Next.js application deployed on Vercel, where React UI views and Node.js API handlers share a single repository and communicate with TiDB Cloud through a singleton Prisma Client.

```text
notice-board/
├── prisma/
│   ├── schema.prisma            # Database schema and Prisma configuration
│   └── migrations/              # SQL migration history
├── src/
│   ├── components/
│   │   └── Layout.tsx           # Global UI wrapper with navigation and footer
│   ├── lib/
│   │   └── prisma.ts            # Singleton Prisma Client instantiation
│   ├── pages/
│   │   ├── api/notices/
│   │   │   ├── index.ts         # GET (list all) and POST (create)
│   │   │   └── [id].ts          # GET (single), PUT (update), and DELETE
│   │   ├── notice/form.tsx      # Unified Add/Edit React form component
│   │   ├── _app.tsx             # Next.js application entry point
│   │   ├── _document.tsx        # Base HTML document structure
│   │   └── index.tsx            # Main dashboard displaying all notices
│   └── styles/globals.css       # Tailwind v4 variables and global CSS rules
└── package.json
```

---

## 6. State Management & Data Flow

State is managed locally in React components via `useState` and `useEffect`.

1. User navigates to `src/pages/notice/form.tsx` and edits `formData` via `handleChange`.
2. Submitting triggers `handleSubmit`, sets `isSaving` loading state, and sends `POST /api/notices`.
3. The API route validates `req.body` and writes to TiDB Cloud via `prisma.notice.create()`.
4. On HTTP `201`, Next.js router redirects back to `/` where `useEffect` fetches `GET /api/notices` and renders the priority-sorted feed.

---

## 7. API Reference

| Method | Endpoint | Description | Request Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/notices` | Fetches all notices ordered by priority | N/A | `Array<Notice>` |
| `POST` | `/api/notices` | Creates a new notice | `{ title, body, category, priority, publishDate, image }` | `Notice` (201) / Error (400/500) |
| `GET` | `/api/notices/:id` | Fetches a single notice by ID | N/A | `Notice` (200) / Error (404) |
| `PUT` | `/api/notices/:id` | Updates an existing notice | `{ title, body, category, priority, publishDate, image }` | `Notice` (200) / Error (400/404) |
| `DELETE` | `/api/notices/:id` | Deletes a notice | N/A | Success (200) / Error (404) |

---

## 8. Local Installation & Setup

```bash
git clone https://github.com/itsrajaniket/notice-board.git
cd notice-board
npm install
```

Create `.env` with your TiDB Cloud SSL connection string:

```env
DATABASE_URL="mysql://USER:PASSWORD@HOST:4000/DATABASE?sslaccept=strict"
```

```bash
npx prisma migrate dev
npm run dev
```

---

## 9. Security, Limitations & Roadmap

- **Security:** Parameterized Prisma queries prevent SQL injection, React escapes rendered notice content against XSS, and `DATABASE_URL` remains strictly server-side.
- **Current Limitations:** Image attachments use external URLs, and pagination is planned for large feeds.
- **Roadmap:** NextAuth admin authentication, S3/Cloudinary image uploads, pagination/infinite scroll, and full-text search with category filtering.

## License

Licensed under the **MIT License**.
