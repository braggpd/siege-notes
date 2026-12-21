# Siege Notes context

This file is the source of truth for the state of the project. Read it before changing code, content, or infra. Product intent still lives in [SPEC.md](SPEC.md). Some hosting lines in that spec are older than this file: the live site is S3 and CloudFront, not GitHub Pages.

Last updated: 2026-12-20, pull request #8.

## What this is

Siege Notes is an unofficial, non-commercial fan site for Path of Exile 2 **1.0**, the **Conquerors of Wraeclast** league. The league starts **December 11, 2026 (PST)**. The exact clock time is still TBD.

The audience is a player who wants a calm second screen: how the three factions are framed, what Reforging is, what commanders and sieges are, a castle checklist, and a short list of Path of Exile creators. It is for new free-to-play players and for people coming back. It is not a build planner, a trade site, or an official Grinding Gear Games product.

Live site: https://siege-notes.rootandbranches.net

That URL returned HTTP 200 on 2026-12-05. The CloudFormation stack `siege-notes` is `UPDATE_COMPLETE`, and its **SiteUrl** output is that address.

## Stack and layout

The site is a static React app. There is no backend, no login, and no database.

- React 18, TypeScript, Vite 6, Tailwind 3, React Router 6, Vitest, in `web/`
- Node 20. `npm run build` is `tsc && vite build`.
- Game text is imported from `content/` at build time. There is no CMS.

| Path | What it is |
| --- | --- |
| `content/` | Factions, castles, reforging, commanders, sieges, sources, changelog, streamers |
| `web/src/pages/` | Routes: `/`, `/factions`, `/castles`, `/reforging`, `/commanders`, `/sieges`, `/streamers`, `/following`, `/economy`, `/sources`, `/changelog` |
| `web/src/castles/` | The in-browser castle checklist (`localStorage` key `siege-notes.castles.v1`) |
| `web/src/follow/` | The in-browser follow list (`localStorage` key `siege-notes.follows.v1`) and `#list=...` URL-fragment sharing |
| `web/src/economy/` | Economy Pulse snapshot parser/types reading `/data/economy/latest.json` only |
| `web/src/images.ts` | The hotlinked pictures (re-verified 2026-12-20) |
| `web/src/site.ts` | The two footer sentences. Do not reword them. |
| `infra/cloudformation.yml` | The AWS stack |
| `docs/DEPLOY.md` | Click-by-click AWS steps |
| `docs/IMAGES.md` | Picture rules |
| `docs/SPEC.md` | Product spec |
| `docs/ISSUES.md` | Original build plan, plus later ideas |
| `scripts/fetch_economy_snapshot.py` | Fetches compact PoE2 economy snapshot from poe.ninja's allowed economy endpoints |
| `.github/workflows/deploy.yml` | Test, build, and publish (preserves `data/economy/*` in S3) |
| `.github/workflows/economy-snapshot.yml` | Scheduled/manual poe.ninja economy snapshot publisher (gated by `ENABLE_ECONOMY_SYNC=true`) |
| `AGENTS.md`, `CLAUDE.md`, `.cursor/rules/project.mdc` | Rules for agents |

## Content model

Every game note has a badge:

- **Official.** A Grinding Gear Games page says it. Cite a source id from `content/sources.md`.
- **Observed.** A player saw it. Include a date (`observed=YYYY-MM-DD` or `observedOn`). The badge has to look different from official text.
- **TBD.** Not published. A placeholder. Never a guess written as a fact.

Where two official pages disagree, show both sentences. Do not average them. The castle counts ("over 100" and "100") and the mission counts ("over 20" missions and "23" battles) are the current examples.

Faction labels "Faction A", "Faction B", and "Faction C", and castle labels "Unnamed castle 1" through "Unnamed castle 100", are placeholders. They are not names from the game.

The first `## YYYY-MM-DD` heading in `content/changelog.md` is the on-site "last updated" stamp. Put new dates at the top. That stamp is separate from the **Last updated** line at the top of this file.

## Hosting

