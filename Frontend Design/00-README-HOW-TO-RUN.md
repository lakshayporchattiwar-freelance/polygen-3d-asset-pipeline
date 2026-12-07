---
# PolyGen Frontend - 7-Phase Prompt Set: How To Run It
---

### WHY PHASES
A single prompt for the whole redesign made Kilo Code attempt everything at
once and make many mistakes. These 7 prompts split the work so each session
does one thing, proves it works, reports honestly and stops. Every file is
SELF-CONTAINED (it repeats the rules, the API contract and the measured
reference layout), so you can paste one file into a fresh session.

### FILES (run in this order, one per session)
- `PHASE-1-FOUNDATION-AND-DESIGN-SYSTEM.md` - tokens, glass, base components, background, dev demo tools
- `PHASE-2-APPLICATION-SHELL.md` - top bar, sidebar, promo card, routes, page grid skeleton
- `PHASE-3-STUDIO-HERO-AND-PROMPT-PANEL.md` - hero, prompt panel, generation logic, stepper
- `PHASE-4-THREE-D-VIEWER-PANEL.md` - viewer panel on the existing ModelViewer
- `PHASE-5-INSPECTOR-DOWNLOAD-AND-ASSETS.md` - info card, download, recent assets, My Assets
  PHASE-6-LIQUID-GLASS-AND-MOTION-POLISH.md fidelity pass, glow, rings, motion, perf tiers
- `PHASE-7-RESPONSIVE-PERFORMANCE-AND-FINAL-QA.md` - breakpoints, speed, a11y, end-to-end, final report
- `FIX-PROMPT-VISUAL-MISMATCH.md` - use anytime the result differs from the image

### FOR EVERY PHASE
 1. Make sure the previous phase is committed (you commit; the AI never does).
    Example:  git add -A && git commit -m "feat(ui): phase N complete"
 2. Open a NEW Kilo Code session (do not continue an old long one).
 3. Attach the reference image PolyGen__Dreamy_3D_Creation_Studio_1.png.
 4. Paste the whole phase file as one message.
 5. Let it run, then read its report. Check the "Visual QA" table yourself:
    open the app at 1672x941 next to the image (use ?demo=completed).
 6. If the phase is good, commit and move on. If not, either use
    FIX-PROMPT-VISUAL-MISMATCH.md or roll back the phase:
        git restore .            (discard uncommitted changes)
        git clean -fd            (only if you are sure; removes new files)
    and re-run the same phase.
 7. Do not skip phases and do not merge two phases in one session.

### IMPORTANT NOTES
 - The reference image shows SAMPLE data (dragon, treasure chest, ...). The app
   must never ship it. A DEV-only demo mode (?demo=completed) is created in
   Phase 1 so you can compare the layout with the image; it is removed from
   production builds.
 - The look is matched exactly; the behaviour stays honest. Items without
   backend support (dark theme, Explore data, history endpoint, thumbnails)
   are shown visually but behave truthfully (disabled with a tooltip, honest
   placeholder pages, or a device-local list) and are listed in the reports.
 - All pixel numbers are estimates measured from the 1672x941 image. If a
   number looks wrong, the image wins.
 - Phase 1 includes a repo audit. If the audit shows the existing frontend
   differs a lot from these assumptions, read that audit before approving
   Phase 2.
 - The AI may only say "MATCHED / CLOSE / DIFFERENT". Treat any claim of
   "pixel-perfect" or "all tests pass" without shown output as unverified.
 - Physical-device testing (real phone/tablet) is not done by the AI; plan
   a quick manual check on a real phone after Phase 7.
