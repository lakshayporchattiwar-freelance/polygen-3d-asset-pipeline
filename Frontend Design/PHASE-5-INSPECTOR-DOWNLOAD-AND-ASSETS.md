---
# PolyGen Frontend - Phase 5 of 7: Inspector Download And Assets
---
**Attach** the reference image `PolyGen__Dreamy_3D_Creation_Studio_1.png` to this session.

Run from the frontend repo root, on the branch we agreed (check `git branch --show-current`).

Paste everything below into Kilo Code (or Claude Code) as ONE message.

**ROLE:** You are a senior React/Vite frontend engineer, design-systems engineer and careful reviewer. You execute exactly one phase, verify it, report honestly and stop.

**THIS PHASE'S GOAL:** Build the model info card, real download, the Recent Assets panel and the My Assets page, with honest data sources.

## PART A - How This Session Works (Read First, Obey strictly)
The previous attempt tried to build the whole frontend in ONE pass and
produced many mistakes. To prevent that, the redesign is split into 7
phases. You are executing exactly ONE phase (named at the top of this file).

### SESSION DISCIPLINE
1. Do ONLY this phase. Do not start, preview, stub or "prepare" later phases.
   Do not touch areas listed under "OUT OF SCOPE".
2. Work in small steps. After each step run the build (and lint/tests if the
   project has them). If anything breaks, fix it BEFORE continuing. Never
   leave the app in a non-compiling state.
3. Read before you write. Before editing a file, open it. Before creating a
   file, check that an equivalent does not already exist. List the files you
   plan to create/modify, then proceed.
4. Prefer small, targeted edits. Do not rewrite a file wholesale unless this
   phase says so. Do not rename or move files without need.
5. Do not install a dependency unless this phase allows it or you justify it
   in one sentence (and report it). Never upgrade existing dependencies.
6. Never commit, push, merge, switch branches, delete branches, or run
   destructive git commands. The human commits between phases.
7. Never print or store secrets. No service-role key in frontend code.
8. If the repository contradicts this prompt, the repository's real backend
   behaviour wins; note the difference in your report. Ask me a question ONLY
   if you are truly blocked, and ask one question at a time.
9. When finished, run the phase's VERIFICATION GATE, write the report in the
   required format, then STOP and wait for my approval. Do not continue to
   the next phase.

### TRUTHFULNESS
- Never claim something works, matches the image, is fast, or is accessible
  unless you actually checked it. Mark each claim: TESTED / IMPLEMENTED BUT
  NOT TESTED / NOT IMPLEMENTED / BLOCKED.
- Never say "pixel-perfect". Use the match levels defined in Part E.

## PART B - Project Context
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) turns a
text prompt into a textured, optimized, downloadable GLB 3D asset. A FastAPI
backend runs the AI pipeline on a local GPU; this React frontend submits the
prompt, tracks the job, previews the real model in an interactive viewer, and
lets the user download it.

FRONTEND STACK (fixed): React, Vite, JavaScript (no TypeScript migration),
Three.js, React Three Fiber, @react-three/drei, Axios. Do not change
framework. Reuse existing code, routing, state management and ModelViewer;
improve them instead of rewriting.

API CONTRACT (the project's intended design - VERIFY against the real backend
code/OpenAPI before relying on it; the real backend wins):
- POST /api/v1/generations  body { prompt (10-500 chars), quality: "draft" |
  "standard" | "high" }  ->  202 { job_id, status:"queued", message }
- GET /api/v1/generations/{job_id} -> { job_id, status, progress (0-100),
  stage_message, prompt, quality, created_at, started_at, completed_at,
  result|null, error|null }
  result = { asset_id, file_format:"glb", file_size_bytes, polygon_count,
  vertex_count, has_texture, viewer_url, viewer_url_expires_at, download_url }
  error = { code, message }
- GET /api/v1/generations/{job_id}/download -> redirect to a short-lived
  signed URL (or JSON) - verify.
- Job states: queued, processing, optimizing, completed, failed.
- Error envelope: { error: { code, message, details, request_id } }.
  Status codes: 401, 404 (also for jobs you do not own), 409 asset not ready,
  413, 422, 429 (Retry-After), 500, 503.