The stack runs in Patrick's **personal** AWS account, in **us-east-1**. Do not use a work account.

- CloudFormation stack name: `siege-notes`
- Private S3 bucket. CloudFront reads it with origin access control. The bucket is not public.
- Single-page app: CloudFront turns 403 and 404 into `/index.html` with status 200.
- Custom domain: `siege-notes.rootandbranches.net`
- DNS: the existing Route 53 hosted zone `rootandbranches.net` (the stack references the zone; it does not create it)
- Certificate: ACM in us-east-1, DNS validation, created by the stack when the zone id is set
- No `www` name on this site. The family hub is the only site that also answers `www`.

The shape of the domain (alias, viewer certificate, A and AAAA records) is borrowed from `braggpd/rootandbranches`, module `infra/modules/static-site`. That module is what serves `favethings.rootandbranches.net` for `braggpd/mab-favorite-things`. Do not copy the Go API, Docker, or container hosting from mab-favorite-things.

Console steps for a stack update are in [DEPLOY.md](DEPLOY.md).

## Deploy flow

GitHub Actions assumes an IAM role with OIDC. There are no long-lived AWS keys in the repo. The role name is `siege-notes-github-main-deploy`.

The trust rule is an exact match for this subject, and only for `main`:

`repo:braggpd@13009202/siege-notes@1484127612:ref:refs/heads/main`

Those two numbers are the GitHub owner id and the repository id. They stay the same if the account or the repo is renamed. The older name-only subject (`repo:braggpd/siege-notes:ref:refs/heads/main`) does not match, so deploys fail with `sts:AssumeRoleWithWebIdentity`. Do not widen the rule to a wildcard.

Three repository secrets, and no others:

- `AWS_ROLE_ARN`
- `S3_BUCKET`
- `CLOUDFRONT_DISTRIBUTION_ID`

`.github/workflows/deploy.yml` publishes only when `web/**` or `content/**` changes on `main` (or when someone runs the workflow by hand). Pull requests run the test and build only, and only for those paths. A change to `infra/` or `docs/` does **not** update AWS. Infra changes need a manual stack update in the personal account, then a deploy only if the site files changed.

## Legal and content rules

