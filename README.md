# AI Case Studies — Malte Möller

Static Astro site with five colour-coded case studies: GTM AI Toolkit, DataLayer Spec Validator, GA4 Property Auditor, SVG Dashboard Charts and Custom Agent OS. All tools and this site were built with AI coding agents. Dark circuit-board design with a fading dot grid, self-hosted fonts, **no tracking**. Confidential, non-public, `noindex`.

- Target URL: <https://mltmllr.github.io/case-studies/> (GitHub Pages, `noindex`)

## Run locally

Node.js 22 or newer (see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:4321/case-studies/
npm run build      # static build to dist/
npm run preview    # serve dist/
npm test           # unit tests, plus dist/ checks when built
npm run check:links -- dist
```

CI order: `npm run build && npm test && npm run check:links -- dist`.

## Pages

| Page | Path | Colour |
| --- | --- | --- |
| Home | `/case-studies/` | — |
| GTM AI Toolkit | `/case-studies/projects/gtm-ai-toolkit/` | copper |
| DataLayer Spec Validator | `/case-studies/projects/datalayer-spec-validator/` | violet |
| GA4 Property Auditor | `/case-studies/projects/ga4-property-auditor/` | green |
| SVG Dashboard Charts | `/case-studies/projects/svg-dashboard-charts/` | crimson |
| Custom Agent OS | `/case-studies/projects/custom-agent-os/` | sky |

## Structure

```text
src/config/deploy.ts           domain, base path (SITE_BASE, default /case-studies), indexable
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

Push to `main` runs build, tests and link check, then deploys to GitHub Pages. One-time setting: Settings → Pages → Source: **GitHub Actions**.

The workflows take the base path from the repository name (`SITE_BASE=/<repo>`). After renaming the repository, start the deploy workflow once (Actions → Deploy to GitHub Pages → Run workflow). Local builds use `/case-studies` unless `SITE_BASE` is set.
