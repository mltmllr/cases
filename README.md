# AI Case Studies — Malte Möller

Static Astro site with six colour-coded case studies: AI-Assisted Consent & Tracking Audits, GTM AI Toolkit, DataLayer Spec Validator, GA4 Property Auditor, Custom Agent OS and SVG Dashboard Charts. All tools, the audit workflow and this site were built with AI coding agents. Dark circuit-board design with a fading dot grid, self-hosted fonts, **no tracking**, no cookies, no third-party resources. Not indexed (`noindex, nofollow`), shared for job applications.

- Repository: <https://github.com/mltmllr/cases>
- Live URL: <https://mltmllr.github.io/cases/> (GitHub Pages, `noindex`)

## Run locally

Node.js 22 or newer (see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:4321/cases/
npm run build      # static build to dist/
npm run preview    # serve dist/
npm test           # unit tests, plus dist/ checks when built
npm run check:links -- dist
```

CI order: `npm run build && npm test && npm run check:links -- dist`.

## Pages

| Page | Path | Colour |
| --- | --- | --- |
| Home | `/cases/` | — |
| AI-Assisted Consent & Tracking Audits | `/cases/projects/consent-tracking-audits/` | rose |
| GTM AI Toolkit | `/cases/projects/gtm-ai-toolkit/` | copper |
| DataLayer Spec Validator | `/cases/projects/datalayer-spec-validator/` | violet |
| GA4 Property Auditor | `/cases/projects/ga4-property-auditor/` | green |
| Custom Agent OS | `/cases/projects/custom-agent-os/` | sky |
| SVG Dashboard Charts | `/cases/projects/svg-dashboard-charts/` | crimson |

## Structure

```text
src/config/deploy.ts           domain, base path (SITE_BASE, default /cases), indexable
src/config/site.ts             name, texts, case list with order and colour, url() helper
src/layouts/Base.astro         head, navigation, footer, dot background (dots-b)
src/components/CaseStudy.astro layout of the three tool case studies (data in each page file)
src/pages/projects/            one file per case study
src/styles/                    design tokens, base, components, site layout, extras (colour code, flow timeline), charts
src/scripts/charts.js          the 15 SVG charts (no dependencies, demo data)
tests/                         node:test (deploy config, built output)
.github/workflows/             deploy.yml (push to main → GitHub Pages), ci.yml (pull requests)
```

## Deployment

Push to `main` runs build, tests and link check, then deploys to GitHub Pages. Changes are prepared on a branch and merged only after approval; pull requests run build, tests and link check without deploying. One-time setting: Settings → Pages → Source: **GitHub Actions**.

The workflows take the base path from the repository name (`SITE_BASE=/<repo>`), so the repository `cases` is served at `/cases/`. If the repository is renamed again, push to `main` or start the deploy workflow once (Actions → Deploy to GitHub Pages → Run workflow). Local builds use `/cases` unless `SITE_BASE` is set.
