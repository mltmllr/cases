import { joinBase, target } from './deploy';

export { target };

export const SITE_NAME = 'Malte Möller';
export const TAGLINE = 'Development Portfolio';
export const DESCRIPTION =
  'Development portfolio of Malte Möller: analytics tooling and an agent operating system, built with AI coding agents. Case studies: GTM AI Toolkit, GA4 Property Auditor, DataLayer Spec Validator and Custom Agent OS.';

/** Internal path with base: `url('/projects/gtm-ai-toolkit/')`. */
export const url = (path = '/') => joinBase(target.base, path);

/** Absolute URL for canonical and og:url. */
export const absoluteUrl = (path = '/') => new URL(url(path), target.site).href;

/** Case studies, in the order of the home page and the navigation. */
export const cases = [
  { id: 'gtm', label: 'GTM AI Toolkit', path: '/projects/gtm-ai-toolkit/' },
  { id: 'ga4', label: 'GA4 Property Auditor', path: '/projects/ga4-property-auditor/' },
  { id: 'datalayer', label: 'DataLayer Spec Validator', path: '/projects/datalayer-spec-validator/' },
  { id: 'agent-os', label: 'Custom Agent OS', path: '/projects/custom-agent-os/' },
] as const;
