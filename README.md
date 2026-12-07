# Ujwal Sree portfolio

A single Next.js App Router application with TypeScript, Tailwind CSS, self-hosted fonts, and a Node.js SMTP contact route. Two featured projects lead into a searchable collection of 14 projects verified from the supplied resume, public repositories, and this workspace. Every card has a matching, locally stored project illustration, clearly labeled as an illustration. Clicking its image, title, or Project details control opens that project in an accessible modal dialog. Project content is static and requires no GitHub API credentials or visitor-time GitHub requests.

## Run locally on Windows

Use Node.js 22 LTS and PowerShell in the project directory.

```powershell
npm.cmd ci
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm.cmd run dev
```

`npm run dev` starts the development server, waits for its initial compilation, and automatically opens the portfolio in a separate Chrome window with audible autoplay enabled. Edits update live; no separate build or browser-opening command is needed. It chooses an available local port and prints the URL. Close the portfolio window or press Ctrl+C to stop its server and worker processes. Google Chrome is required for this Windows workflow.

For a server without automatically opening Chrome, use `npm.cmd run dev:server`, then open [the local portfolio](http://localhost:3000). You can use the portfolio without email credentials. In that configuration the form preserves the draft and offers direct email when submitted.

Development launcher validation: Node syntax check and ESLint passed. An end-to-end Chrome check confirmed that the `dev` command starts Next.js development mode without a production build, opens the portfolio with unmuted playback and no Play intro/Unmute step, and stops the server and its worker when the Chrome window closes.

### Production preview with automatic sound

On Windows, double-click **Launch Portfolio.cmd**, or run:

```powershell
npm.cmd run start:audio
```

This starts the production preview on an available local-only port, waits for the page, and opens a dedicated Chrome app window with `--autoplay-policy=no-user-gesture-required`. Chrome uses a new separate profile stored in Windows' temporary directory; your normal Chrome profile and settings remain unchanged. Close that app window or press Ctrl+C in the launcher terminal to stop its preview server. Other browser windows and servers are left alone. The intro's play-once behavior, playback controls, and reduced-motion preference still apply.

The launcher creates a production build if none exists. After changing the site, stop any development server and run `npm.cmd run build` before launching again. Node.js, installed project dependencies, and Google Chrome are required. This is a local preview convenience; a normal browser tab or the deployed website still follows that visitor's autoplay policy. [Chrome's documented autoplay testing flag](https://developer.chrome.com/blog/autoplay/#developer-switches)

Launcher validation: Node syntax check, ESLint, and production build passed. An end-to-end Chrome check exercised the first-build path, a new temporary profile, server readiness, automatic unmuted video playback with no Play intro/Unmute step, and shutdown of the owned server after Chrome closed.

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd start
```

Stop the development server before running the production build. On Windows inside OneDrive, Next.js uses `.next-local`, a junction to a dedicated per-project cache under `%TEMP%/ujwal-portfolio-next-cache/`. Generated manifests and caches stay outside OneDrive, avoiding its reparse-point/readlink errors during cleanup and repeated starts. A sibling dependency junction lets generated server code resolve the existing project's packages. Source files and the old `.next` directory are left in place. The setup is automatic for dev, build, start, and the audio launcher. Git, lint, and the Vercel upload exclude the local cache; Vercel and workspaces outside OneDrive use normal `.next` output.

OneDrive fix validation: two consecutive development launches using the same external cache passed, including unmuted playback and server/worker shutdown. The regenerated interception manifest has normal file attributes. TypeScript, ESLint, the production build, and the production audio launcher passed. The Vercel configuration branch was checked to retain `.next` output. No manual cache deletion is required before `npm run dev`.

## Configure email

1. Enable 2-Step Verification for the sending Google account. In Google Account settings, open App Passwords and generate one for the portfolio. Store the generated value privately in `SMTP_PASS` in `.env.local` and in Vercel project settings. Your regular Google password stays unused. [Google App Password instructions](https://support.google.com/mail/answer/185833)
2. For Gmail, use `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, and `SMTP_SECURE=true`. The example already sets the sending account, authorized From address, and fixed recipient to `chiruvellaujwalsree@gmail.com`. A visitor’s validated email becomes Reply-To.
3. Google may hide App Passwords for managed accounts, security-key-only 2-Step Verification, or Advanced Protection. If the option is unavailable, enter another SMTP provider's host, port, username, SMTP credential, and authorized sender in the same variables. Keep `CONTACT_TO` set to Ujwal’s notification address. For port 587, set `SMTP_SECURE=false` to require a STARTTLS upgrade. Port 465 uses implicit TLS. Certificate verification stays enabled. [Nodemailer SMTP settings](https://nodemailer.com/smtp)
4. Restart the local server after changing its environment. The form awaits the SMTP result, reports success only for acceptance of the configured recipient, and retains the draft on failure. To check inbox delivery after configuration, send a single inquiry through the form, check the destination inbox and spam folder, and verify the Reply-To address.

| Variable | Purpose |
| --- | --- |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE` | Mail server and TLS mode |
| `SMTP_USER`, `SMTP_PASS` | Server-only SMTP credentials |
| `CONTACT_FROM` | Single sender mailbox authorized by the provider |
| `CONTACT_TO` | Single fixed recipient mailbox |
| `NEXT_PUBLIC_SITE_URL` | Optional public production origin for sharing, canonical, robots, and sitemap URLs |

### Submission limits

The client and server validate the same fields. The route also checks a honeypot, limits streamed bodies to 16 KiB, and sets SMTP connection and socket timeouts. It allows five valid submission attempts per client per ten minutes on one warm instance, blocks concurrent identical inquiries, and suppresses accepted duplicates for a minute. The local server shares one client bucket. Vercel supplies the forwarded client address used for the rate-limit key. [Vercel request headers](https://vercel.com/docs/headers/request-headers)

Rate limits and duplicate detection are best effort. Cold starts discard the in-memory state and concurrent Vercel instances keep separate counters. The application keeps no message database. An SMTP timeout can leave the final delivery outcome unknown. Provider acceptance and receipt in the destination inbox are separate checks.

## Deploy on Vercel

From the project directory, link a project in your personal Hobby account. Choose the Next.js preset and the current directory as the root. The CLI upload allowlist keeps root-level originals, local credentials, editor files, and test fixtures out of the upload.

```powershell
npx.cmd vercel login
npx.cmd vercel link
```

In the Vercel project, open **Settings → Environment Variables**. Add the seven SMTP/contact variables from `.env.example` to **Production**. Put the App Password in the sensitive `SMTP_PASS` field. Configure Preview separately only if you want preview submissions to send mail. [Vercel environment settings](https://vercel.com/docs/environment-variables/managing-environment-variables)

```powershell
npx.cmd vercel deploy --prod
```

Open the production URL printed by Vercel. Metadata uses the Vercel production domain when its system variables are exposed. To select a specific public origin, set `NEXT_PUBLIC_SITE_URL` to the actual HTTPS URL. After changing environment variables, run the production deployment command again, or select **Redeploy** in the dashboard. Visit `/sitemap.xml`, download the resume, and submit one test inquiry on that deployment. [Vercel deployment command](https://vercel.com/docs/cli/deploy)

The contact function runs in Node.js with a 60-second execution budget. Vercel permits outbound SMTP on the configured submission ports and blocks port 25. Sending is awaited before the function returns. [Vercel SMTP guidance](https://vercel.com/kb/guide/serverless-functions-and-smtp)

## Update the portfolio

| File or directory | What to change |
| --- | --- |
| `src/data/portfolio.ts` | Profile links, projects, technologies, education, and simulations. Add a demo URL only after verification. |
| `src/app/globals.css` | Palette, typography, spacing, project cards, and responsive layouts. |
| `src/components/HeroSection.tsx` | Hero copy, controls, and playback behavior. |
| `public/media/hero-intro.mp4`, `public/media/hero-poster.jpg` | Video with its audio track and the fallback frame. Keep filenames or update the typed configuration. |
| `public/media/projects/` | Project illustrations. Update the corresponding image path and alt text in the portfolio data when replacing one. |
| `public/Ujwal_Sree_Resume.pdf` | Replace the public download with the updated PDF. The resume route serves this single file for inline viewing and downloading. |
| `src/lib/contact.ts`, `src/lib/contact-handler.ts`, `src/lib/email.ts` | Input validation, abuse controls, notification formatting, and SMTP transport. |
| `src/app/api/contact/route.ts` | Node runtime and function duration. |
| `src/lib/site-url.ts` | Shared deployment-origin selection. |
| `tests/` | UI, media, resume, validation, and mocked transport regression checks. |

The original resume and video remain in the workspace. The public versions are byte-identical to them at handoff. The introduction attempts playback with its original audio once per page load. If audible autoplay is blocked, it keeps sound enabled and waits for one click anywhere on the page or Play intro. There is no automatic muted fallback or separate unmute step. Playback after completion requires Replay. Reduced-motion visitors can start playback manually.

### Add another project

Add one `ProjectItem` to `PROJECTS` in `src/data/portfolio.ts`. Use a unique, stable `id`, title, actual category, purpose, description, technologies, implemented features, and evidence labels/URLs. Search, cards, detail views, and counts all use this one collection. Set `featured: true` only for the small featured selection. If introducing a category, extend `ProjectCategory` and `PROJECT_CATEGORIES` in the same file.

Optional fields are `githubUrl`, a verified `liveUrl`, supported `status`, `notes`, known `contribution`, and `image`. Omit unknown facts instead of filling them with assumptions. For a real screenshot, place it in `public/media/projects/` and set `image: { src: "/media/projects/example.webp", alt: "Describe the visible interface", caption: "Application screenshot" }`. Without an image, the card receives a consistent decorative category cover. Label illustrations as illustrations. Keep all media local. Merge alternate names for the same project and check links before publishing. Run the tests, lint, typecheck, and build after editing.

## Project discovery audit — 5 December 2026

Reviewed the local resume, existing portfolio, workspace file list, and the public [GitHub repository listing](https://github.com/ujwal2946?tab=repositories). Page 1 contained 14 repositories; [page 2](https://github.com/ujwal2946?tab=repositories&page=2) contained none. The unauthenticated GitHub API was rate-limited, so discovery used GitHub's public HTML and raw source files. Each relevant repository's README and the implementation files below were reviewed. No fork labels or archive banners were found on those repository pages. This verifies the discoverable collection, not every project ever made or individual authorship of every line.

The five resume projects are retained and merged with their repository references. The eight other public project repositories and this local portfolio are added. No additional independent project folders were found in this workspace. Public repository pages responded successfully during discovery. External applications were inspected as source, not installed or executed.

| Project | Evidence inspected | Treatment |
| --- | --- | --- |
| Forge Agent | Resume; [repository README](https://github.com/ujwal2946/Forgeagent-multi-model-coding-agent); `backend/app.py`, `frontend/package.json`, `requirements.txt` | Retained; featured. FastAPI, React, SQLite, Docker, Ollama. |
| Real-Time Industrial Defect Detection | Resume; [repository README](https://github.com/ujwal2946/REAL-TIME-INDUSTRIAL-DEFECT-DETECTION-APPLICATION); `run.py`, `app/main.py`, `app/detector.py`, requirements | Retained; featured. YOLOv8, OpenCV, FastAPI, optional ONNX. |
| Laptop Price Prediction | Resume; [repository README](https://github.com/ujwal2946/Laptop-price-prediction-web); `app.py`, requirements | Retained; describes saved-model loading and heuristic fallback; no performance claim. |
| Unified Scholar — Student Management System | Resume; [Ultimate_Scholar README](https://github.com/ujwal2946/Ultimate_Scholar); `app.py`, `utils/db.py`, requirements | Retained as one project, merging the name variants. Current database code uses PyMySQL. README has merge markers and additional grade-table setup notes; labeled local development. |
| Student Social Media Addiction Predictor | Resume; [repository README](https://github.com/ujwal2946/Student-social-media-addiction-predictor); `app.py`, `Social_Media_Addiction_Analysis.ipynb` | Retained. Current notebook uses regression. Conflicting resume/repository metrics are omitted. |
| Olist E-Commerce Analytics | [Repository README](https://github.com/ujwal2946/olist-data-analytics-project); `app.py`, `src/analytics.py`, `src/data_loader.py`, requirements | Added. Streamlit, Pandas, Plotly, RFM segmentation and CSV exports. |
| COVID-19 Data Analysis | [Repository README](https://github.com/ujwal2946/covid-19_data_analysis); `covid19.py`, requirements | Added. Historical CSV exploration, not a live case feed. |
| Tesla Stock Financial Analysis | [Repository README](https://github.com/ujwal2946/financial_dataanalysis); `finance.py`, requirements | Added. Historical price/volume/return analysis. |
| Smart PG Finder | [Repository README](https://github.com/ujwal2946/Smart_pg_Finder); `smart_pg_finder/pgs/views.py`, `pgs/models.py`, `requests_app/views.py`, `reviews/views.py`, requirements | Added. Django/MySQL listings, search, wishlists, requests, and reviews. |
| Resume to Portfolio | [Repository README](https://github.com/ujwal2946/Resume-to-Protfolio); `server.ts`, `src/App.tsx`, `package.json` | Added. React/Express/Gemini document parsing and content editing; this separate app needs a Gemini key. |
| Pokémon Data Analysis | [Repository README](https://github.com/ujwal2946/Pokemon_analysis); code cells in `pokemon.ipynb` | Added as a learning notebook. Tutorial/team provenance remains unconfirmed. |
| Student Mark Prediction | [Repository README](https://github.com/ujwal2946/student-mark-prediction); `app.py`, requirements | Added. Streamlit inputs, history, comparison, saved model with heuristic fallback. |
| Number Guessing Game | [Repository README](https://github.com/ujwal2946/numberguessingame); `app.py`, `index.html`, `layout.html` | Added as a prototype. Root-level templates/styles need Flask directory setup. Tutorial/team provenance remains unconfirmed. |
| Personal Portfolio | Local `src/app/page.tsx`, components, `src/lib/email.ts`, package manifest | Added as this workspace project; no guessed repository or deployment URL. |

### Exclusions and remaining clarification

- Excluded [`ujwal2946/ujwal2946`](https://github.com/ujwal2946/ujwal2946): a profile README, not a separate application.
- No other repository was excluded for age, visual quality, or incomplete setup. No additional duplicate projects were found; Unified Scholar and Ultimate Scholar are one entry.
- No public live demo was verified. The AI Studio workspace link in Resume to Portfolio is not treated as a verified public demo. Localhost/setup links are omitted.
- No real project screenshots were supplied locally or embedded in the reviewed project READMEs. All 14 projects now have labeled illustrations. Nine new images were generated with the built-in image_gen tool to match the five existing images. These are conceptual artwork, not application screenshots.
- Asked whether Pokémon Data Analysis and Number Guessing Game are independent, tutorial-based, or team work. Until clarified, entries describe observed code without claiming sole authorship or assigning individual contributions.
- Asked for titles and descriptions of private or unpublished projects still missing. GitHub cannot establish that none exist. No answer was available at implementation time.
- Education and virtual job simulations remain in their existing sections. Their task descriptions alone were not promoted to separate project case studies.

### Validation of this collection update

- `npm.cmd test`: 39 tests passed across UI, hero playback/audio, resume, and mocked contact/SMTP behavior.
- `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build`: passed. The home page remains statically generated and contact/resume routes retain their Node server behavior.
- All 38 unique README/implementation evidence URLs resolved successfully through GitHub's raw-file service. All 13 project repository pages were reachable during discovery.
- Local production browser checks passed at 320, 375, 390, 768, 1024, and 1440 pixels: correct columns, matching card/cover dimensions, loaded illustrations, and no horizontal overflow. Desktop and mobile captures were visually inspected.
- Browser checks exercised all category buttons, result counts, mixed-case/multiple-term search, category/search intersection, empty/reset behavior, featured navigation after filtering, all 14 project detail views by keyboard, repository hrefs, and the resume download route. No browser page errors occurred.
- SMTP regression checks use a mocked transport; no real notification was sent during this project update. Deployment remains a local handoff with the Vercel steps above.

### Project image and dialog update

All project images live in `public/media/projects/` as 1000 ? 563 WebP files. The nine new images use the built-in image_gen tool; exact prompts and output filenames are recorded in `project-image-prompts.json`. The five pre-existing assets are preserved.

Images, titles, Project details buttons, and featured cards open the matching native modal dialog. It contains the illustration, description, technology stack, purpose, implemented features, supported notes, evidence, and repository link. The background stays inert while open. Escape, the close button, or a backdrop click dismisses the dialog and restores focus. Search and category selections remain unchanged.

Validation after this update: all 60 tests pass; TypeScript, lint, and the production build pass. Chrome verified all 14 unique images and each project's image/title/details controls, Escape, close/backdrop dismissal, Tab/Shift+Tab containment, focus restoration, and filter preservation. Gallery and dialogs fit at 320, 390, 768, and 1440 pixels with no horizontal overflow or page errors. Desktop and mobile screenshots were visually inspected.

### Startup loading and automatic video playback

`src/components/PortfolioLoading.tsx` provides a CSS 3D cube with a decorative skeleton layout. `StartupLoader.tsx` shows the same UI in the initial HTML until the first animation frame after hydration, without an artificial minimum delay or waiting for the whole video. Reduced-motion visitors receive a static cube and indicator. The startup overlay cannot intercept clicks, is hidden when JavaScript is disabled, and has an eight-second CSS fail-safe if hydration fails.

An in-page loader can render only after the server sends HTML/CSS. A first development compilation before the response still uses the browser loading indicator; the custom loader does not represent build progress. On fast production loads it may only appear briefly.

The hero requests media with `preload="auto"`, tries audible playback once, and keeps audio enabled when the browser requires a real click before playback. There is no muted autoplay fallback. Browser restrictions cannot be bypassed. The normal controls and play-once/final-frame behavior remain. See [MDN autoplay guidance](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay).

Validation: 64 automated tests, TypeScript, lint, and the production build pass. Chrome checks confirmed pre-hydration loading visuals at 1440px and 390px, automatic audible playback when permitted and first-click audible playback when restricted, without seeking, and pause/resume. Reduced motion keeps the cube static and video manual. With JavaScript disabled the startup overlay is hidden and the server-rendered page remains visible. Desktop and mobile loading screenshots were visually inspected.
