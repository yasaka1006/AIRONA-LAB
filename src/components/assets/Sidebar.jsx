import { Link, useLocation } from 'react-router-dom';
import { useSiteLocale } from '../../i18n/siteLocale';
import prefectures from '../minigames/data/index.json';

const menuItemClass =
  'flex items-center gap-2 px-4 py-3 text-[15px] font-extrabold transition-colors duration-100';

const menuActive = 'bg-[#161513]/[0.10] text-[#161513]';
const menuIdle = 'text-[#4d4942] hover:text-[#161513] hover:bg-[#161513]/[0.05]';

const gamePaths = new Set([
  '/minigames',
  '/ranking',
  '/japan',
  '/world',
  '/element',
  '/monhan',
  ...prefectures.map((pref) => `/${pref.slug}`),
]);

function basePath(pathname) {
  if (pathname === '/en') return '/';
  if (pathname.startsWith('/en/')) return pathname.slice(3) || '/';
  return pathname;
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
      <path d="M12 3.4 3.8 10.2V20h5.4v-5.4h5.6V20h5.4v-9.8L12 3.4Z" />
    </svg>
  );
}

function GameIcon() {
  return (
    <svg viewBox="248 70 784 588" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M822.261 333.427C805.814 333.427 792.481 346.776 792.481 363.243 792.481 379.71 805.814 393.058 822.261 393.058 838.708 393.058 852.04 379.71 852.04 363.243 852.04 346.776 838.708 333.427 822.261 333.427ZM881.82 269.244C865.373 269.244 852.04 282.593 852.04 299.06 852.04 315.526 865.373 328.875 881.82 328.875 898.266 328.875 911.599 315.526 911.599 299.06 911.599 282.593 898.266 269.244 881.82 269.244ZM762.702 269.244C746.255 269.244 732.923 282.593 732.923 299.06 732.923 315.526 746.255 328.875 762.702 328.875 779.149 328.875 792.481 315.526 792.481 299.06 792.481 282.593 779.149 269.244 762.702 269.244ZM427.05 220.791 427.05 273.991 373.915 273.991 373.915 339.859 427.05 339.859 427.05 393.058 492.839 393.058 492.839 339.859 545.974 339.859 545.974 273.991 492.839 273.991 492.839 220.791 427.05 220.791ZM822.261 209.613C805.814 209.613 792.481 222.962 792.481 239.429 792.481 255.895 805.814 269.244 822.261 269.244 838.708 269.244 852.04 255.895 852.04 239.429 852.04 222.962 838.708 209.613 822.261 209.613ZM774.74 82.1694C804.804 83.4634 836.807 92.2114 863.07 109.811 898.089 133.277 930.626 165.025 955.718 224.104 980.81 283.183 1007.28 406.034 1013.62 464.285 1019.96 522.535 1002.87 548.486 993.769 573.608 984.67 598.73 971.159 604.528 959.026 615.019 946.894 625.509 937.795 631.859 920.975 636.552 904.155 641.245 877.685 645.938 858.107 643.178 838.53 640.417 820.056 631.583 803.512 619.988 786.967 608.393 777.041 596.522 758.842 573.608 740.644 550.694 715.276 503.486 694.32 482.505 678.603 466.769 661.49 455.071 646.82 450.205L640 448.969 633.18 450.205C618.51 455.071 601.397 466.769 585.68 482.505 564.724 503.486 539.356 550.694 521.158 573.608 502.959 596.522 493.033 608.393 476.488 619.988 459.944 631.583 441.47 640.417 421.893 643.178 402.315 645.938 375.845 641.245 359.025 636.552 342.205 631.859 333.106 625.509 320.974 615.019 308.841 604.528 295.33 598.73 286.231 573.608 277.132 548.486 260.036 522.535 266.378 464.285 272.72 406.034 299.191 283.183 324.282 224.104 349.374 165.025 381.911 133.277 416.93 109.811 443.193 92.2114 475.196 83.4636 505.26 82.1694 515.281 81.7379 525.087 82.1348 534.393 83.3081 562.311 86.8279 588.601 101.762 614.483 119.549L665.517 119.549C691.399 101.762 717.689 86.8279 745.607 83.3081 754.913 82.1348 764.719 81.7379 774.74 82.1694Z"
      />
    </svg>
  );
}

function CoverIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function HexIcon() {
  return (
    <svg viewBox="0 0 720 720" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
      <path d="M38 352 191.891 66 263 66 109.109 352Z" />
      <path d="M485 598 616.6 384 690 384 558.4 598Z" />
      <path d="M0 286 153.891 0 225 0 71.1091 286Z" transform="matrix(1 0 0 -1 38 670)" />
      <path d="M553 615 521.995 670 294.005 670 263 615Z" />
      <path d="M263 121 294.005 66 521.995 66 553 121Z" />
      <path d="M0 214 131.6 0 205 0 73.4002 214Z" transform="matrix(1 0 0 -1 485 352)" />
    </svg>
  );
}

const Sidebar = ({ isOpen, onClose }) => {
  const { t, path } = useSiteLocale();
  const { pathname } = useLocation();
  const current = basePath(pathname);
  const itemClass = (active) => `${menuItemClass} ${active ? menuActive : menuIdle}`;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[49] md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <nav
        className={`
          fixed top-16 left-0 h-[calc(100vh-4rem)] w-56 bg-lab-bg text-[#161513] py-4 z-50 border-r border-[#161513]/12
          transform transition-transform duration-300 ease-in-out overflow-y-auto
          md:hidden
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
        aria-hidden={!isOpen}
      >
        <div className="space-y-1 px-2">
          <Link to="/" className={itemClass(current === '/')} onClick={onClose} aria-current={current === '/' ? 'page' : undefined}>
            <HomeIcon />
            {t('nav.home')}
          </Link>
          <Link to="/minigames" className={itemClass(gamePaths.has(current))} onClick={onClose}>
            <GameIcon />
            {t('nav.games')}
          </Link>
          <Link to="/covers" className={itemClass(current === '/covers')} onClick={onClose} aria-current={current === '/covers' ? 'page' : undefined}>
            <CoverIcon />
            {t('nav.covers')}
          </Link>
          <Link
            to={path('/tabbeast')}
            className={itemClass(current === '/tabbeast' || current.startsWith('/tabbeast/'))}
            onClick={onClose}
          >
            <HexIcon />
            {t('nav.tabbeast')}
          </Link>
          <div className="h-px bg-[#161513]/12 my-3 mx-2" />
          <Link to="/equipments" className={itemClass(current === '/equipments')} onClick={onClose}>
            {t('sidebar.equipments')}
          </Link>
          <Link to="/mcp" className={itemClass(current === '/mcp')} onClick={onClose}>
            {t('sidebar.mcp')}
          </Link>
          <Link to="/links" className={itemClass(current === '/links')} onClick={onClose}>
            {t('sidebar.links')}
          </Link>
        </div>
      </nav>
    </>
  );
};

export default Sidebar;
