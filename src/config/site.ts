import { joinBase, target } from './deploy';

export { target };

export const SITE_NAME = 'Malte Möller';
export const TAGLINE = 'AI Case Studies';
export const DESCRIPTION =
  'AI Tools for Digital Analytics by Malte Möller: consent and tracking audits, analytics tooling, a dependency-free chart kit and an agent system, built with AI coding agents. Case studies: AI-Assisted Consent & Tracking Audits, GTM AI Toolkit, DataLayer Spec Validator, GA4 Property Auditor, SVG Dashboard Charts and Custom Agent OS.';

/** Internal path with base: `url('/projects/gtm-ai-toolkit/')`. */
export const url = (path = '/') => joinBase(target.base, path);

/** Absolute URL for canonical and og:url. */
export const absoluteUrl = (path = '/') => new URL(url(path), target.site).href;

/**
 * Colour code per case (see `.tone-*` in extras.css). Each case keeps its colour on the
 * home card (trace, badge, button) and on its page (accent, labels, tiles, flow).
 */
export type Tone = 'copper' | 'violet' | 'sono' | 'rose' | 'crimson' | 'sky';

/** Case studies, in the order of the home page and the navigation. */
export const cases = [
  { id: 'consent', label: 'AI-Assisted Consent & Tracking Audits', path: '/projects/consent-tracking-audits/', tone: 'rose' },
  { id: 'gtm', label: 'GTM AI Toolkit', path: '/projects/gtm-ai-toolkit/', tone: 'copper' },
  { id: 'datalayer', label: 'DataLayer Spec Validator', path: '/projects/datalayer-spec-validator/', tone: 'violet' },
  { id: 'ga4', label: 'GA4 Property Auditor', path: '/projects/ga4-property-auditor/', tone: 'sono' },
  { id: 'charts', label: 'SVG Dashboard Charts', path: '/projects/svg-dashboard-charts/', tone: 'crimson' },
  { id: 'agent-os', label: 'Custom Agent OS', path: '/projects/custom-agent-os/', tone: 'sky' },
] as const satisfies readonly { id: string; label: string; path: string; tone: Tone }[];

export type CaseId = (typeof cases)[number]['id'];

/** Case entry by id. */
export const caseById = (id: CaseId) => cases.find((c) => c.id === id)!;

/** The case after `id` in the home order (wraps around). */
export const nextCase = (id: CaseId) => cases[(cases.findIndex((c) => c.id === id) + 1) % cases.length];
