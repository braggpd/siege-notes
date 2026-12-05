# Starter GitHub issues (draft)

Do not file these until Patrick approves the spec and a repo exists. Each issue is written so a coding agent can pick it up. Every issue inherits the constraints in SPEC.md: required GGG disclaimer on every page, web only, no game client or game files, no scraping, no official API OAuth, official facts cited, everything else marked TBD.

Suggested labels after the repo exists: `enhancement`, plus later `content` and `launch-week` if Patrick wants them. The mab-favorite-things repo only has GitHub's default labels.

---

## 1. Scaffold the Vite site and deploy-on-merge pipeline

Set up a React 18 + TypeScript + Vite 6 + Tailwind 3 + React Router app, following the frontend stack in `braggpd/mab-favorite-things` (`web/package.json`, `web/vite.config.ts`, `web/tailwind.config.js`). Add `README.md`, `AGENTS.md` (or `CLAUDE.md`) with purpose, stack, content-file rules, and a "do not" list, plus `.cursor/rules/project.mdc`. Add a GitHub Actions workflow that runs `npm ci` and `tsc && vite build` on pull requests, and publishes the static `dist/` to GitHub Pages on push to `main` (also `workflow_dispatch`). Use the correct Vite `base` for project Pages unless a custom domain is chosen.

Acceptance: a pull request preview or a Pages URL loads a home page and a footer with the exact disclaimer: `This product isn't affiliated with or endorsed by Grinding Gear Games in any way.` CI fails if TypeScript does not compile. No Go API, Docker, or AWS secrets.

## 2. Add the content data model and official placeholder copy

Create the content files listed in SPEC.md (`content/factions.json`, `castles.json`, `reforging.md`, `commanders.md`, `sieges.md`, `changelog.md`, `sources.md`). Seed them only with facts cited from the official Full Release page, the ExileCon announcements thread, the press release, and the August 25 announcement. Use `status: official | observed | tbd`. Leave faction names, troop lists, material names, and exact castle names as TBD. Include the castle-count discrepancy (official page: over 100; press release: 100) and the mission-count discrepancy (over 20 missions vs 23 battles).

Acceptance: the app reads these files (imported JSON/markdown, no CMS). Changing a content file is enough to update the relevant page after a rebuild. No unofficial wiki or datamined text.

## 3. Build the faction comparison page

Add `/factions` (or a Home section) that compares the three factions side by side: official fortress and troop framing, building examples, and TBD rows for names and units. Copy the page-registry idea from `web/src/App.tsx` in mab-favorite-things, and use an obvious empty/TBD state rather than invented lore.

Acceptance: three columns render from `content/factions.json`. Placeholder names do not look official. Sources are visible. Layout works at phone width and at a typical second-screen width (~1280px).

## 4. Build the castle tracker with localStorage only

Add `/castles` with a checklist seeded from `content/castles.json` (100 placeholder rows, with a way to add more for "over 100"). Each row has a display name, a status (for example unseen / noted / sieging / captured / lost), and an optional short note. Persist to `localStorage` only. Include a reset control and a short privacy note that nothing is uploaded.

Acceptance: reload keeps progress in the same browser. A second browser profile starts empty. No network calls for saves. Add a small unit test for the storage helper (read, write, reset). Adding a castle in the JSON file shows up after rebuild.

## 5. Write the Reforging explainer

Add `/reforging` driven by `content/reforging.md`. Explain, in plain English, that a new material from castle treasuries replaces an unwanted modifier with a random fractured modifier that stays locked through later crafts, and that the press release also mentions blood-infused materials and new effects. Include one simple before/after example and a "still TBD" list (material name, cost, eligible items, when to use it).

Acceptance: official vs TBD is visually distinct. The page cites `content/sources.md`. No claimed drop rates or crafted-item advice that official sources do not support.

## 6. Add commander and siege notes pages

Add `/commanders` and `/sieges` from `content/commanders.md` and `content/sieges.md`. Commanders: up to three; assign troops and Waystones; real-time map clearing and rewards; Towers and Tablet hunts; TBD for timing, costs, and limits. Sieges: campaign POIs and missions (note the 20 vs 23 discrepancy), player role in battle, endgame story (Blood Lord / Sanguar; press release: Severa and three rival clans), and the post-storyline faction war.

Acceptance: both pages are readable on a phone and a second screen, with honest TBD sections ready for launch-week edits. No invented commander names or castle layouts.

## 7. Design Home, navigation, and the second-screen layout

Build a Home page that states what the site is, when the league starts (December 11, 2026, PST; exact time TBD), and links to the four MVP areas. Add a compact header/nav, a footer with the exact GGG disclaimer, a "last updated" stamp, and a sources link. Visual design should feel like a fan notebook or war table, not like pathofexile2.com. No official logos.

Acceptance: all primary pages are reachable in one click. Disclaimer is visible without scrolling on a laptop footer, and visible on a phone after short scroll at worst. Lighthouse or a manual pass shows no horizontal overflow at 360px and 1440px.

## 8. Add the sources page, changelog, and patch log shell

Add `/sources` that lists the official URLs and the discrepancies in SPEC.md. Add `/changelog` (from `content/changelog.md`) with dated site updates and a ready-made section for official patch notes after launch. Home and the footer should show the latest changelog date.

Acceptance: a content-only PR that appends a changelog entry updates the stamp after deploy. No third-party articles are cited as official.

## 9. Soft-launch checklist: metadata, 404, and legal pass

Before the public URL is shared: set title and description that do not sound official; add a 404 that returns to Home; confirm the disclaimer wording and placement; confirm there are no GGG logos or copied official assets; confirm `base` href and internal links work on GitHub Pages; add a simple markdown issue template that reminds agents about TBD labeling and the "do not touch the game client" rule.

Acceptance: Patrick can open the production URL signed out, click every nav item, and see the disclaimer. A made-up path shows the 404. README explains how to run locally (`npm run dev` in the web root) and how deploy works.

---

## Later: streamer follows

The index and the in-browser follow list are scaffolding. Still later:

- Share a follow list with a link, instead of only a JSON file.
- Show who is live. That needs the Twitch API and a backend. This static site does not call it.
- After December 11, add a checked poe.ninja character URL per person. The path is `https://poe.ninja/poe2/profile/{account}/{league}/character/{character}`. Do not guess it.
- Solved Exile profile pages are `https://app.solvedexile.com/u/{name}` and build shares are `https://app.solvedexile.com/u/{name}/{build}`. Add one only after the page is confirmed. Do not call a Solved Exile API or copy builds onto this site.
