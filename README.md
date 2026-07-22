# King-Maker

TECH QUIZ 2026 — a self-contained, single-page quiz app for Dept. of Cyber Security.

## What's in here
- **index.html** — the whole app: welcome screen, 30-question timed quiz, thank-you page, and a password-protected admin dashboard (rankings, participants, Excel/PDF export).
- **AppsScript_Code.gs** — backend script for a Google Sheet that stores every submission, so the admin dashboard works across devices when this is hosted anywhere (e.g. GitHub Pages).

## Setup
1. **Backend (do this first):**
   - Create a new Google Sheet, go to **Extensions → Apps Script**, paste in `AppsScript_Code.gs`.
   - **Deploy → New deployment → Web app** → Execute as **Me** → Who has access **Anyone**.
   - Copy the deployed **/exec** URL.
   - In `index.html`, set `SHEET_WEBAPP_URL` (near the top of the `<script>` block) to that URL.
2. **Admin password:** change `ADMIN_PASSWORD` in `index.html` (defaults to `techquiz2026`), and keep `RESET_SECRET` in `AppsScript_Code.gs` matching it.
3. **Host it:** push this repo to GitHub and enable **GitHub Pages** (Settings → Pages → Deploy from branch `main`, root). Your quiz will be live at `https://<username>.github.io/King-Maker/`.

## Notes
- Quiz time limit, question bank, and styling can all be edited directly in `index.html`.
- Without the Sheet configured, the app still works, but results only persist for that single browser session.