- Auth (if enabled): Authorization: Bearer <jwt>. viewer_url is a signed URL
  that expires (about 15 min): on load failure re-fetch job status for a
  fresh URL and retry once.
- Polling: immediately, then every 2 s; after 30 s every 5 s; stop on
  terminal state; slow/pause when the tab is hidden; give up after about 15
  min with a clear message.
- There is NO thumbnail field and NO list/history endpoint in the baseline
  contract. Do not invent them.
- API base URL: import.meta.env.VITE_API_BASE_URL.

## PART C - No-Fake-Data Rules And The "Demo Mode" Exception
- Production code must use real backend data only: no hard-coded assets, no
  invented progress percentages, no simulated generation, no fake downloads.
- The reference image contains SAMPLE content (a dragon, "Treasure Chest",
  "Fantasy Tree", "Knight Helmet", "Modern Chair", dates, "2.4 MB",
  "48,752", etc.). Never ship these as real data.
- To let us compare the UI with the image, a DEV-ONLY demo mode exists (it is
  created in Phase 1): module src/dev/demoFixtures.js, enabled only when
  import.meta.env.DEV is true AND the URL contains ?demo (for example
  ?demo=completed, ?demo=processing, ?demo=queued, ?demo=failed, ?demo=empty).
  Demo mode never calls the API, shows a small "DEMO DATA" badge, and must be
  tree-shaken out of the production build (verify by searching dist/).
- Every visible element in the reference image is built to LOOK identical.
  Its BEHAVIOUR must be real, or honestly limited (see Part D).

## PART D - Element-By-Element Behaviour (Look Identical, Behave Honestly)
Logo pill ........ shows the existing PolyGen logo (a new logo asset may be
                   dropped into src/assets/brand/ later; keep it replaceable).
                   Links to the Studio route.
Top nav pill ..... Studio / My Assets / Explore: real routes, active state.
Left sidebar ..... Studio / Assets / Explore / Profile: same routes as the top
                   nav (one shared nav configuration, no duplicated logic).
Theme button ..... (sun icon) Dark theme is NOT designed. Render it identically
                   but aria-disabled with the tooltip "Dark theme coming soon".
Avatar pill ...... If authentication exists: real user avatar/name. If not:
                   a neutral guest avatar, rendered as a static element (not a
                   button) so there is no dead control.
Promo card ....... "Learn More" opens a small accessible dialog (native
                   <dialog>) containing a short, factual "How PolyGen works"
                   text. No marketing claims you cannot support.
Hero art ......... Decorative only (aria-hidden). Never presented as a
                   generated asset.
Tabs ............. Text Prompt (default), Example Prompts (a grid of example
                   prompts that fill the textarea), Advanced Settings (only
                   settings the backend really supports; if there are none,
                   show an honest "No additional settings yet" note plus a
                   read-only description of the quality tiers).
Textarea sparkle . "Insert a random example prompt" (client-side only).
Example chips .... Click fills the textarea. NEVER auto-generates. The "+"
                   chip reveals more examples.
Quality select ... Maps to the real quality enum. Label the backend-recommended
                   tier "(Recommended)". Do not imply mesh/texture resolution
                   unless the backend exposes it.
Clear ............ Clears the prompt (and nothing else).
Generate 3D ...... Real POST. Disabled while invalid or while a job is active.
Viewer buttons ... Fit/frame, Grid toggle, Reset camera, Fullscreen: all real.
Status stepper ... Queued -> Processing -> Completed from the real status.
                   "optimizing" is shown as part of Processing. Failed is
                   shown clearly. Progress shown only when the backend gives it.
Info card ........ Real/computed values only. Dimensions are computed from the
                   loaded geometry; show a unit ("m") only if the backend
                   confirms normalized metre scale; otherwise omit the unit.
Download ......... Real download of the actual GLB.
Recent Assets .... Real data only (see Phase 5 for the device-local list when
                   no history endpoint exists). "View All" goes to My Assets.
Floating sparkle button (bottom-right) .. Real action: focuses the prompt box
                   (scrolls to it if needed). Label: "New generation".
Explore / Profile pages .. Real routes with honest placeholder content if
                   there is no data/auth ("Explore is coming soon").

