# Development Portfolio — Malte Möller

Static Astro site with four case studies: GTM AI Toolkit, GA4 Property Auditor, DataLayer Spec Validator and Custom Agent OS. All tools and this site were built with AI coding agents. Dark circuit-board design with a fading dot grid, self-hosted fonts, **no tracking**. Confidential, non-public, `noindex`.

- Target URL: <https://mltmllr.github.io/dev-portfolio/> (GitHub Pages, `noindex`)

## Run locally

Node.js 22 or newer (see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:4321/dev-portfolio/
npm run build      # static build to dist/
npm run preview    # serve dist/
npm test           # unit tests, plus dist/ checks when built
npm run check:links -- dist
```

CI order: `npm run build && npm test && npm run check:links -- dist`.

## Pages

| Page | Path |
| --- | --- |
| Home | `/dev-portfolio/` |
| GTM AI Toolkit | `/dev-portfolio/projects/gtm-ai-toolkit/` |
| GA4 Property Auditor | `/dev-portfolio/projects/ga4-property-auditor/` |
| DataLayer Spec Validator | `/dev-portfolio/projects/datalayer-spec-validator/` |
| Custom Agent OS | `/dev-portfolio/projects/custom-agent-os/` |

## Structure

```text
src/config/deploy.ts           domain, base path, indexable
src/config/site.ts             name, texts, case list (navigation, footer), url() helper
src/layouts/Base.astro         head, navigation, footer, dot background (dots-b)
src/components/CaseStudy.astro layout of the three tool case studies (data in each page file)
src/pages/projects/            one file per case study
src/styles/                    design tokens, base, components, site layout, extras (flow timeline, callouts)
tests/                         node:test (deploy config, built output)
.github/workflows/             deploy.yml (push to main → GitHub Pages), ci.yml (pull requests)
```

## Deployment

Push to `main` runs build, tests and link check, then deploys to GitHub Pages. One-time setting: Settings → Pages → Source: **GitHub Actions**.

To rename the repository, change `base` in `src/config/deploy.ts` and the `--base` flag in both workflows.
