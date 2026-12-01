import { joinBase, target } from './deploy';

export { target };

export const SITE_NAME = 'Malte Möller';
export const TAGLINE = 'Development Portfolio';
export const DESCRIPTION =
  'Development portfolio of Malte Möller: applied AI and analytics engineering. Case studies: agentUnit OS, GTM AI Toolkit, GA4 Property Auditor and DataLayer Spec Validator.';

/** Internal path with base: `url('/projects/gtm-ai-toolkit/')`. */
export const url = (path = '/') => joinBase(target.base, path);

/** Absolute URL for canonical and og:url. */
export const absoluteUrl = (path = '/') => new URL(url(path), target.site).href;

/** Case studies, in the order of the home page and the navigation. */
export const cases = [
  { id: 'agentunit-os', label: 'agentUnit OS', path: '/projects/agentunit-os/' },
  { id: 'gtm', label: 'GTM AI Toolkit', path: '/projects/gtm-ai-toolkit/' },
  { id: 'ga4', label: 'GA4 Property Auditor', path: '/projects/ga4-property-auditor/' },
  { id: 'datalayer', label: 'DataLayer Spec Validator', path: '/projects/datalayer-spec-validator/' },
] as const;