## PART E - The Reference Image: What "Exactly The Same" Means And How To Check
Attached image: PolyGen__Dreamy_3D_Creation_Studio_1.png
Reference canvas = 1672 x 941 px. ALL numbers below were estimated from that
image. When in doubt, open the image and measure; the image wins over my
numbers. They are targets for a 1672-px-wide desktop viewport. Other widths
are handled in Phase 7.

EXACTLY THE SAME means: same layout, regions, proportions, spacing, colours,
gradients, radii, typography hierarchy, icons style, glass look, ornament
placement and element states at 1672x941. It does NOT mean copying sample
data, and it does NOT override the behaviour rules in Part D.

ALLOWED DEVIATIONS (report each one): real data instead of sample data;
a unit omitted from dimensions; the gizmo showing true Three.js axes (Y up);
responsive reflow below 1280 px; anything impossible with the real backend.

### VISUAL QA PROTOCOL (run at the end of every phase that changes visuals)
1. Start the dev server. Open the app at EXACTLY 1672 x 941, device pixel
   ratio 1 (browser devtools custom size), with ?demo=completed when the
   phase needs sample data.
2. Take a screenshot (use your browser/screenshot tool or Playwright if it is
   already installed; otherwise ask me to supply a screenshot and, meanwhile,
   print getBoundingClientRect() numbers for the key elements).
3. Compare with the reference region by region. For each region write the
   difference in px or colour, e.g. "Prompt panel: x 173->176, w 557->552".
4. Fix the differences. Repeat up to 3 rounds.
5. Give each region a match level: MATCHED (within about 4 px, colour/tone
   visibly the same), CLOSE (within about 10 px or slightly different tone),
   DIFFERENT (needs work). List every region that is not MATCHED and why.

### REFERENCE MEASUREMENTS (estimates, 1672 x 941)

