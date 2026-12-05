# SPEC: League start companion (draft for review)

A public, free, static site to keep open on a second screen during Path of Exile 2's **Conquerors of Wraeclast** challenge league. Fan project, not an official Grinding Gear Games product.

**Status:** Draft only. No repo, branch, issue, or PR has been created. Patrick reviews this first.

## Problem and audience

PoE2's 1.0 Full Release is Friday, **December 11, 2026 (PST)**, and the game becomes free-to-play on PC, Mac, Steam, Epic Games Store, PlayStation, and Xbox. The launch league asks players to raise an army, build a stronghold, reforge items, send commanders through the Atlas, then fight a league-wide war over castles. Official pages are high-level; patch notes and wiki pages will lag. A large wave of new free-to-play players will hit all of this at once. This site is for them and for returning players who want a calm, plain-English companion: how to pick a faction, what Reforging does, and a private castle checklist.

## Goals

- Ship a useful, fast companion before December 11, then update it daily in launch week.
- Use official sources only, and mark everything else **TBD** or (after launch) as a labeled player observation.
- Let Patrick practice the real loop: write an issue, review an agent's PR, merge, see the site update.

## Non-goals (MVP)

No accounts, servers, or live war map. No build planner, trade tool, or loot filter. No official API or OAuth. No reading, patching, or automating the game client or files. No scraping, and no redistributing official art or logos. Not a campaign or class guide.

## Official facts we can use now

