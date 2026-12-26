import { useState, useEffect } from 'react'
import { Suspense, lazy } from 'react';
import { Routes, Route, useLocation, Navigate, Link } from 'react-router-dom';

import Home from './components/Home';
import Header from './components/assets/Header';
import Sidebar from './components/assets/Sidebar';
import ScrollToTop from './components/assets/ScrollToTop';
import Footer from './components/assets/Footer';
import Mcp from './components/Mcp';
import Equipments from './components/Equipments';
import Links2 from './components/Links';
import ViewTop from './components/assets/ViewTop';
import PageFade from './components/assets/PageFade';
import PrivacyPolicy from './components/PrivacyPolicy';
import Minigames from './components/Minigames';
import Ranking from './components/Ranking';
import Covers from './components/Covers';
import Tabbeast from './components/Tabbeast';
import TabbeastContact from './components/TabbeastContact';
import TabbeastGuide from './components/TabbeastGuide';
import TabbeastManual from './components/TabbeastManual';
import Mypage from './components/Mypage';
import ChangeEmail from './components/ChangeEmail';
import { Terms, Tokushoho } from './components/legal/LegalPages';
import LocaleAutoRedirect from './i18n/LocaleAutoRedirect';
import { LocaleProvider, useSiteLocale } from './i18n/siteLocale';
import { LOCALIZED_PATHS, pageTitle, localeFromPathname } from './i18n/routes';
import { malformedVideoPathRedirect, pageDescription } from './i18n/pageMeta';
import prefectures from './components/minigames/data/index.json';

const MapApp = lazy(() => import('./components/assets/MapApp'));
const Element = lazy(() => import('./components/minigames/Element'));
const Monhan = lazy(() => import('./components/minigames/Monhan'));

function basePath(pathname) {
  if (pathname === '/en') return '/';
  if (pathname.startsWith('/en/')) return pathname.slice(3) || '/';
  return pathname;
}

const KEEP_LAYOUT_PATHS = new Set([
  '/japan',
  '/world',
  ...prefectures.map((pref) => `/${pref.slug}`),
  '/element',
  '/monhan',
  '/tabbeast',
  '/tabbeast/contact',
  '/tabbeast/guide',
  '/tabbeast/manual',
]);

function keepPageLayout(pathname) {
  return KEEP_LAYOUT_PATHS.has(basePath(pathname));
}

function LocaleMypageRedirect() {
  const { path } = useSiteLocale();
  return <Navigate to={path('/mypage')} replace />;
}

function NotFound() {
  const { pathname } = useLocation();
  const english = pathname === '/en' || pathname.startsWith('/en/');
  return (
    <main className="flex flex-col py-16">
      <h1 className="text-[28px] font-black tracking-tight md:text-[36px]">
        {english ? 'Page not found' : 'ページが見つかりません'}
      </h1>
      <p className="mt-3 text-[15px] text-[#4d4942]">
        {english ? 'The page may have moved.' : 'URLが変わっているか、ページが存在しません。'}
      </p>
      <Link to={english ? '/en' : '/'} className="mt-6 text-[15px] font-medium text-[#4d4942] hover:text-[#161513]">
        {english ? 'Back to home' : 'HOMEへ戻る'}
      </Link>
    </main>
  );
}

const LOCALIZED_ROUTE_ELEMENTS = {
  '/tabbeast': <Tabbeast />,
  '/tabbeast/contact': <TabbeastContact />,
  '/tabbeast/guide': <TabbeastGuide />,
  '/tabbeast/manual': <TabbeastManual />,
  '/tabbeast/mypage': <LocaleMypageRedirect />,
  '/mypage': <Mypage />,
  '/mypage/email': <ChangeEmail />,
  '/privacy-policy': <PrivacyPolicy />,
  '/legal/terms': <Terms />,
  '/legal/tokushoho': <Tokushoho />,
};

