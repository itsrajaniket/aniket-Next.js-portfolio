# 🛰️ GovScan AI

![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20.0.0-68a063?style=for-the-badge&logo=node.js&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-3.5_Flash_/_3.8_Flash-4285F4?style=for-the-badge&logo=google&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-sql.js_WASM_1.11.0-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Telegram](https://img.shields.io/badge/Telegram_Bot-Direct_HTTP_API-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)
![SheetJS](https://img.shields.io/badge/SheetJS-xlsx_0.18.5-107C41?style=for-the-badge&logo=microsoftexcel&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

Autonomous, local-first intelligence radar that discovers Indian government and PSU job notifications, evaluates eligibility clause-by-clause via Google Gemini, and delivers actionable alerts to Telegram, Excel, and an interactive dashboard.

---

## 1. Project Overview

GovScan AI is an automated, single-user job discovery and eligibility radar running locally on Node.js. It autonomously monitors Indian central government career portals, premier research institutions (such as ISRO, CDAC, and DRDO), and recruitment indexers, downloads primary recruitment notices (PDF, HTML, DOCX), and parses their textual content. The extracted requirements are evaluated against the candidate's exact academic profile, demographic category, and age cutoff dates using Google Gemini, storing structured vacancies into an embedded SQLite database and dispatching actionable alerts and reports.

Navigating government employment in India presents severe logistical challenges for candidates. Recruitment portals publish multi-page PDFs (typically 20 to 60 pages) with dense eligibility matrices, convoluted educational equivalence clauses, category-specific age relaxations, and strict closing deadlines. Aggregator websites list hundreds of daily advertisements, but over 95% do not match a candidate's specific background, creating notification fatigue. Missing an application window often delays a candidate's opportunity by an entire year.

The system is configured for a candidate holding an M.Sc in Electronics & Communication, B.Sc (Hons) in Physics, an online MCA in progress, a central OBC-NCL certificate with Bihar domicile, and zero prior corporate experience (freshers-eligible).

> **One-Line Value Proposition:** GovScan AI replaces hours of daily manual notification scouring with an autonomous zero-cost radar that evaluates complex government recruitment PDFs against your exact qualifications and alerts you only when you are genuinely eligible.

---

## 2. Live Demo & Visuals

- **Live Web Dashboard:** [https://itsrajaniket.github.io/GovScan-AI/](https://itsrajaniket.github.io/GovScan-AI/) (served via GitHub Pages from `/docs`)
- **Local Offline Dashboard:** Generated at `data/dashboard.html` and viewable in any browser without an active web server (`npm run dashboard -- --open`)
- **Telegram Channel Delivery:** Direct dispatch of real-time alerts and daily `.xlsx` documents to the configured Telegram bot

![GovScan AI Mission Control Dashboard](/images/projects/project-govscan.jpg)

---

## 3. Tech Stack & Choices

### Core Runtime & Storage

| Technology | Version | Purpose | Why Chosen Over Alternatives |
| :--- | :--- | :--- | :--- |
| **Node.js** | `>=20.0.0` | Primary runtime environment | Built-in ES module support, native `fetch` / `FormData` / `Blob` implementation, and robust async child process orchestration. |
| **JavaScript (ES Modules)** | ES2024 | Application language | Avoids TypeScript compilation overhead on the client machine while maintaining fast execution and clean native module syntax. |
| **sql.js** | `^1.11.0` | Embedded SQLite database engine | Pure WebAssembly port of SQLite; runs without requiring native C++ build tools (`node-gyp` / MSVC Build Tools) on Windows. |
| **xlsx** | `^0.18.5` | Multi-tab spreadsheet generation | Generates native binary `.xlsx` files with custom column formatting and sheet schemas without Microsoft Excel. |

### AI, Parsing & Networking

| Technology | Version | Purpose | Why Chosen Over Alternatives |
| :--- | :--- | :--- | :--- |
| **@google/generative-ai** | `^0.24.0` | AI eligibility evaluation client | Official Google Gemini SDK supporting structured JSON schema responses, system instructions, and token telemetry. |
| **pdf-parse** | `^1.1.1` | Local PDF text extraction | Fast text extraction from digital government PDF notices; cuts Gemini API token usage by up to 90% vs. base64 PDFs. |
| **mammoth** | `^1.8.0` | DOCX document text extraction | Extracts clean raw text from legacy Word `.docx` notices published by university boards and regional PSUs. |
| **cheerio** | `^1.0.0` | Server-side HTML traversal | Lightweight DOM parser for scraping career portal tables and resolving direct PDF notice paths. |
| **node-fetch** | `^3.3.0` | Outbound HTTP & binary downloads | Handles streaming binary downloads for multi-megabyte PDFs and multipart FormData dispatch to Telegram Bot API. |
| **dotenv** | `^16.4.0` | Environment management | Loads local `.env` configuration securely without polluting system-wide environment variables. |

### Architecture Philosophy
1. **Zero Recurring Server Costs:** Operates completely within free-tier allowances (Google Gemini AI Studio, Telegram Bot API, and GitHub Pages).
2. **Defense-in-Depth Pre-Filtering:** Protects bandwidth and LLM tokens via domain verification, non-job keyword rejection, and dynamic year cutoffs.
3. **Resilience & Idempotence:** Uses SHA-256 document hashing and composite natural keys (`organisation`, `advertisement_no`, `post_name`) to prevent duplicate AI evaluations.

---

## 4. Core Features

### Multi-Source Discovery & Portal Scraping
- **Portal Page Watchers (CSS Hashing):** Computes SHA-256 hashes of career page DOM sections using `cheerio` (`src/core/watcher.js`) and flags new notifications from ISRO, CDAC, BEL, DRDO, ECIL, and BARC only when genuine site changes occur.
- **Dynamic Year Cutoff, Stub Gate & Depth Limiter:** Rejects notices older than `currentYear - 1`, blocks empty JS registration portals (`cdn.digialm.com`, `/eforms/`), syllabi, press notes, and shortlists via `verifyNoticeCandidate()`, and caps watcher traversal to the top 25 newest items.
- **Sarkari Result & Aggregator Feed Indexer:** Scrapes latest listings (`src/core/sarkari-result.js`, `src/core/aggregators.js`), resolves summary pages, and prioritizes official `.gov.in` / PSU `.pdf` files via `pickPreferredNoticeUrl()`.

### Document Processing & Text Extraction
- **Adaptive Multi-Format Extractor & 1-Hop PDF Resolver:** Inspects magic bytes (`detectMagicFormat` in `src/core/pdf-handler.js`) to classify PDF, JPEG/PNG poster images, DOCX (`mammoth`), and HTML (`cheerio` with nav/footer stripping), automatically following 1-hop embedded `.pdf` links.
- **Document Hash Deduplication:** Generates SHA-256 hashes of downloaded buffers prior to persistence and checks the SQLite `jobs.pdf_hash` index.

### AI-Driven Eligibility Verification
- **Versioned Precision Eligibility Evaluator (`prompt_v2.txt`):** Combines extracted notice text with `config/profile.json` and hot-swappable prompt rules (`src/core/gemini.js`). Separates regular vs. online degrees, hard-rejects mandatory experience, exceeded age, missing GATE/B.Ed, and strict B.E./B.Tech-only posts without equivalence clauses.
- **Daily Rate Limiting & Safety Counter:** Enforces a local safety threshold (`GEMINI_DAILY_LIMIT=1400`, below the 1500 free-tier cap) tracked atomically in `data/.api_counter.json`.
- **Strict Disqualification Enforcement:** Demotes vacancies where `candidateAge > max_age_for_my_category` or mandatory ITI/Diploma trades are required to Tier 4 (Not Eligible).

### Storage, Reporting & Automation
- **2-Column Responsive Executive Dashboard:** Compiles SQLite records into a standalone HTML file (`data/dashboard.html` & `docs/index.html`) with 3-way view switching (`Grid (2-Col)`, `Full Width`, `Timeline`), live JS search, and `localStorage`-persisted card tracking (`Mark Applied` / `Dismiss`).
- **Categorized 4-Tab Excel Workbook:** Exports formatted `.xlsx` sheets (`1_Ready_To_Apply`, `2_Manual_Review`, `3_Expired_Deadlines`, `4_All_Jobs_Archive`) via `src/cli/export-excel.js`.
- **Targeted Telegram Alerts & Daily Git Sync:** Dispatches HTML alerts with countdown urgency and daily `.xlsx` files (`src/core/telegram.js`), and auto-pushes `docs/` to GitHub Pages via `src/cli/daily-run.js` on Windows Task Scheduler.

---

## 5. Architecture & Project Structure

```text
DISCOVERY INGESTION (ISRO, CDAC, BEL, Sarkari Result, Aggregators)
   │
   ▼
VERIFICATION GATE (Official Domain Check + Non-Job Filter + Year Cutoff)
   │
   ▼
TEXT EXTRACTION & DEDUP (pdf-parse / mammoth / cheerio + SHA-256 Hash)
   │
   ▼
GEMINI ELIGIBILITY AUDIT (Profile + Category Age Cutoff + Experience Check)
   │
   ▼
STORAGE & DISPATCH
  1. SQLite Database (sql.js WASM Persistence)
  2. Interactive 2-Col Dashboard (data/dashboard.html & docs/index.html)
  3. Multi-Tab Excel Workbook (data/exports/*.xlsx)
  4. Mobile Telegram Alerts & Daily Document Dispatch
  5. Automated Daily Git Push to GitHub Pages
```

### Directory Overview

```text
GovScan AI/
├── config/
│   ├── profile.json          # Candidate degrees, category, domicile & age rules
│   ├── prompt_v2.txt         # Active high-precision Gemini eligibility prompt
│   ├── settings.json         # Pipeline thresholds & alert rules
│   └── sources.json          # Career portal watchers & aggregator endpoints
├── data/
│   ├── govscan.sqlite        # Embedded SQLite database (sql.js WASM)
│   ├── dashboard.html        # Generated offline mission control UI
│   ├── exports/              # Generated CSV and 4-tab Excel reports
│   └── notices/              # Downloaded primary PDF/DOCX/HTML notices
├── docs/index.html           # GitHub Pages public mirror
├── scripts/                  # Audit, diagnostics & Windows Task Scheduler scripts
└── src/
    ├── cli/                  # daily-run, discover, dashboard, export-excel, reminders, add, check
    └── core/                 # database, gemini, pdf-handler, watcher, verify, telegram, aggregators
```

---

## 6. State Management & Data Flow

State lives across three tiers:
1. **Persistent SQLite Database (`data/govscan.sqlite`):** Single source of truth for discovered vacancies, ISO-normalized deadlines, eligibility tiers (1–4), and verification notes.
2. **Quota Counter (`data/.api_counter.json`):** Atomic JSON counter tracking daily Gemini API requests.
3. **Client-Side Dashboard State (`data/dashboard.html`):** Embeds the database snapshot as `const allJobs = [...]` with instant DOM filtering and `localStorage` persistence (`govscan_user_actions`).

### Outbound External APIs

| Service | Method | Endpoint | Purpose |
| :--- | :--- | :--- | :--- |
| **Google Gemini API** | `POST` | `generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` | Evaluates extracted notice text against candidate JSON schema |
| **Telegram Bot API** | `POST` | `api.telegram.org/bot{token}/sendMessage` | Sends HTML-formatted Tier 1/2 alerts & deadline reminders |
| **Telegram Bot API** | `POST` | `api.telegram.org/bot{token}/sendDocument` | Dispatches generated daily 4-tab `.xlsx` workbook |

---

## 7. Getting Started

### Prerequisites
- **Node.js** `>=20.0.0`, **Git**, **Google Gemini API Key**, and **Telegram Bot Token + Chat ID**.

### Installation & Commands

```bash
git clone https://github.com/itsrajaniket/GovScan-AI.git
cd "GovScan AI"
npm install
cp .env.example .env
```

```bash
npm run daily                  # Run full automated pipeline (discovery -> dashboard -> Excel -> Telegram -> Git)
npm run discover               # Scan portals & evaluate eligibility
npm run dashboard -- --open    # Build and open local mission control dashboard
npm run excel                  # Export 4-tab categorized Excel workbook
```

---

## 8. Security, Privacy & Roadmap

- **Local Credentials & Zero Telemetry:** API keys and Telegram tokens live exclusively in `.env` (git-ignored along with `data/govscan.sqlite` and `logs/`).
- **Completed Milestones:** `sql.js` WASM persistence, multi-format extraction (PDF/HTML/DOCX/image posters), `prompt_v2.txt` precision rules, 2-column executive dashboard, 4-tab Excel export, Telegram countdown alerts, and automated daily GitHub Pages sync.
- **Upcoming:** OCR fallback for low-resolution scanned gazettes, browser helper pre-filling, and desktop native push notifications.

## License

Licensed under the **MIT License** (2026).