### PAGE BACKGROUND
- Soft lavender gradient, lightest at top-left (about #F4F1FF) to periwinkle
  (about #D8D3F8) toward the bottom/edges. Faint frosted pine-tree and
  mountain silhouettes (pale white-lavender) at the far left and far right.
  Translucent cyan-lavender swoosh rings: one around left-middle (about
  x 130, y 520) and one at the right edge (about x 1620, y 600). A few small
  floating crystals/spheres: (449,38) (1112,40) (1365,48) (928,120) (1412,26)
  (1515,218) (40,580) (127,862) and a larger cube near (1622,668).

### PANEL STYLE ("primary glass")
- Radius about 28 px. Fill: white at about 45-60% over the lavender. 1 px
  border: white about 70% alpha with a faint violet tint. Soft violet shadow
  (about 0 20px 50px rgba(118,84,232,0.14)). Subtle inner top highlight.

### TOP BAR (y 14-66)
- Logo pill x 48-265, height about 52, fully rounded. Cube icon about 42 px
  centred at x 97. Wordmark "PolyGen" about 26 px bold, #202033.
- Centre nav pill x 604-1045 (w about 441), y 18-62. Items: Studio (ACTIVE =
  violet filled pill x 628-753, h about 42, white text, sparkle icon, 17 px
  semibold), My Assets (folder icon, 17 px medium, #202033), Explore
  (compass icon).
- Right: theme button circle about 46 px at x about 1523; avatar pill x
  1567-1652, h about 52: circular photo about 42 px + chevron-down.

### LEFT SIDEBAR (x 18-108, w about 90, y 98-540)
- Vertical glass pill, radius about 40. Four items about 74x76: Studio
  (ACTIVE = violet gradient tile, white house icon + "Studio" label 13 px),
  Assets (cube icon), Explore (compass), Profile (user). Outline icons about
  26 px, labels 13 px medium. Item centres about y 195, 290, 372, 454.
### PROMO CARD (x 15-140, w about 125, y 605-812)
- Glass card radius about 24, violet-blue tint; 3D violet crystal image on
  top (about 70 px); text "Create Limitless 3D with PolyGen" about 15 px
  semibold white; small translucent pill button "Learn More ->" at the bottom.

### HERO
- Badge pill x 192-406, y 96-128: sparkle icon, "AI-Powered 3D Generation"
  14 px medium, small green dot (#20B486) at the right end.
- H1 line 1 "Turn Your Imagination": x 190, baseline about y 180, about 54 px,
  weight 800, line-height about 1, letter-spacing about -0.02em, #202033.
- H1 line 2 "Into 3D": about 74 px, weight 800, violet gradient text (about
  #6A45E0 to #8F6DF0), tucked tightly under line 1 (line 2 spans y about
  185-245).
- Subtitle x 193, y 258-276, about 17 px, #626277: "Transform simple text
  prompts into stunning 3D assets with the power of AI."
- Hero art (top-right, x 900-1580, y 0-300): a floating lavender island with
  pine trees and mountains, a large glowing blue-violet crystal cube (about
  170 px) on top, two translucent elliptical rings around it, small crystals.
  Decorative; the nav pill overlaps it.

### WORKSPACE ROW (y 300-660). Three primary-glass panels, gaps about 10 px
  prompt panel x 173-730 (w 557)  |  viewer x 740-1363 (w 623)  |
  info card x 1373-1621 (w 248). Panel height about 357. As a grid:
  columns about 38.5fr / 43fr / 17fr, gap 10.

### PROMPT PANEL (padding about 22)
- Tabs row y 316-352 (h 36): "Text Prompt" ACTIVE (violet gradient pill,
  sparkle icon, white 14 px semibold, x 195-319); "Example Prompts" (glass
  pill, document icon, x 329-480); "Advanced Settings" (gear icon, x 490-648).
- Textarea x 195-712 (w 517), y 365-476 (h about 111), radius 18, white about
  70%, 1 px #E8E7F0-ish border, padding 16, placeholder "Describe the 3D model
  you want to create..." 16 px #7A7A90. Violet sparkle icon (18 px) at the
  bottom-right inside (about x 692, y 457).
- Chips row y 492-524 (h 32): "Medieval sword", "Fantasy tree", "Robot
  character", "Modern chair" (each followed by a small emoji icon in the
  image) then a 32 px circular "+" chip. Glass chips, fully rounded, 14 px
  medium, padding 0 14, gap 8.
- Quality row y 543-578 (h about 36): 36 px circular diamond icon (x 195-231),
  label "Quality" 15 px semibold, select field x 292-712 (h 38, radius 14,
  white about 65%) showing "High Quality (Recommended)" 14 px and a chevron.
- Buttons row y 598-646 (h 48): "Clear" x 195-349 (w 154), glass, radius 18,
  refresh icon + 16 px medium text. "Generate 3D" x 418-712 (w 294), radius
  24, gradient violet (#7654E8) to blue (about #4F86EE), white 18 px
  semibold text + sparkle icon, with a glowing halo: soft 6-8 px glow plus
  two thin translucent violet/cyan rings offset around the left/bottom.

### VIEWER PANEL
- Inner area: periwinkle gradient (about #E8E8FC to #D4D4F4) with soft vignette.
- "3D Viewer" label pill x 759-869, y 320-348: cube icon + 14 px semibold.
- Control capsule top-right (x about 1168-1348, y 316-352): four circular
  glass buttons about 38 px, centres x 1188, 1234, 1280, 1326, y 334:
  [frame/fit corners] [grid] [refresh/reset] [expand/fullscreen].
- Model centred (about x 1050, y 460), about 250 px tall. Under it a glowing
  circular platform: ellipse about 520 px wide, centre y about 590, concentric
  lavender/cyan rings with a soft glow.
- Axes gizmo bottom-left (about x 790, y 600), about 28 px arms: Z blue, Y
  green, X red, with letters.

### INFO CARD (x 1373-1621, padding 22)
- Title "Dragon" 22 px bold #202033 (y about 334). Status chip x 1394-1514, y
  353-383: green check + "Completed", 14 px semibold #20B486 on about
  rgba(32,180,134,0.14), fully rounded. Divider 1 px at y about 400.
- Four rows at y about 424, 469, 514, 560: left icon tile 34 px (radius 10,
  soft lavender fill, violet outline icon), label 13 px #626277, value 16 px
  bold #202033. Rows: Format / GLB; File Size / 2.4 MB; Dimensions /
  1.8 x 1.6 x 1.7 m; Triangles / 48,752.
- Download button x 1394-1595 (w 201), y 603-642 (h about 40), radius 20, same
  gradient as Generate, download icon + "Download" 16 px semibold white.

### STATUS STEPPER (x 800-1250, y 668-712)
- Glass pill, h about 44, centred under the workspace. Steps joined by thin
  lines (about 40 px): Queued (clock in a ring, muted text), Processing
  (violet filled circle with spinner/sparkle icon, violet semibold text -
  ACTIVE in the image), Completed (green filled circle with check).

### RECENT ASSETS PANEL (x 173-1571, w 1398, y 705-903, h about 198)
- Header: clock icon (32 px) at x 197; "Recent Assets" 22 px bold at x 236,
  y 730; "Your latest 3D creations" 13 px #626277 at y 750; "View All ->"
  violet 15 px semibold right-aligned (x about 1550, y 739).
- Four cards, y 770-893 (h about 123), x 195-495, 513-835, 852-1173,
  1194-1516, gap about 18. Each card: secondary glass, radius 20, thumbnail
  on the left (about 120x120, radius 16, soft lavender backdrop), right
  column with name 15 px semibold, meta "Apr 24, 2025 - GLB" 13 px #626277
  (use a bullet character between date and format), and two 38 px circular
  glass icon buttons (eye = preview, download).

### FLOATING ACTION BUTTON (bottom-right, x about 1595-1650, y 848-903)
- 56 px rounded square (radius about 18), violet gradient, white sparkle
  icon, soft glow.

### COLOUR TOKENS (project palette; the image's extra tints are derived from them)
  background #F7F8FC | surface #FFFFFF | primary violet #7654E8 |
  lavender #A78BFA | cyan #36BFD1 | text #202033 | secondary text #626277 |
  border #E8E7F0 | success #20B486 | error: a clear red | pending: amber.
  Never use bright cyan or pale lavender for small text on white. Keep AA
  contrast for all text (check text over glass against the worst-case
  background).

### TYPOGRAPHY (verify the project's existing font first)
- Headline look: bold geometric sans (Plus Jakarta Sans 700/800 is a close
  match). Body: Inter. Self-host with @fontsource if a font must be added
  (subset, font-display: swap). Do not load fonts from a third-party CDN.

ICONS: one outline icon family (lucide-react if already present). Icons
needed: Sparkles, Home, Box/Cube, Compass, User, Folder, Sun, ChevronDown,
FileText, Settings, Gem, RefreshCw, Download, Eye, Clock, Check, Maximize,
Scan/Frame, Grid3x3, Loader, Plus, ArrowRight, Layers.

## PART F - Report Format (Required At The End Of This Phase)
1. Phase name and status (COMPLETE / PARTIAL / BLOCKED).
2. What you inspected (files read) and what you found.
3. Files created. Files modified (one line each, with purpose).
4. Dependencies added/removed, with reasons (or "none").
5. Decisions you made and why (especially where the repo differed).
6. Visual QA table: region | target | actual | match level (if visuals).
7. Commands run and their ACTUAL output summary (build, lint, tests).
8. TESTED / IMPLEMENTED BUT NOT TESTED / NOT IMPLEMENTED / BLOCKED lists.
9. Deviations from the reference image and from this prompt.
10. Known issues and the exact checks I should perform manually.
11. Whether the repo is in a clean, compiling state to commit.
Then STOP and wait for my approval.

---
## PART G - Phase 5 Instructions
---

PREREQUISITE: Phases 1-4 complete and committed by me. The viewer exposes
onModelMetrics. If not, stop and tell me.

### IN SCOPE
S1.  INSPECTOR CARD exactly per Part E:
     - Title (real name: use the backend asset/job name if one exists,
       otherwise a short title derived from the prompt, max about 24 chars,
       truncated with an ellipsis, full text in a title attribute).
     - StatusChip variants: Completed (green), Processing (violet), Queued
       (amber/neutral), Failed (red) - always text + icon, never colour alone.
     - Rows with icon tiles: Format (result.file_format, upper case),
       File Size (result.file_size_bytes formatted: B/KB/MB with one
       decimal), Dimensions (from viewer metrics, "a x b x c", one decimal;
       append a unit ONLY if the backend confirms normalised metre scale),
       Triangles (viewer metrics, thousands separators via Intl.NumberFormat;
       if the backend's polygon_count is confirmed to be triangles it may be
       used before the model finishes loading).
     - Optional extra rows only if there is room without changing the card
       height: Generated (date) and Texture (yes/no from has_texture).
     - Empty state (no model yet): same card size, muted skeleton rows and the
       text "No model yet".
     - Failed state: red status chip + short error message + "Try again".
     - Values appear only when real; show an em dash while unknown.
S2.  DOWNLOAD BUTTON per Part E (gradient, icon, label). States: idle,
     preparing, success (check for about 2 s), error (message + retry),
     disabled when there is nothing to download. It downloads the REAL file
     using download_url (with the auth header if needed) or the signed URL,
     filename `${slug}-${jobIdFirst8}.glb`, with proper Blob handling and
     revoking of object URLs. Handle 401/404/409/5xx.
S3.  ASSET DATA SOURCE (decide after checking the real backend):
     a) If a history/list endpoint exists: use it (pagination, no mass loading
        of full models).
     b) If NOT (baseline contract): build useRecentAssets as a DEVICE-LOCAL
        list: after a job completes, store { jobId, title, prompt, createdAt,
        format, thumbnail } in localStorage (try/catch around all access,
        cap about 12, newest first). On display, re-validate entries through
        the status endpoint lazily (on open/preview, not all at once); remove
        entries whose job returns 404; refresh viewer_url when needed. Label
        the panel subtitle honestly if it is device-local (for example, keep
        the image's "Your latest 3D creations" but show "On this device" in a
        tooltip/aria-description) and report the limitation plus the proposed
        backend endpoint (GET /api/v1/generations?cursor=..., returning job
        summaries and an optional thumbnail_url).
S4.  THUMBNAILS: real ones only. After a model finishes loading in the viewer,
     capture a small snapshot (about 256 px, canvas.toBlob -> data URL, JPEG/
     WebP quality about 0.8) and store it with the entry. Before a thumbnail
     exists show a neutral icon placeholder. Never use stock images.
S5.  RECENT ASSETS PANEL exactly per Part E: clock icon, "Recent Assets",
     "Your latest 3D creations", "View All ->" (to /assets), four cards in a
     row (show as many as fit; on narrower widths horizontal scroll-snap or
     fewer cards). Card: thumbnail, name, "Mon DD, YYYY - FORMAT" using
     Intl.DateTimeFormat('en-US', { month:'short', day:'numeric',
     year:'numeric' }) and a bullet separator, circular Eye (preview) and
     Download buttons with aria-labels. States: loading skeleton, empty
     ("Your generated models will appear here."), error.
     Preview (eye) opens the asset in the Studio viewer (route state or
     ?job=ID), fetching a fresh viewer_url.
S6.  MY ASSETS PAGE (/assets) in the same shell: header, search box (debounced,
     client-side over title/prompt), sort (newest/oldest), responsive card grid
     reusing AssetCard, per-card Preview, Download and "Remove from this
     device" (clearly labelled; it does NOT delete server data), states:
     loading, empty, error, no results, asset unavailable (expired/404).
S7.  Tests: size/date/number formatters; useRecentAssets (add, cap, dedupe,
     remove, corrupted localStorage); download helper filename logic; inspector
     rendering for all statuses.
S8.  DEMO: ?demo=completed shows the sample Dragon data in the inspector and
     the four sample recent assets with generated placeholder thumbnails
     (DEMO badge visible). Production never shows them.

OUT OF SCOPE: glass/motion polish, FAB, responsive polish, performance
tuning beyond not loading full models for cards.

### VERIFICATION GATE
G1. Build/lint/tests: real output.
G2. Visual QA at 1672x941 (?demo=completed): info card (x 1373-1621),
    status chip, four rows (y about 424/469/514/560), Download button (x
    1394-1595, y 603-642), Recent Assets panel, header text positions,
    four card rectangles. Report match levels with measured numbers.
G3. Real-backend check if available: complete a generation, confirm inspector
    values equal the real response and the viewer metrics, download the file
    and verify it opens (for example reload it in the viewer), confirm the
    recent list updates and thumbnails are real snapshots. State what could
    not be tested.
G4. localStorage failure paths (disabled storage, quota, corrupt JSON) do not
    crash the app.
G5. Keyboard and screen-reader labels for Eye/Download buttons, search, sort.
Write the Part F report and STOP. Do not begin Phase 6.