function AppRoutes() {
  const location = useLocation();
  const videoRedirect = malformedVideoPathRedirect(location.pathname);
  if (videoRedirect) {
    return <Navigate to={`${videoRedirect}${location.search}${location.hash}`} replace />;
  }

  return (
    <>
      <LocaleAutoRedirect />
      <Suspense fallback={<div className="flex justify-center items-center min-h-screen font-bold text-[#4d4942]">Loading...</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/en" element={<Home />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/links" element={<Links2 />} />
          <Route path="/minigames" element={<Minigames />} />
          <Route path="/covers" element={<Covers />} />
          <Route path="/equipments" element={<Equipments />} />
          <Route path="/mcp" element={<Mcp />} />
          {prefectures.map((pref) => (
            <Route key={pref.slug} path={`/${pref.slug}`} element={<MapApp slug={pref.slug} />} />
          ))}
          <Route path="/tokyo-ai" element={<Navigate to="/tokyo" replace />} />
          <Route path="/saitama-ai" element={<Navigate to="/saitama" replace />} />
          <Route path="/tochigi-ai" element={<Navigate to="/tochigi" replace />} />
          <Route path="/element" element={<Element />} />
          <Route path="/ranking" element={<Ranking />} />
          <Route path="/japan" element={<MapApp slug="japan" />} />
          <Route path="/world" element={<MapApp slug="world" />} />
          <Route path="/tabbeast" element={<Tabbeast />} />
          <Route path="/tabbeast/contact" element={<TabbeastContact />} />
          <Route path="/tabbeast/guide" element={<TabbeastGuide />} />
          <Route path="/tabbeast/manual" element={<TabbeastManual />} />
          <Route path="/tabbeast/mypage" element={<LocaleMypageRedirect />} />
          <Route path="/mypage" element={<Mypage />} />
          <Route path="/mypage/email" element={<ChangeEmail />} />
          <Route path="/legal/terms" element={<Terms />} />
          <Route path="/legal/tokushoho" element={<Tokushoho />} />
          {LOCALIZED_PATHS.map((localizedPath) => (
            <Route
              key={`en-${localizedPath}`}
              path={`/en${localizedPath}`}
              element={LOCALIZED_ROUTE_ELEMENTS[localizedPath]}
            />
          ))}
          {/* /monhan は幅広レイアウト用の別 Routes で描画する */}
          <Route path="/monhan" element={null} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}

function upsertHeadTag(selector, create) {
  let node = document.head.querySelector(selector);
  if (!node) {
    node = create();
    document.head.appendChild(node);
  }
  return node;
}

function App() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const locale = localeFromPathname(location.pathname);
    const title = pageTitle(location.pathname, locale);
    const description = pageDescription(location.pathname);
    const path = location.pathname.length > 1 && location.pathname.endsWith('/')
      ? location.pathname.slice(0, -1)
      : location.pathname || '/';
    const canonical = `https://airona-lab.com${path === '/' ? '/' : path}`;

    document.title = title;
    upsertHeadTag('meta[name="description"]', () => {
      const meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      return meta;
    }).setAttribute('content', description);
    upsertHeadTag('link[rel="canonical"]', () => {
      const link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      return link;
    }).setAttribute('href', canonical);
  }, [location.pathname]);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const keepLayout = keepPageLayout(location.pathname);
  const isMcp = basePath(location.pathname) === '/mcp';

  return (
    <LocaleProvider>
      <ViewTop />
      <div className="bg-lab-bg min-h-screen text-[#161513] flex flex-col font-mplus1">
        <Header onMenuClick={toggleSidebar} />
        <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
        <div className="flex pt-16 flex-1">
          <div className="w-full flex-1">
            <div
              className={
                keepLayout
                  ? 'lab-keep w-full max-w-6xl mx-auto md:main-content-centered px-2'
                  : isMcp
                    ? 'w-full'
                    : 'w-full max-w-[1400px] mx-auto px-6 md:px-10'
              }
            >
              <PageFade>
                <AppRoutes />
              </PageFade>
            </div>
            <div className="lab-keep w-full max-w-full lg:max-w-[93%] mx-auto px-2 sm:px-4 min-w-0 overflow-x-clip">
              <PageFade>
                <Suspense fallback={<div className="flex justify-center items-center min-h-screen font-bold text-[#4d4942]">Loading...</div>}>
                  <Routes>
                    <Route path="/monhan" element={<Monhan />} />
                  </Routes>
                </Suspense>
              </PageFade>
            </div>
          </div>
        </div>
        <Footer />
        <ScrollToTop />
      </div>
    </LocaleProvider>
  )
}

export default App