Sources: [Full Release page](https://pathofexile2.com/fullrelease); [ExileCon 2026 announcements](https://www.pathofexile.com/forum/view-thread/4012710); [press release](https://www.pathofexile.com/forum/view-thread/4013917); [August 25 announcement](https://www.pathofexile.com/forum/view-thread/3999366).

- League name: Conquerors of Wraeclast. Join Varek and his mercenaries; new endgame story to prevent the awakening of the ancient Blood Lord (Sanguar bloodline). The press release also names Severa, an ancient vampire lord, and says players conquer three rival clans before her stronghold.
- Campaign: over 70 new points of interest. Official page: over 20 new missions (defend villages, assault forts, break gates). Press release: 23 campaign battles. Units have strengths and weaknesses; the player pushes the back line once battle starts.
- Stronghold: choose one of **three factions**, each with its own fortress style and unique troops; over 20 buildings and upgrades each (barracks, taverns, archery ranges, cultist housing). Official sources do **not** name the playable factions. Names, troop lists, and switching rules are **TBD**.
- Reforging: castle treasuries hold gold, useful items, and a new material that replaces an unwanted modifier with a random fractured modifier, locked through later crafts. Press release also mentions blood-infused materials and new effects. Material name, costs, and eligible items are **TBD**.
- Commanders: real-time Atlas delegation. Assign troops and Waystones; they clear maps and return rewards. Up to three as the stronghold grows. They can explore the Atlas, complete Towers, or hunt rewards with Tablets. Timing, costs, and limits are **TBD**.
- Faction war, after the endgame storyline: team up with everyone in your faction. Official page: **over 100** castles. Press release: **100** castles on the Atlas. Benefits: more item rarity; special maps (press release: Hunting Grounds); faction-held castles as Atlas launch points. Control-over-time and solo/SSF rules are **TBD**.
- Exact start time on December 11 is **TBD** (date given as PST only).

## MVP features

1. **Faction comparison.** Side-by-side official facts, with named placeholders until names are confirmed. After launch, add troop and fortress notes as labeled observations.
2. **Castle tracker.** Checklist of Atlas castles (100 placeholder rows, with a way to add more). Status, short notes, filters. Saved in `localStorage` only. No login.
3. **Reforging explainer.** What official sources say, a simple before/after, and a "when we know more" list.
4. **Commander and siege notes.** What commanders can be sent to do, plus campaign-battle and endgame-siege notes. TBD states are expected on day one.

Every page has a "last updated" stamp and the required disclaimer.

## Streamers and follows

A curated index at `/streamers`, plus a follow list at `/following` saved in `localStorage` only. Visitors can follow an index row or add their own streamer or character. Links leave the site. poe.ninja and Solved Exile are not scraped and their APIs are not called.

A poe.ninja character page is `https://poe.ninja/poe2/profile/{account}/{league}/character/{character}`. Solved Exile has public pages at `https://app.solvedexile.com/u/{name}` and build shares at `https://app.solvedexile.com/u/{name}/{build}`.

Later ideas: a shareable follow list in the URL, live or online status through the Twitch API (that needs a backend), and filling poe.ninja character links once the 1.0 league is live and a public character URL has been checked.

## Post-launch backlog

Glossary and a "what changed this patch" log. Links to trusted tools (Path of Building 2, trade overlays, filters), not copies. Richer castle data recorded by hand. Export/import of the local tracker. Optional "first week" path. Still no live war map and no game-client tooling.

## Content model

Agents and Patrick edit data files, not hardcoded UI strings.

| Path | Purpose |
| --- | --- |
| `content/factions.json` | Three factions: name, fortress, troops, buildings, sources, `status` (`official`, `observed`, `tbd`) |
| `content/castles.json` | Id, display name, region, notes, sources, status |
| `content/reforging.md` | Explainer plus known/TBD list |
| `content/commanders.md` | Commander rules and mission types |
| `content/sieges.md` | Campaign missions and endgame sieges |
| `content/changelog.md` | Dated site and patch notes |
| `content/sources.md` | Official citations |
| `content/streamers.json` | Curated channels: name, YouTube, Twitch, optional poe.ninja and Solved Exile links, notes, playstyle, last verified date, status. Empty links are TBD. `character` can hold an account, name, and league later. |

Observed facts need a date and must look different from official text.

## Tech approach

Reuse the **frontend and CI patterns** from [braggpd/mab-favorite-things](https://github.com/braggpd/mab-favorite-things), not the backend.

**Copy:** React 18 + TypeScript + Vite 6 + Tailwind 3 + React Router; `tsc && vite build` on every deploy; Actions that build and publish on push to `main`, plus `workflow_dispatch`; agent instructions in the spirit of `CLAUDE.md` and `.cursor/rules/project.mdc`; a page registry and honest TBD states, like that app's `ComingSoon` pattern.

**Do not copy:** the Go API, Docker/ECR, App Runner or ECS, or `.claude/settings.local.json` (machine-local permissions). That repo has no tests, linters, README, issue/PR templates, or branch protection. This project should add a short README, an issue template, keep `tsc` as a merge gate, and add a small unit test for the tracker.

**Hosting:** public **GitHub Pages** from Actions is the recommendation (Patrick already uses this for the re:Invent guide). It does not depend on the S3/CloudFront pipeline in mab-favorite-things, which `CLAUDE.md` still describes as not yet set up. A custom domain can wait. If Patrick would rather practice that AWS web pipeline, the same Vite `dist/` can sync to S3 the way `.github/workflows/web.yml` already does.

## Site name options

Avoid names that look official or use GGG logos. The league title may appear in a subtitle, not as the product name.

1. **Siege Notes** — recommended. Clear purpose, no official-looking trademark.
2. **The War Table** — second-screen, war-room feel.
3. **Castle Ledger** — puts the tracker first.

Working repo name until Patrick picks: `siege-notes`.

## Constraints

- Visible on every page, wording from [GGG's developer docs](https://www.pathofexile.com/developer/docs): `This product isn't affiliated with or endorsed by Grinding Gear Games in any way.`
- Do not present the site as official; do not use GGG or Path of Exile logos in a way that imitates official platforms.
- Web only. Never touch the game client or game files. No overlays, macros, or file/memory reads.
- No scraping. Content is typed from official pages or from Patrick's own play notes.
- No official API OAuth. GGG is not processing new API applications, and this product does not need account data.
- Stay free; no ads in MVP. GGG does not allow using its IP to generate commercial revenue.

## Workflow

Patrick writes GitHub issues. A Cursor cloud agent opens a PR against `main`. Patrick reviews and merges. Actions builds and deploys automatically on merge. Patrick is the product owner and the source of in-game observations.

## Timeline (America/Los_Angeles)

| When | What |
| --- | --- |
| Sat–Sun, Dec 5–6, 2026 | Patrick reviews this spec and picks a name and host. After approval: create the public repo, scaffold the site, fill pages with official placeholder content. |
| Mon–Thu, Dec 7–10 | Polish for a second screen and a phone, finish disclaimer and sources, soft-launch a public URL. |
| Fri, Dec 11 (time TBD) | Play with the site open. Replace placeholders as facts are confirmed. Ship at least one content update that day. |
| Sat–Fri, Dec 12–18 | Daily updates: factions, Reforging, commanders, and the castle list. |
| After week one | Backlog only if the MVP is stable. |

## Success measures

- Public URL live before December 11, with the disclaimer and all four MVP features.
- A new visitor can compare factions, read the Reforging explainer, and use the tracker with no account.
- Patrick merges at least one agent PR before launch, and at least one content update on December 11.
- Launch-week copy stays sourced; TBD and observed facts stay labeled.
- No ToS issue: web only, no client interaction, no official-looking branding.

## Open questions for Patrick

1. Which name: Siege Notes, The War Table, or Castle Ledger?
2. Host on GitHub Pages (recommended) or the mab-favorite-things S3/CloudFront pattern?
3. Public repo under `braggpd`, and any repo-name preference?
4. Custom domain now, later, or not at all?
5. After launch, may the site show labeled player observations, or official sources only?
6. Any analytics, or none?
7. Include a simple Solo/SSF mode on the tracker, even while participation rules are TBD?
