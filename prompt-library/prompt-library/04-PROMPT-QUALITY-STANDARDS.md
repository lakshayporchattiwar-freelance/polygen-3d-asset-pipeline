# Prompt Quality Standards

1. **Clarity:** one objective per prompt; numbered, verifiable instructions; explicit outputs.
2. **Technical accuracy:** capabilities, versions and licenses come from official sources with dates; TripoSR is never described as text-native; unknowns are labeled Unknown.
3. **Task boundaries:** only Lakshay's responsibilities; no React, dashboard or Three.js/R3F implementation; integration is handled from the backend side only.
4. **Repository inspection:** every prompt starts with branch, git status, documentation and source inspection, and prefers existing code over new code.
5. **Testing and verification:** state which tests or commands to run; require real output; unverified items marked Not verified; never weaken tests.
6. **Security constraints:** no secrets in prompts or output; service-role keys stay server-side; RLS and server-side authorization; no destructive SQL without approval; security tests only in authorized environments.
7. **Git safety:** no force-push, branch deletion, overwriting others' work, automatic commits, pushes or merges.
8. **Completion reporting:** the nine-item report (investigated, created, modified, implemented, tests run, actual results, limitations, outstanding, next step).
9. **Maintenance:** update the master context first after any decision change; re-verify model and license facts at each use; keep IDs stable; remove or merge prompts that overlap; re-run the link check after edits.
