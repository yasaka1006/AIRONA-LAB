export {
  localeFromPathname,
  pageTitle,
  stripLocalePrefix,
} from './pageMeta';

/** Duplicate route paths with /en prefix for localized pages */
export const LOCALIZED_PATHS = [
  '/tabbeast',
  '/tabbeast/contact',
  '/tabbeast/guide',
  '/tabbeast/manual',
  '/tabbeast/mypage',
  '/mypage',
  '/mypage/email',
  '/privacy-policy',
  '/legal/terms',
  '/legal/tokushoho',
];
