# Siege Notes

Fan-made static site for the Path of Exile 2 league start. Patrick reviews the words. Agents edit code and content files.

Read [docs/CONTEXT.md](docs/CONTEXT.md) first. It is the source of truth for what the site is, how it is hosted, what has already shipped, and what is still open. This file is the rule set for editing. `CLAUDE.md` points here. `.cursor/rules/project.mdc` is the short form Cursor always loads.

## Every pull request

Update `docs/CONTEXT.md` in the same pull request: the decision log, the open backlog, and the Last updated line, including this pull request's number. When a convention in this file changes, update `CLAUDE.md` and `.cursor/rules/project.mdc` too.

A check fails when the pull request changes any file outside `docs/` and does not change `docs/CONTEXT.md`. Docs-only pull requests are not failed by that check. For a trivial change, add the label `no-context-update`.

## What this is

A notebook to keep open on a second screen: factions, castles, reforging, commanders, and sieges. It is a website only. It does not log in, call an API, or talk to the game.

## Stack

- React 18, TypeScript, Vite 6, Tailwind 3, React Router 6, in `web/`
- Vitest for unit tests
- Content files in `content/`, imported at build time. No CMS and no server.
- Hosting: private S3 bucket plus CloudFront at https://siege-notes.rootandbranches.net. See `docs/CONTEXT.md` and `docs/DEPLOY.md`.
- `npm run build` is `tsc && vite build`. TypeScript has to compile before a merge.

Run commands from `web/`:

```bash
npm install
npm test
npm run dev
npm run build
```

## Content rules

Edit the files in `content/`. Do not paste game facts into React components. A rebuild picks up the file change.

Every game note has a status:

- `official` — an official Grinding Gear Games page says it. Cite a source id.
- `observed` — Patrick (or a player) saw it in game. Include a date, `observed=YYYY-MM-DD` or `observedOn`. It must look different from official text. The badge does that.
- `tbd` — not published. A placeholder. Never a guess dressed up as a fact.

JSON notes use `"status": "official" | "observed" | "tbd"`.

Markdown notes use blocks:

```markdown
:::official id=example title="Short title" sources=full-release,press-release
The sentence players should read.
:::
```

Put the status word immediately after `:::`. Quote titles that contain spaces. Source ids are defined in `content/sources.md` with a `url: https://...` line. `npm test` fails if a status is missing, an observed note has no date, or a source id is unknown.

Where two official pages disagree, show both sentences. Do not average them. The castle counts ("over 100" and "100") and the mission counts ("over 20" missions and "23" battles) are the current examples.

Faction labels "Faction A", "Faction B", and "Faction C", and castle labels "Unnamed castle 1" through "Unnamed castle 100", are placeholders. They are not names from the game. When a real name is published, change that entry's text and status in the same edit as the test that locks the placeholder.

The footer uses two sentences from `web/src/site.ts`. Do not reword them:

`This product isn't affiliated with or endorsed by Grinding Gear Games in any way.`

`Siege Notes is an unofficial fan site, not affiliated with or endorsed by Grinding Gear Games. Path of Exile and related images are the property of Grinding Gear Games.`

Pictures are hotlinked, never copied into the repo. The list and the rules are in `web/src/images.ts` and `docs/IMAGES.md`. Every picture needs alt text, the credit "Image: Grinding Gear Games", a source page, and a size. If you cannot confirm the URL returns an image from a Grinding Gear Games host, leave it out. Do not use Path of Exile logos.

The first `## YYYY-MM-DD` heading in `content/changelog.md` is the "last updated" stamp. Put new dates at the top.

Streamer rows live in `content/streamers.json`. A missing YouTube, Twitch, poe.ninja, or Solved Exile link is `null` and the page shows TBD. Do not invent those URLs. Follows stay in `localStorage` (`siege-notes.follows.v1`) behind `web/src/follow/storage.ts`. Platform links are Twitch or YouTube. poe.ninja links stay on poe.ninja. Solved Exile links stay on solvedexile.com or app.solvedexile.com. Render visitor text as text. Do not use `dangerouslySetInnerHTML`.

## Do not

- Read, patch, automate, or overlay the game client or game files.
- Scrape, datamine, or cite unofficial wikis as if they were official.
- Invent names, numbers, drop rates, or crafting advice.
- Add a backend, login, API key, analytics, or official API OAuth.
- Use Path of Exile or Grinding Gear Games logos, or make the site look official. Do not copy game images into the repo or the S3 bucket. Hotlink only, and only after the URL is checked. See `docs/IMAGES.md`.
- Commit secrets, `.env` files, or AWS access keys. The deploy role uses GitHub OIDC. The only GitHub secrets are `AWS_ROLE_ARN`, `S3_BUCKET`, and `CLOUDFRONT_DISTRIBUTION_ID`.
- Copy the Go API, Docker, or container hosting from `braggpd/mab-favorite-things`.

## Deploy

The live site is https://siege-notes.rootandbranches.net. Pushing `web/**` or `content/**` to `main` runs `.github/workflows/deploy.yml`. Pull requests run the test and build only, and only for those paths. A change to `infra/` or `docs/` does not update the stack. Update the CloudFormation stack by hand in the personal AWS account (`us-east-1`). Never use a work account.

The IAM role trusts only the immutable subject `repo:braggpd@13009202/siege-notes@1484127612:ref:refs/heads/main`. The numbers are the GitHub owner id and the repository id. The name-only subject does not match. Do not replace the exact match with a wildcard.
