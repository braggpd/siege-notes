# Siege Notes

An unofficial, fan-made league-start companion for **Path of Exile 2 1.0** (the Conquerors launch): factions, a castle tracker, reforging, commanders and sieges, all clearly labeled as **official**, **observed** (player reports) or **TBD**.

See [docs/SPEC.md](docs/SPEC.md) for the product spec, [docs/ISSUES.md](docs/ISSUES.md) for the build plan, [docs/DEPLOY.md](docs/DEPLOY.md) for putting the site on AWS, and [docs/IMAGES.md](docs/IMAGES.md) for the picture rules.

## Run it locally

From the `web/` folder:

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

```bash
npm test
npm run build
```

`npm run build` runs the TypeScript check and then writes the site to `web/dist`.

## Edit notes

Game text lives in `content/`, not in the React pages. Change a file, then refresh the dev server or rebuild. Rules for statuses and sources are in [AGENTS.md](AGENTS.md).

## Deploy

Merging to `main` runs the GitHub Actions workflow. It builds the site, and uploads to S3 only after three repository secrets exist. Until then the upload is skipped and the workflow stays green. The click-by-click setup is in [docs/DEPLOY.md](docs/DEPLOY.md).

---

This product isn't affiliated with or endorsed by Grinding Gear Games in any way.

Siege Notes is an unofficial fan site, not affiliated with or endorsed by Grinding Gear Games. Path of Exile and related images are the property of Grinding Gear Games.
