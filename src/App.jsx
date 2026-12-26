import { useState, useEffect } from 'react'
import { Suspense, lazy } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';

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
import prefectures from './components/minigames/data/index.json';

const MapApp = lazy(() => import('./components/assets/MapApp'));
const Element = lazy(() => import('./components/minigames/Element'));
const Monhan = lazy(() => import('./components/minigames/Monhan'));

const PAGE_TITLES = {
  '/': 'AIRONA-LAB',
  '/equipments': '使用機材リスト - AIRONA-LAB',
  '/ranking': 'ランキング - AIRONA-LAB',
  '/minigames': 'ゲーム一覧 - AIRONA-LAB',
  '/covers': '弾いてみた - AIRONA-LAB',
  '/japan': '日本の47都道府県全部言えるかな？ - AIRONA-LAB',
  '/world': '世界の197カ国全部言えるかな？ - AIRONA-LAB',
  ...Object.fromEntries(prefectures.map((pref) => [`/${pref.slug}`, `${pref.gameTitle} - AIRONA-LAB`])),
  '/element': '周期表の元素全部言えるかな？ - AIRONA-LAB',
  '/monhan': 'モンハン歴代モンスター全部言えるかな？ - AIRONA-LAB',
};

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
  return (
    <>
      <LocaleAutoRedirect />
      <Suspense fallback={<div className="flex justify-center items-center min-h-screen font-bold text-[#4d4942]">Loading...</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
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
        </Routes>
      </Suspense>
    </>
  );
}

function App() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const locale = localeFromPathname(location.pathname);
    const base = basePath(location.pathname);
    const title = PAGE_TITLES[base] ?? pageTitle(location.pathname, locale);
    document.title = title;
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
