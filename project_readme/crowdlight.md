# ✨ CrowdLight

![Node.js](https://img.shields.io/badge/Node.js-v18%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)
![WebSockets](https://img.shields.io/badge/WebSockets-ws_v8.23.0-010101?style=for-the-badge&logo=socketdotio&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla_ES6%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5 / CSS3](https://img.shields.io/badge/HTML5%20%2F%20CSS3-100dvh-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![Render](https://img.shields.io/badge/Render-Live_Production-46E3B7?style=for-the-badge&logo=render&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-blue?style=for-the-badge)

Zero-install synchronized smartphone light shows for stadiums, concerts, festivals, and live crowd events.

---

## 1. Project Overview

**CrowdLight** turns thousands of smartphone screens in an audience into an organic, frame-accurate stadium light matrix using nothing more than a camera QR scan and a mobile web browser. Attendees install **no native apps**, create **no user accounts**, and download **less than 25 KB of assets**, enabling instantaneous onboarding even under congested stadium 4G/5G and Wi-Fi networks.

### The Problem with Traditional Crowd Lighting
1. **Single-Use LED Wristbands (e.g. PixMob, Xylobands):** Cost event organizers ₹300–₹600 per attendee, generate plastic and lithium battery e-waste at every tour stop, and require 8+ hours of manual seat setup.
2. **Native Event Apps:** Suffer 80%+ drop-off when 100 MB downloads stall on packed cellular towers.
3. **Naive Web Implementations:** Packet arrival jitter across cellular carriers causes phones to flash out of sync.

### The CrowdLight Solution
CrowdLight solves network jitter using a lightweight **Network Time Protocol (NTP)** clock offset engine and future-timestamp scheduling (`executeAt`). By pre-buffering cue packets (+300 ms lead time) and rendering purely against synchronized absolute server time with `requestAnimationFrame`, every smartphone flashes, waves, pulses, and strobes in frame-level lockstep (`< 1.0 ms` jitter).

> **One-Line Value Proposition:** CrowdLight delivers stadium-scale synchronized light shows using the hardware audiences already carry in their pockets at zero marginal cost.

---

## 2. Live Demo & Endpoints

| Component | URL | Description |
| :--- | :--- | :--- |
| **Pro AV Landing & 100-Phone Simulator** | [https://crowdlight-4u52.onrender.com/](https://crowdlight-4u52.onrender.com/) | Interactive 100-phone arena simulator with Web Audio synthesis & live WebSocket sync |
| **Audience Client Node** | [https://crowdlight-4u52.onrender.com/audience/](https://crowdlight-4u52.onrender.com/audience/) | Ultra-lightweight audience display node (`< 25 KB` bundle) |
| **Director Lighting Console** | [https://crowdlight-4u52.onrender.com/controller/](https://crowdlight-4u52.onrender.com/controller/) | PIN-protected showpad with live headcounts & cue controls |
| **Source Code** | [https://github.com/itsrajaniket/CrowdLight](https://github.com/itsrajaniket/CrowdLight) | Full GitHub repository |

![CrowdLight 100-Phone Arena Simulator](/images/projects/project-crowdlight.jpg)

---

## 3. Tech Stack & Choices

| Technology | Purpose | Why Chosen Over Alternatives |
| :--- | :--- | :--- |
| **Node.js (`v18+`)** | Backend execution runtime | Non-blocking I/O managing thousands of concurrent WebSockets under `< 60 MB` RAM. |
| **Vanilla JavaScript (ES6+)** | Frontend execution on all nodes | Eliminates framework overhead; keeps the audience bundle at **24.8 KB** uncompressed (~6 KB gzipped). |
| **Raw WebSockets (`ws v8.23.0`)** | Bi-directional communication | Minimal protocol overhead and sub-millisecond dispatch without Socket.IO polling fallbacks. |
| **Web Audio API** | Concert synthesizer & sound FX | Procedural 808 sub-kicks and wave sweeps with zero MP3 asset downloads. |
| **Screen Wake Lock API** | Display persistence | Keeps smartphone screens awake at full brightness during performances. |
| **High Resolution Time API** | Monotonic NTP clock sync | `performance.now()` microsecond precision immune to system clock drift. |
| **In-Memory State Store** | Ephemeral show state cache | Instant catch-up for reconnecting devices or late joiners without database latency. |

---

## 4. Core Features

### 1. Interactive 100-Phone Live Arena Simulator
- **100-Device Stadium Amphitheater:** 5-tier curved amphitheater grid rendered from stage perspective with natural scaling and atmospheric crowd haze.
- **Concert Stage LED Wall:** Moving head spotlights and virtual LED backdrop displaying live cue names, BPM, and NTP sync indicators.
- **Two-Way Live WebSocket Integration:** Real phones joining via QR anchor directly to Row 1 with a glowing green halo and `YOU` indicator pin.
- **Built-In Concert Audio Synth:** Generates 808 sub-bass kick drums on beat pulses and harmonic sweeps on stadium waves.

### 2. Audience Screen Client (`< 25 KB`)
- **Zero-Friction 1-Tap Join:** Scan QR, tap "JOIN SHOW" — no login, permissions, or app store downloads.
- **Sub-1ms NTP Clock Sync:** 5-ping roundtrip averaging with jitter rejection.
- **Resilient Auto-Reconnect & Battery Care:** Exponential backoff (`1s–12s` + jitter), instant reconnect on `online`, and suspends `requestAnimationFrame` on static colors or blackouts.

### 3. Director Lighting Console
- **PIN-Protected Security & Live Telemetry:** Operator PIN (`1234` default), live connected phone counter, active effect preview, and emergency Blackout kill-switch.
- **Comprehensive Cue Palette:** Solid Colors (9 presets + picker), Beat Pulse with Tap-Tempo (`(1 - phase)^2.2` power curve), 10-step Stadium Wave (`120ms–300ms`), Synchronized Strobe (`80ms–250ms`), Smooth Color Fades (`1.5s–5.0s`), Synchronized `3-2-1-GO!` Countdown, and full-screen text banners (`LOUDER!`, `DROP!`, `HANDS UP`).

### 4. Business & Sustainability Impact Calculator
- Localized in **Indian Rupees (₹ / INR)** across 500 to 50,000 attendees, estimating cost savings vs. physical LED wristbands (₹400/head baseline) and plastic/battery e-waste diverted.

---

## 5. Architecture & File Structure

```text
                Node.js Server (server/index.js)
  • Zero-Express Static File Streamer
  • WebSocket Broadcast Hub (ws v8.23.0)
  • NTP Ping/Pong Responder & In-Memory State Cache
        │                                   │
        ▼ (WSS: controller)                 ▼ (WSS: audience)
Director Console (public/controller/)   Audience Phones (public/audience/)
  • PIN Authentication                    • Sub-1ms NTP Engine
  • Tap-Tempo & Preset Cues               • Screen Wake Lock
  • Live Audience Headcount               • < 25 KB Bundle Size
```

```text
crowdlight/
├── server/
│   ├── index.js          # HTTP static server, WebSocket hub & NTP clock sync
│   ├── config.js         # Ports, operator PIN & sync buffer settings
│   └── state.js          # Ephemeral show state cache
├── public/
│   ├── index.html        # Pro AV landing page & 100-phone arena simulator
│   ├── landing.css       # Mobile-responsive layout (360px–430px viewports)
│   ├── landing.js        # Arena simulator, Web Audio synth & two-way sync
│   ├── audience/         # < 25 KB fullscreen audience node (100dvh, Wake Lock, NTP)
│   └── controller/       # High-contrast FOH director showpad
└── tools/
    ├── loadtest.js       # Concurrency stress tester (100–500 simulated devices)
    └── make-qr.js        # Auto-discovering LAN/cloud QR generator
```

---

## 6. State Management & Command Lifecycle

1. **Director Trigger:** Operator clicks "Beat Pulse" (`128 BPM`, `#06b6d4`), sending `{"type": "cmd", "name": "PULSE", "params": {"hex": "#06b6d4", "bpm": 128}}` over WSS.
2. **Server Validation & Timestamping:** `server/index.js` verifies `socket.role === 'controller' && socket.authenticated`, computes `executeAt = Date.now() + 300`, caches state in `server/state.js`, and pre-serializes the broadcast JSON once.
3. **Broadcast & Echo:** Sends the scheduled packet to all audience clients and echoes back to the controller status panel.
4. **Synchronized Render:** Each phone computes `remaining = executeAt - getServerTime()` and renders `(1 - phase)^2.2` inside `requestAnimationFrame` at the exact target millisecond.

---

## 7. API & WebSocket Protocol Reference

### HTTP Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Pro AV landing page & interactive 100-phone simulator |
| `GET` | `/audience/` | Lightweight audience screen client (`< 25 KB`) |
| `GET` | `/controller/` | Director lighting console dashboard |
| `GET` | `/qr.png` / `/qr.svg` | High-resolution venue projection QR codes |
| `GET` | `/api/test-color` | Diagnostic endpoint broadcasting a color cue |
| `GET` | `/api/test-blackout` | Diagnostic endpoint broadcasting an instant blackout |

### WebSocket Messages
- **Client → Server:** `hello` (audience registration or controller PIN auth), `ping` (NTP calibration with `t0 = performance.now()`), `cmd` (lighting cue from authenticated controller).
- **Server → Client:** `welcome` (assigns `joinNumber`), `pong` (returns `t0` and server `ts = Date.now()`), `cmd` (scheduled cue with `executeAt`), `state` (late-joiner catch-up), `stats` (live connected count).

---

## 8. Browser APIs & Getting Started

- **Screen Wake Lock API (`navigator.wakeLock`)**, **Dynamic Viewport Units (`100dvh`)**, **High Resolution Time (`performance.now()`)**, **`requestAnimationFrame`**, **Web Audio API (`AudioContext`)**, and **Network Information (`window.online`)**.

```bash
git clone https://github.com/itsrajaniket/CrowdLight.git
cd crowdlight
npm install
npm start
```

Open `http://localhost:3000/` for the 100-phone simulator, `/controller/` (PIN `1234`) to drive cues, and `/audience/` on a phone or browser tab to join live.

---

## 9. Security & Roadmap

- **Role Separation & Zero PII:** Unauthenticated audience sockets cannot broadcast commands; CrowdLight uses zero cookies, zero tracking, and TLS (`https://` / `wss://`) in production.
- **Upcoming:** Multi-section spatial seating (Balcony / Floor / Left / Right), Web Audio FFT microphone beat detection, and Redis Pub/Sub horizontal scaling.

## License

Licensed under the **ISC License** — Copyright (c) 2026 Aniket Raj.
