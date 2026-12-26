import { Link, useLocation } from 'react-router-dom';
import LanguageSwitch from '../../i18n/LanguageSwitch';
import { isLocalizedPath } from '../../i18n/localePreference';
import { useSiteLocale } from '../../i18n/siteLocale';

const socialLinks = [
  {
    href: 'https://www.youtube.com/@AironA',
    label: 'YouTube',
    icon: (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  {
    href: 'https://x.com/airona_guitar',
    label: 'X',
    icon: (
      <svg viewBox="0 0 24 24" className="h-[16px] w-[16px]" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    href: 'https://www.instagram.com/aironauau/',
    label: 'Instagram',
    icon: (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
  },
];

const Footer = () => {
  const { pathname } = useLocation();
  const { t, path } = useSiteLocale();
  const showLanguageSwitch = isLocalizedPath(pathname);

  return (
    <footer className="bg-lab-bg border-t border-[#161513]/12 mt-auto">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-4">
        <div className="relative flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 sm:max-w-[calc(50%-3.5rem)] sm:justify-start">
            <p className="text-xs text-[#4d4942] text-center sm:text-left">
              {t('footer.copyright')}
            </p>
            {showLanguageSwitch ? <LanguageSwitch /> : null}
          </div>
          <nav
            className="flex items-center justify-center gap-4 sm:absolute sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2"
            aria-label="SNS"
          >
            {socialLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                className="text-[#4d4942] transition-colors hover:text-[#161513]"
              >
                {item.icon}
              </a>
            ))}
          </nav>
          <div className="flex flex-wrap justify-center gap-3 text-xs text-[#4d4942] sm:max-w-[calc(50%-3.5rem)] sm:justify-end">
            <Link to={path('/legal/terms')} className="underline">
              {t('footer.terms')}
            </Link>
            <Link to={path('/legal/tokushoho')} className="underline">
              {t('footer.tokushoho')}
            </Link>
            <Link to={path('/privacy-policy')} className="underline">
              {t('footer.privacy')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
