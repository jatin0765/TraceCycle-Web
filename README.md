<div align="center">

<img src="assets/img/logo.svg" alt="TraceCycle logo" width="88" height="88">

# TraceCycle

### Traceable waste collection and verified recycling for a gram panchayat

**हर किलो का हिसाब** — *Every kilo, accounted for.*

[![Tests](https://github.com/<your-username>/<your-repo>/actions/workflows/test.yml/badge.svg)](https://github.com/<your-username>/<your-repo>/actions/workflows/test.yml)
[![Deploy](https://github.com/<your-username>/<your-repo>/actions/workflows/deploy.yml/badge.svg)](https://github.com/<your-username>/<your-repo>/actions/workflows/deploy.yml)
![No build step](https://img.shields.io/badge/build-none%20required-1A3A6B)
![PWA](https://img.shields.io/badge/PWA-installable%20%26%20offline-5A0FC8)
![Languages](https://img.shields.io/badge/languages-English%20%7C%20हिंदी-orange)
![Vanilla JS](https://img.shields.io/badge/stack-HTML%20%2B%20CSS%20%2B%20vanilla%20JS-F7DF1E)

**[Live Demo](#)** · **[Features](#-features)** · **[Quick Start](#-quick-start)** · **[Demo Accounts](#-demo-accounts)** · **[Architecture](#-architecture)**

<sub>Built for <b>WhyCode4U Hackathon 2026</b> · Track 2, Problem 2: <i>Waste to Worth</i></sub>

</div>

---

> [!NOTE]
> TraceCycle runs on **synthetic demo data** and is a hackathon project. It is **not** an official government website.

## 📑 Table of Contents

- [Overview](#-overview)
- [Screenshots](#-screenshots)
- [The Problem](#-the-problem)
- [How It Works](#-how-it-works)
- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Quick Start](#-quick-start)
- [Demo Accounts](#-demo-accounts)
- [AI Photo Check Setup](#-ai-photo-check-setup)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Project Structure](#-project-structure)
- [Design Decisions](#-design-decisions)
- [Known Limitations](#-known-limitations)
- [Roadmap](#-roadmap)
- [Acknowledgements](#-acknowledgements)
- [License](#-license)

---

## 🌱 Overview

**TraceCycle** gives every bag of waste a **QR-based Digital Waste Passport** and follows it from the household doorstep to the recycler.

At every hand-off, **both sides weigh the bag**, and each event is recorded in a **SHA-256 hash chain**. This makes the system:

- **Count-once** — each kilo is counted exactly once, even after bags are merged into bundles.
- **Tamper-evident** — any later edit to a saved record breaks the chain and is detected.
- **Accountable** — weight gaps, duplicate scans and missing pickup codes raise automatic flags.

It connects five roles — **Household, Collector, Aggregator, Recycler and Panchayat Admin** — in a single bilingual (English / हिंदी) Progressive Web App that works offline and needs no build step.

---

## 📸 Screenshots

### Mobile

| Welcome | Welcome (Hindi) | Book a pickup |
|:---:|:---:|:---:|
| <img src="docs/screenshots/m1-welcome.png" alt="Welcome screen" width="240"> | <img src="docs/screenshots/m2-welcome-hindi.png" alt="Welcome screen in Hindi" width="240"> | <img src="docs/screenshots/m3-book-top.png" alt="Booking page" width="240"> |
| **AI check & bin guidance** | **Nearby collector trucks** | **Collector pickup request** |
| <img src="docs/screenshots/m4-ai-bin.png" alt="AI result with bin animation" width="240"> | <img src="docs/screenshots/m5-map-trucks.png" alt="Map showing nearby trucks" width="240"> | <img src="docs/screenshots/m6-collector-request.png" alt="Uber-style pickup request" width="240"> |

### Desktop

| Home | Digital Waste Passport | Analytics & Forecast |
|:---:|:---:|:---:|
| <img src="docs/screenshots/d1-home.png" alt="Desktop home" width="300"> | <img src="docs/screenshots/d2-passport.png" alt="Digital waste passport" width="300"> | <img src="docs/screenshots/d3-analytics.png" alt="Analytics dashboard" width="300"> |

---

## ❗ The Problem

Rural waste management faces three connected problems:

1. **Mixed waste at source** — waste is not segregated at home, which lowers its recycling value.
2. **Irregular pickups** — households don't know when or whether a collector will come.
3. **Unverifiable recycling numbers** — there is no reliable way to prove how much waste was actually recycled. Fake recycling certificates show how weak today's figures are.

The **Solid Waste Management Rules, 2026** require four-stream segregation (**wet, dry, sanitary and special care**). Panchayats need a simple, trustworthy way to run collection and report honest numbers.

---

## ⚙️ How It Works

```mermaid
flowchart LR
    H["🏠 Household<br/>books pickup"] -->|"AI / 4 questions<br/>→ type + bin"| D{"📡 Dispatch"}
    D -->|"nearest on-duty<br/>collector of ward"| C["🚚 Collector<br/>weighs + enters<br/>4-digit code"]
    C -->|"QR sticker<br/>printed"| A["🏭 Aggregator<br/>re-weighs + bundles"]
    A -->|"bundle of one<br/>material"| R["♻️ Recycler<br/>records recovered<br/>/ rejected"]
    R --> P["🏛️ Panchayat<br/>totals, flags,<br/>forecast, audit"]
    R -.->|"journey visible<br/>on passport"| H
```

| Step | Who | What happens |
|:---:|---|---|
| **1** | **Household** | Books a pickup. A photo (AI) or four quick questions identify the waste type, how clean it is, and **which bin** it belongs in. |
| **2** | **System** | Sends the request to the **nearest on-duty collector in that ward**. They have **90 seconds** to accept or decline; otherwise it moves to the next nearest. If nobody accepts, it goes to the ward's collector and the admin is notified. |
| **3** | **Collector** | Weighs the bag at the door and types the household's **4-digit pickup code**. A QR sticker is printed for the bag. |
| **4** | **Aggregator** | Scans and weighs the bag again. A gap **over 5%** raises a flag (**over 15%** is high risk). Bags of the same material are bundled and sent on. |
| **5** | **Recycler** | Records how much was recovered and rejected, with reasons. |
| **6** | **Household** | Sees the complete journey on the bag's passport, with a *"Your waste has been recycled"* banner. |
| **7** | **Panchayat** | Sees count-once totals, flags, hotspots, demand forecast and the full audit log. |

---

## ✨ Features

### 🤖 AI & Smart Assistance

| Feature | Description | Where to find it |
|---|---|---|
| **AI waste classification** | Identifies waste type from a photo, including sanitary and special-care waste. | Household → Book pickup → *Take or choose a photo* |
| **Contamination detection** | Rates contamination, explains what was noticed and gives cleaning steps (with a *Listen* option). | Same result card |
| **Waste quality score** | Score 0–100 with grade A–D; compares *estimated at home* vs *measured at recycler*. | Booking result, household list, passport, Analytics |
| **Hindi voice assistant** | Spoken help and voice input for booking. | Green *Voice help* button on every page |
| **Demand prediction** | Holt linear-trend forecast per ward with a likely range. | Admin → Analytics, Hotspots |

### 🔗 Traceability & Integrity

| Feature | Description | Where to find it |
|---|---|---|
| **Digital Waste Passport** | Full journey, map, outcome and printable certificate for every bag or bundle. | Any bag → passport page |
| **QR code tracking** | QR on every passport and sticker; scan with the phone camera. | *Track a bag*, receive dialog |
| **Tamper-evident history** | SHA-256 hash chain per bag with a visible integrity seal. | Passport; Admin → Demo controls → *Tamper with a record* |
| **Batch merging & lineage** | Bundles keep parent/child links, so totals are counted once. | Aggregator → select bags → *Make bundle* |
| **Pickup handshake code** | 4-digit code from the household; wrong code is refused, missing code is flagged. | Household & collector pickup screens |
| **Anomaly detection** | Automatic flags for weight mismatch, duplicate scans, repeated mismatches and unusual rejections. | Admin → Flags, People |

### 🚚 Collection & Logistics

| Feature | Description | Where to find it |
|---|---|---|
| **Uber-style dispatch** | Nearest on-duty collector gets a *New pickup request* card with a 90-second timer. | Collector dashboard |
| **Route optimisation** | *Booking order* vs *Optimised* route, distance saved, priority stops, drop-off when full. | Collector → Today's route |
| **Nearby trucks** | All collectors shown as 🚚 with distance, arrival time and pickups left. | Book pickup → map |
| **Live pickup tracking** | Stop number, arrival estimate and distance to your collector. | My pickups → *Where is my collector?* |
| **Where is my waste?** | 4-step tracker, timeline and map (door → collector → aggregator → recycler). | My pickups |
| **Offline-first collector mode** | Actions are queued and synced later; duplicates ignored, failures kept with a reason. | Collector → *Try offline mode* |

### 📊 Analytics & Governance

| Feature | Description | Where to find it |
|---|---|---|
| **Hotspot detection** | Map shading by pending pickups with a suggestion for the busiest ward. | Admin → Hotspots |
| **Impact calculator** | CO₂e shown **only** for emission factors added with a source. | Admin → Analytics → Impact |
| **Recycler performance** | Recovery rate, turnaround time and main rejection reason. | Admin → Analytics |
| **Role-based dashboards** | Summary line at the top of each role's page. | Every role |
| **Audit log & CSV export** | Every action is logged and exportable. | Admin → Audit |

### 🎯 Engagement & Accessibility

| Feature | Description | Where to find it |
|---|---|---|
| **Green rewards** | Points, badges, ward leaderboard and *Green Champion*. | Household → Green Score |
| **Smart notifications** | Filters, unread state, live pop-ups; pickup alerts include the bag's QR, *Passport* and *WhatsApp* buttons. | Bell icon |
| **Bilingual interface** | Full English and हिंदी support. | Top bar |
| **Accessibility** | Font-size controls and light / dark theme. | Accessibility bar, Settings |
| **Phone + OTP login** | Household self-registration; staff are added by the admin. | Login page |
| **Location-aware demo** | *Show around my location* moves the demo village to where you are. | Book pickup, Home → Village map |

---

## 🏗️ Architecture

### Bag lifecycle and the hash chain

Every bag carries an ordered list of events. Each event stores the **SHA-256 hash of the previous event**, so changing any saved event breaks the chain from that point onward.

```mermaid
flowchart LR
    E1["picked_up<br/>hash₁"] --> E2["received<br/>prev = hash₁<br/>hash₂"]
    E2 --> E3["bundled<br/>prev = hash₂<br/>hash₃"]
    E3 --> E4["recycled<br/>prev = hash₃<br/>hash₄"]
```

### Count-once rule

When bags are merged into a bundle, the totals use only the **leaf bags** (the originals), so a kilo is never counted twice — once as a bag and again as part of a bundle.

### Application layers

```mermaid
flowchart TB
    UI["js/pages + js/ui<br/>Pages, maps, dialogs, camera, QR scanner"]
    APP["js/app<br/>Hash router & event wiring"]
    SVC["js/services<br/>Lifecycle rules · Dispatch · Tracking · Offline outbox<br/>Analytics · Forecast · Rewards · Quality · AI · Voice"]
    CORE["js/core<br/>State & localStorage · SHA-256 hash chain · Geo maths"]
    DATA["js/data<br/>Translations (EN/HI) · Synthetic seed data"]
    UI --> APP --> SVC --> CORE --> DATA
```

All scripts are plain classic `<script>` tags loaded in order from `index.html` — no bundler, no framework, no transpiler.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | HTML5, CSS3, vanilla JavaScript (no framework, no build step) |
| **Storage** | Browser `localStorage` (demo data survives reloads) |
| **Integrity** | Web Crypto API (SHA-256), with a pure-JS fallback for restricted `file://` setups |
| **Maps** | [Leaflet 1.9.4](https://leafletjs.com/) with OpenStreetMap (street) and Esri World Imagery (satellite); SVG village sketch when offline |
| **QR** | [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (create) · [jsQR](https://github.com/cozmo/jsQR) (scan) |
| **AI** | Google Gemini API (`gemini-2.5-flash` by default, configurable); Claude when run inside claude.ai |
| **Voice** | Web Speech API (`SpeechRecognition` + `speechSynthesis`) |
| **Offline / PWA** | Service worker (`sw.js`) + Web App Manifest; Trusted Web Activity ready |
| **Fonts** | Noto Sans & Noto Sans Devanagari |
| **Testing** | Node.js built-in test runner (`node --test`) with a custom browser-like harness |
| **CI** | GitHub Actions |

---

## 🚀 Quick Start

### Prerequisites

- Any modern browser (Chrome, Edge, Firefox, Safari)
- *(Optional)* [Node.js 20+](https://nodejs.org/) to run tests
- *(Optional)* Python 3 to serve locally and regenerate the service worker

### Run locally

No installation and no build — pick any one option:

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>

# 2. Start a local server
npm start            # same as: python3 -m http.server 8080
# then open http://localhost:8080
```

**Other options:**

- **VS Code** — open the folder, right-click `index.html` → *Open with Live Server*.
- **Double-click** `index.html` — works for most features, but the camera and app install require `http://` or `https://`.

> [!TIP]
> To reset the demo, clear the site's storage in your browser (DevTools → Application → Storage → *Clear site data*).

---

## 👥 Demo Accounts

1. Choose a role on the login page.
2. Enter a mobile number from the table below.
3. Press **Send OTP**. The SMS service is simulated, so the code appears in a box labelled *SMS (simulated)*.
4. Type the code to log in.

| Role | Mobile number | Name |
|---|---|---|
| 🏠 Household | `9000000001` | Sunita Devi (Ward 4) |
| 🚚 Collector | `9000000002` | Raju Kumar (Wards 1–4) |
| 🚚 Collector | `9000000006` | Mohan Lal (Wards 5–6) |
| 🏭 Aggregator | `9000000003` | Shyam Scrap Traders |
| ♻️ Recycler | `9000000004` | Green Polymers Recycling Unit |
| 🏛️ Panchayat Admin | `9000000005` | Panchayat Secretary |

New households can register themselves. Collectors, aggregators and recyclers are added by the admin via **People → Add staff**.

> [!TIP]
> **Suggested demo flow:** log in as the Household and book a pickup → switch to Collector `9000000002` and accept it → confirm pickup with the household's 4-digit code → receive it as the Aggregator → record the outcome as the Recycler → open the passport as the Household → review flags and analytics as the Admin.

---

## 🧠 AI Photo Check Setup

The AI photo check is **optional**. Without it, the app uses four quick questions instead.

1. Get a free API key from [Google AI Studio](https://aistudio.google.com/).
2. Open the app → **Settings → Gemini API key** and paste it.
3. *(Optional)* Change the model name; the default is `gemini-2.5-flash`.

> [!WARNING]
> The key is stored **only in your browser's localStorage**. **Never commit an API key to this repository.**

**Behaviour:**

- Inside claude.ai, the check uses Claude automatically.
- Without a key, the app clearly says the check is off and offers the questions. **It never makes up a result.**
- It recognises the six pickup types plus sanitary and special-care waste. Those two are shown with the red and black bins and are not booked for recycling.
- The AI result is a **suggestion**; the recycler's measured result is final.

---

## 🧪 Testing

```bash
npm test
```

The suite contains **13 tests** that load the real scripts exactly as a browser would (classic scripts in one global scope), with **no packages to install** and no browser required.

| Area | What is tested |
|---|---|
| **Dispatch** | Booking goes to the nearest on-duty collector of the ward; declined requests move on; fallback to the ward collector |
| **End-to-end flow** | Household → collector → aggregator → recycler, with each kilo counted once |
| **Integrity** | Editing a saved event breaks the hash chain at that event |
| **Anomalies** | Weight gap > 5% raises a flag, > 15% is high risk; duplicate scans are refused and flagged; missing pickup code is flagged |
| **Offline** | Queued actions sync exactly once, even if replayed |
| **Access control** | Roles cannot perform each other's actions; households cannot open collector pages |
| **Rendering** | The app starts without script errors; every page renders for every role in both English and Hindi |

GitHub Actions runs the suite on every push and pull request ([`.github/workflows/test.yml`](.github/workflows/test.yml)), and every deploy (GitHub Pages, Netlify, Vercel, Render) runs it again before publishing.

---

## 🌐 Deployment

TraceCycle is a static site, and the repository is **already configured** for four hosts. Pick one. On every host the **tests run first**, and a failing test stops the deploy.

HTTPS is required for the phone camera, microphone, location and app install. All four hosts give HTTPS for free.

| Host | Config file | Best for |
|---|---|---|
| **GitHub Pages** | [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) | Simplest: live on every push |
| **Netlify** *(recommended for Play Store)* | [`netlify.toml`](netlify.toml) | Own root domain, custom headers, Android app link |
| **Vercel** | [`vercel.json`](vercel.json) | Fast global CDN |
| **Render** | [`render.yaml`](render.yaml) | Blueprint-based setup |

### Option 1 · GitHub Pages (automatic)

1. Push this repository to GitHub (branch `main`).
2. Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Open the **Actions** tab. The `deploy` workflow runs the tests and publishes the site.
4. Your site will be live at `https://<your-username>.github.io/<your-repo>/`.

After this, **every push to `main` redeploys automatically**. You can also run it manually from *Actions → deploy → Run workflow*.

### Option 2 · Netlify

1. Log in to [Netlify](https://app.netlify.com/) → **Add new site → Import an existing project** → choose this GitHub repo.
2. Leave the settings as they are; `netlify.toml` already sets the publish folder, the test command, Node 20 and the headers.
3. Click **Deploy**. Optionally rename the site under *Site configuration → Change site name* (e.g. `tracecycle-jatin.netlify.app`).

### Option 3 · Vercel

1. Log in to [Vercel](https://vercel.com/) → **Add New → Project** → import this repo.
2. Framework preset: **Other**. Leave build settings empty and click **Deploy**.

### Option 4 · Render

1. Log in to [Render](https://render.com/) → **New → Blueprint** → select this repo.
2. Render reads `render.yaml` and creates the static site.

### What the deploy configuration does

| Setting | Why |
|---|---|
| `sw.js` served with `Cache-Control: no-cache` | Users get app updates quickly instead of an old cached version |
| Correct `Content-Type` for the manifest and `assetlinks.json` | Required for PWA install and the Android app link check |
| Security headers (`nosniff`, `SAMEORIGIN`, `Referrer-Policy`) | Basic protection against MIME sniffing and clickjacking |
| `Permissions-Policy` allowing camera, mic and location for this site only | The AI photo check, voice help and *Use my location* keep working |
| Branded `404.html` | Wrong links show a helpful page with a button back to the app |
| `robots.txt` and link-preview meta tags | Search engines can index the site; links shared on WhatsApp / LinkedIn show a proper title and description |

### ✅ Post-deploy checklist

Open these on your live URL and make sure each one loads:

- [ ] `/` — app opens and the login page appears
- [ ] `/manifest.webmanifest` — shows the JSON manifest
- [ ] `/privacy.html` — privacy policy with your contact email
- [ ] `/.well-known/assetlinks.json` — needed only for the Play Store
- [ ] On a phone: the camera opens on *Book pickup*, and the browser offers **Install app / Add to Home screen**
- [ ] Update the **Live Demo** link at the top of this README

### After changing any file

Bump the `?v=` version in `index.html` (e.g. `20261206a` → `20261206b`), then regenerate the service worker so installed copies pick up the new files:

```bash
npm run sw      # or: python3 tools/make-sw.py
npm test
```

### 📱 Android / Google Play

The app is a PWA and can be packaged as a **Trusted Web Activity** with [PWABuilder](https://www.pwabuilder.com/). See **[PLAY_STORE.md](PLAY_STORE.md)** for the full guide.

> [!IMPORTANT]
> For the Play Store, the site must be served from the **root of its own domain** (Netlify, Vercel or Render), because `/.well-known/assetlinks.json` must be at the domain root. A GitHub Pages *project* site (`username.github.io/repo`) will not pass this check. You will also need to replace the placeholders in `.well-known/assetlinks.json` with your package ID and signing-key fingerprints.

> [!CAUTION]
> PWABuilder gives you a **signing key**. Never commit it. The `.gitignore` already excludes `*.keystore`, `*.jks`, `*.aab`, `*.apk` and `signing-key-info.txt`.

---

## 📁 Project Structure

```
TraceCycle-Web/
├── index.html                 # Entry point; loads CSS and scripts in order
├── 404.html                   # Branded "page not found" page
├── privacy.html               # Privacy policy (needed for Play Store)
├── manifest.webmanifest       # PWA manifest
├── sw.js                      # Service worker (generated by tools/make-sw.py)
├── robots.txt                 # Search-engine rules
├── package.json               # npm scripts: test, start, sw
├── netlify.toml               # Netlify deploy config and headers
├── vercel.json                # Vercel headers
├── render.yaml                # Render Blueprint
├── PLAY_STORE.md              # Guide to publishing on Google Play
│
├── .well-known/
│   └── assetlinks.json        # Android app ↔ website link (TWA)
│
├── assets/
│   ├── css/                   # base tokens, layout, components, pages
│   └── img/                   # logo, favicon, app icons
│
├── js/
│   ├── app/                   # router.js, main.js (event wiring)
│   ├── core/                  # state.js, hash.js (SHA-256 chain), geo.js
│   ├── data/                  # translations.js (EN/HI), seed.js (synthetic data)
│   ├── services/              # lifecycle, dispatch, tracking, offline, analytics,
│   │                          # forecast, rewards, quality, impact, ai, voice, assistant
│   ├── ui/                    # layout, components, map, aerial, bins, camera,
│   │                          # scanner, dialogs
│   └── pages/                 # one file per page (home, book, collector, passport, …)
│
├── tests/
│   ├── harness.mjs            # Browser-like harness for Node
│   ├── flow.test.mjs          # Dispatch and end-to-end flow
│   ├── integrity.test.mjs     # Hash chain, flags, offline, roles
│   └── pages.test.mjs         # All pages × all roles × both languages
│
├── tools/
│   └── make-sw.py             # Builds sw.js from index.html
│
├── docs/
│   ├── screenshots/           # Images used in this README
│   └── play-store/            # Store listing text, icon, feature graphic
│
└── .github/workflows/
    ├── test.yml               # CI: runs npm test on every push / PR
    └── deploy.yml             # Tests, then deploys to GitHub Pages on push to main
```

---

## 🧩 Design Decisions

| Decision | Reason |
|---|---|
| **No build step** | Runs from a double-click, Live Server or any static host. Easy for judges, panchayat staff and new contributors to run. |
| **Hash chain instead of a blockchain** | Gives tamper evidence for each bag's history without the cost and complexity of a distributed ledger. |
| **Two-sided weighing** | The hash chain only detects *later* edits; weighing by both sender and receiver catches a wrong weight entered the first time. |
| **Pickup handshake code** | Prevents collectors from recording pickups that never happened. |
| **Honest AI** | The app never invents a classification when AI is unavailable; it falls back to simple questions. |
| **CO₂e only with a sourced factor** | Avoids presenting unsupported environmental impact numbers. |
| **Offline outbox with idempotent replay** | Rural connectivity is unreliable; replaying a queued action twice must not double-count. |

---

## ⚠️ Known Limitations

- **Single-browser data** — data is synthetic and stored in one browser's `localStorage`. Two phones do not share data in this version.
- **Simulated OTP / SMS** — no real SMS gateway is connected.
- **Collector location** — based on their last pickup or drop-off today, not live GPS.
- **Straight-line distances** — route distances are not road distances.
- **Bundle share estimates** — a single bag's share of a bundle's outcome is an estimate.
- **Hash chain scope** — detects later edits, not a wrong weight typed the first time (two-sided weighing and flags cover that).
- **Forecast on synthetic data** — Holt's trend smoothing is shown on demo data, not real history.
- **Maps offline** — without internet (and inside claude.ai), maps show an SVG sketch of the synthetic village instead of live tiles.
- **Not official** — built for a hackathon; not a government website.

---

## 🗺️ Roadmap

Possible next steps that address the limitations above:

- [ ] Shared backend and database so all devices see the same data
- [ ] Real SMS OTP gateway
- [ ] Live GPS tracking for collector vehicles
- [ ] Road-network routing instead of straight-line distances
- [ ] Pilot with a real gram panchayat and real collection data
- [ ] Additional regional languages

---

## 🙏 Acknowledgements

- [Leaflet](https://leafletjs.com/) and [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) for maps
- [Esri](https://www.esri.com/) World Imagery for satellite tiles
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) and [jsQR](https://github.com/cozmo/jsQR) for QR generation and scanning
- [Google Fonts — Noto Sans](https://fonts.google.com/noto) for English and Devanagari typography
- [Google Gemini](https://ai.google.dev/) for the AI photo check
- **WhyCode4U Hackathon 2026** organisers

---

## 👨‍💻 Author

**Jatin Prakash** — *Solo Developer*

TraceCycle was designed and built end to end by me: concept and problem research, UI/UX design, frontend development, the traceability and hash-chain logic, dispatch and route optimisation, AI and voice integration, analytics and forecasting, offline/PWA support, testing and deployment.

📧 [jatinprakash814@gmail.com](mailto:jatinprakash814@gmail.com)

---

## 📄 License

*No license has been chosen yet.* Add a `LICENSE` file (for example, [MIT](https://choosealicense.com/licenses/mit/)) to let others use and build on this project.

---

<div align="center">

**TraceCycle** — *हर किलो का हिसाब*

Made with 💚 by **Jatin Prakash** for cleaner villages

</div>
