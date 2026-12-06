# Publishing TraceCycle on Google Play

TraceCycle is a PWA (installable web app). Google Play accepts PWAs packaged as a **Trusted Web Activity (TWA)**: a small Android app that opens your website full screen, without a browser bar. No code changes are needed; this folder already has the manifest, icons, offline service worker, privacy page and the asset-links file.

> Rules and fees change. Check the current requirements in Play Console before you start.

## What you need

| Item | Where it is / how to get it |
|---|---|
| Website on **https** at the **root of its own domain** | Netlify (recommended), e.g. `https://tracecycle-yourname.netlify.app`. A GitHub Pages *project* site (`username.github.io/tracecycle`) will **not** work for the app link check, because `/.well-known/` must be at the domain root. |
| Google Play developer account | <https://play.google.com/console> — one-time registration fee and identity verification. |
| **12 testers for 14 days** | New personal developer accounts must run a closed test with at least 12 opted-in testers for 14 continuous days before applying for production. Line up classmates early, and invite more than 12. |
| Privacy policy URL | `https://<your-site>/privacy.html` (included, with your contact email). |
| App icon 512×512 | `assets/img/icon-512.png` |
| Feature graphic 1024×500 | `docs/play-store/feature-graphic-1024x500.png` |
| Phone screenshots | `docs/screenshots/m*.png` (780×1688) |
| Store text | `docs/play-store/store-listing.md` |

## Steps

### 1. Deploy the site
Drag this folder onto <https://app.netlify.com/drop> (or connect a GitHub repo). Then open these and check they load:
- `https://<your-site>/manifest.webmanifest`
- `https://<your-site>/privacy.html`
- `https://<your-site>/.well-known/assetlinks.json`

### 2. Make the Android package with PWABuilder
1. Go to <https://www.pwabuilder.com>, paste your site URL, press **Start**.
2. **Package for stores → Android → Generate package**. Options:
   - Package ID: `com.yourname.tracecycle` (lowercase, never changes later)
   - App name `TraceCycle`, version `1`
   - Signing key: **Create new**
3. Download the zip. It contains:
   - an **`.aab`** file → upload this to Play
   - an **`.apk`** file → install on your own phone to test (also handy to give judges)
   - **signing key + passwords** → **keep these safe and private**. You need the same key for every update; if you lose it you cannot update the app.
   - an **`assetlinks.json`**

### 3. Link the app to the website
Copy the contents of PWABuilder's `assetlinks.json` into `.well-known/assetlinks.json` in this folder and deploy again.
Install the `.apk` on your phone. If the app opens **without a browser address bar**, the link works. If you see an address bar, the fingerprint or package ID in `assetlinks.json` is wrong.

### 4. Create the app in Play Console
- **Create app** → name, default language English (India), App, Free.
- **App content**: privacy policy URL, ads = **No**, content rating questionnaire, target audience (13+ or 18+), data safety (see below). If asked, declare it is **not** a government app.
- **Store listing**: text from `docs/play-store/store-listing.md`, icon, feature graphic, at least 2 phone screenshots.

### 5. Closed test (14 days)
**Testing → Closed testing → Create track** → upload the `.aab` → add testers (email list or a Google Group of 12+ people) → share the opt-in link. Testers must opt in and stay opted in for 14 days.

### 6. Add Google's signing key to assetlinks.json
Play re-signs your app. After the first upload, open **Setup → App integrity → App signing**, copy the **SHA-256 certificate fingerprint**, and add it as the second fingerprint in `.well-known/assetlinks.json` (the file has a place for it). Deploy again. Without this, the copy installed from Play shows an address bar.

### 7. Apply for production
After 14 days, Play Console shows **Apply for production**. Answer the questions about your testing honestly and specifically (what testers found, what you changed). Then submit for review.

## Data safety answers (guide; answer for your actual setup)
- Bookings, phone number, settings: stored **only on the device**, not sent to a server in this version.
- Photos: sent to **Google Gemini only if the user adds their own API key**, to identify the waste type; not stored. Declare this honestly (photos, shared for app functionality, optional).
- Location, microphone: used on the device only, when the user presses the button.
- No ads, no analytics.

## Updating the app later
Change the website and deploy: the installed app shows the new version (run `npm run sw` first so offline files update). You only need a new `.aab` (with a higher version number and the **same signing key**) when you change the app name, icon, package settings or Android-side options.

## Before going public
This build uses synthetic data and stores everything in one phone. For real users across phones, connect it to a server (the React + FastAPI version), and use real SMS for OTPs.