- The footer uses both sentences in `web/src/site.ts`, word for word. One is the Grinding Gear Games developer-docs disclaimer. The other says Siege Notes is an unofficial fan site and that Path of Exile and the images belong to Grinding Gear Games.
- Pictures are hotlinked from `web.poecdn.com` (also allowed: `pathofexile2.com` and `www.pathofexile.com`). Credit them "Image: Grinding Gear Games". Do not copy art into the repo or the bucket. Do not use Path of Exile or Grinding Gear Games logos. Details are in [IMAGES.md](IMAGES.md).
- Streamer, character, poe.ninja, and Solved Exile links leave the site. Do not scrape those sites, and do not re-host their pages or builds.
- poe.ninja **economy** endpoints may be used later, with attribution, from a scheduled job that stores our own snapshot. See [issue #1](https://github.com/braggpd/siege-notes/issues/1). Builds, profiles, character, and Path of Building endpoints are closed. Do not call them.
- Solved Exile stays link-out only. Profile shape: `https://app.solvedexile.com/u/{name}`. Build share: `https://app.solvedexile.com/u/{name}/{build}`. Add a URL only after the page is confirmed.
- A poe.ninja character page, once a real one is confirmed, looks like `https://poe.ninja/poe2/profile/{account}/{league}/character/{character}`. Do not guess it.
- Do not read, patch, automate, or overlay the game client or game files.
- Do not invent names, numbers, drop rates, or crafting advice.
- Do not add a backend, login, API key, analytics, or official API OAuth, except the later economy snapshot described in issue #1 (that job would write a JSON file; it is not built).
- Render visitor text as text. Do not use `dangerouslySetInnerHTML`.

## Decision log

- **2026-12-05, PR #2.** Scaffolded the React site, the content files, the pages, the footer disclaimer, Vitest, the GitHub Actions workflow, and the CloudFormation stack (private S3, CloudFront, GitHub OIDC, deploy role).
- **2026-12-05, PR #3.** Fixed the OIDC trust. The first role expected the name-only subject, and GitHub was sending the immutable subject, so `AssumeRoleWithWebIdentity` failed. The role now matches `repo:braggpd@13009202/siege-notes@1484127612:ref:refs/heads/main`. The role name was left as `siege-notes-github-main-deploy` so the existing `AWS_ROLE_ARN` secret stayed valid.
- **2026-12-05, PR #4.** Hotlinked four official Conquerors images from `web.poecdn.com`, with credit, a gradient fallback, and the second footer sentence. The catalog is `web/src/images.ts`.
- **2026-12-05, PR #5.** Added `/streamers` and `/following`. The index is `content/streamers.json`. Follows stay in this browser only. poe.ninja and Solved Exile links on the seed list are empty.
- **2026-12-05, PR #6.** Added an optional custom domain to the stack. Patrick updated the stack. The site is served at https://siege-notes.rootandbranches.net.
- **2026-12-05, PR #7.** Wrote this file, pointed agents at it, and added a pull-request check so later changes keep it current.
- **2026-12-20, PR #8.** Built the `localStorage`-only personal Castle Tracker on `/castles` (`web/src/castles/`), added URL-fragment (`#list=...`) shareable follow links on `/following` (`web/src/follow/share.ts`), built the Economy Pulse page (`/economy`) plus `scripts/fetch_economy_snapshot.py` and `.github/workflows/economy-snapshot.yml` (gated by `ENABLE_ECONOMY_SYNC=true` until a courtesy note is sent to the poe.ninja maintainer; `deploy.yml` now excludes `data/economy/*` from `--delete`), re-verified all four hotlinked GGG images (HTTP 200 `image/webp`), added Jorgen's verified Twitch channel (`jorgen_gaming`), and added the official 1.0.0 patch notes link to `content/sources.md` and `content/changelog.md`.

## Open backlog

- [Issue #1](https://github.com/braggpd/siege-notes/issues/1): Economy Pulse UI and snapshot pipeline are built in PR #8, with scheduled sync paused until Patrick sends a courtesy note to the poe.ninja maintainer and sets repository variable `ENABLE_ECONOMY_SYNC=true` (or runs `Economy snapshot` manually via `workflow_dispatch`).
- Fill verified `poe.ninja` character links and Solved Exile links on `content/streamers.json` once individual public URLs are opened and confirmed (remaining entries stay `null`).
- Twitch for **SORO** is still TBD (`twitch` is `null` in `content/streamers.json`). Jorgen's Twitch (`jorgen_gaming`) was verified on 2026-12-20.
- Update placeholder faction names (`Faction A`/`B`/`C`) and castle rows (`Unnamed castle 1`–`100`) only when directly verified from official Grinding Gear Games pages or dated `observed` notes from Patrick.
- Picture URLs can expire. All four files in `web/src/images.ts` were re-checked on 2026-12-20 (HTTP 200, `image/webp`).
- Later, from [ISSUES.md](ISSUES.md): Twitch live status (needs the Twitch API and a backend; out of scope for this static site).

## How to work on this repo

From `web/`:

```bash
npm install
npm test
npm run dev
npm run build
```

From the repo root, when `infra/cloudformation.yml` changes:

```bash
cfn-lint infra/cloudformation.yml
```

Every pull request updates this file: the decision log, the backlog, and the **Last updated** line, including the pull request number. If a convention changes, update `AGENTS.md` and `CLAUDE.md` in the same pull request. `.cursor/rules/project.mdc` stays aligned with them.

A GitHub Actions check fails when a pull request changes any file outside `docs/` and does not change `docs/CONTEXT.md`. Docs-only pull requests are not failed by that check. For a trivial pull request, add the label `no-context-update`.

Do not commit secrets, `.env` files, or AWS keys. Do not print tokens. AWS changes happen in the personal account only, in us-east-1. Never use the work account. Do not merge unless Patrick does.
