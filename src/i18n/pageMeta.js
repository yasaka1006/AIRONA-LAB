import prefectures from '../components/minigames/data/index.json';

const PREFECTURE_TITLES_JA = Object.fromEntries(
  prefectures.map((pref) => [`/${pref.slug}`, `${pref.gameTitle} - AIRONA-LAB`]),
);

export const PAGE_TITLES_JA = {
  '/': 'AIRONA-LAB',
  '/links': 'リンク - AIRONA-LAB',
  '/minigames': 'ゲーム一覧 - AIRONA-LAB',
  '/covers': '弾いてみた - AIRONA-LAB',
  '/equipments': '使用機材リスト - AIRONA-LAB',
  '/mcp': 'Minecraft Portfolio - AIRONA-LAB',
  '/ranking': 'ランキング - AIRONA-LAB',
  '/japan': '日本の47都道府県全部言えるかな？ - AIRONA-LAB',
  '/world': '世界の197カ国全部言えるかな？ - AIRONA-LAB',
  '/element': '周期表の元素全部言えるかな？ - AIRONA-LAB',
  '/monhan': 'モンハン歴代モンスター全部言えるかな？ - AIRONA-LAB',
  '/privacy-policy': 'プライバシーポリシー - AIRONA-LAB',
  '/tabbeast': 'TABbeast - AIRONA-LAB',
  '/tabbeast/contact': 'お問い合わせ - TABbeast',
  '/tabbeast/guide': 'ご利用の流れ - TABbeast',
  '/tabbeast/manual': 'マニュアル - TABbeast',
  '/mypage': 'マイページ - AIRONA-LAB',
  '/mypage/email': 'メールアドレス変更 - AIRONA-LAB',
  '/legal/terms': '利用規約 - AIRONA-LAB',
  '/legal/tokushoho': '特定商取引法に基づく表記 - AIRONA-LAB',
  ...PREFECTURE_TITLES_JA,
};

export const PAGE_TITLES_EN = {
  '/': 'AIRONA-LAB',
  '/links': 'Links - AIRONA-LAB',
  '/minigames': 'Games - AIRONA-LAB',
  '/covers': 'Covers - AIRONA-LAB',
  '/equipments': 'Gear List - AIRONA-LAB',
  '/mcp': 'Minecraft Portfolio - AIRONA-LAB',
  '/ranking': 'Rankings - AIRONA-LAB',
  '/japan': 'Can you name all 47 prefectures of Japan? - AIRONA-LAB',
  '/world': 'Can you name all 197 countries? - AIRONA-LAB',
  '/element': 'Can you name all periodic table elements? - AIRONA-LAB',
  '/monhan': 'Can you name all Monster Hunter monsters? - AIRONA-LAB',
  '/privacy-policy': 'Privacy Policy - AIRONA-LAB',
  '/tabbeast': 'TABbeast - AIRONA-LAB',
  '/tabbeast/contact': 'Contact - TABbeast',
  '/tabbeast/guide': 'Getting Started - TABbeast',
  '/tabbeast/manual': 'Manual - TABbeast',
  '/mypage': 'My Page - AIRONA-LAB',
  '/mypage/email': 'Change Email - AIRONA-LAB',
  '/legal/terms': 'Terms of Service - AIRONA-LAB',
  '/legal/tokushoho': 'Legal Notice - AIRONA-LAB',
  ...PREFECTURE_TITLES_JA,
};

export const PAGE_DESCRIPTIONS_JA = {
  '/': 'あいろなのホームページ。TABbeast、弾いてみた曲一覧、ゲームを公開しています。',
  '/tabbeast': '弾いてみた動画のためのTAB制作ソフト TABbeast。',
  '/covers': 'あいろなギターChの弾いてみた曲を、難易度やチューニング、アーティストから探せます。',
  '/minigames': '都道府県や周期表などの「全部言えるかな？」ゲーム一覧。',
  '/links': 'あいろなのYouTube、SNS、楽譜のリンク。',
};

/** @param {string} pathname */
export function stripLocalePrefix(pathname) {
  if (pathname === '/en') return '/';
  if (pathname.startsWith('/en/')) return pathname.slice(3) || '/';
  return pathname;
}

/** @param {string} pathname */
export function localeFromPathname(pathname) {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'ja';
}

/**
 * Google が動画の開始位置をパスにくっつけた URL を正規のページへ戻す。
 * 例: /tabbeast0:00 → /tabbeast
 * @param {string} pathname
 * @returns {string | null}
 */
export function malformedVideoPathRedirect(pathname) {
  const decoded = (() => {
    try {
      return decodeURIComponent(pathname);
    } catch {
      return pathname;
    }
  })();
  const match = decoded.match(/^(\/en)?\/tabbeast(\d{1,2}:\d{2}(?::\d{2})?)$/);
  if (!match) return null;
  return match[1] ? '/en/tabbeast' : '/tabbeast';
}

/** @param {string} pathname @param {'ja'|'en'} [locale] */
export function pageTitle(pathname, locale = localeFromPathname(pathname)) {
  const base = stripLocalePrefix(pathname);
  const titles = locale === 'en' ? PAGE_TITLES_EN : PAGE_TITLES_JA;
  return titles[base] ?? 'AIRONA-LAB';
}

/** @param {string} pathname */
export function pageDescription(pathname) {
  const base = stripLocalePrefix(pathname);
  return PAGE_DESCRIPTIONS_JA[base] ?? PAGE_DESCRIPTIONS_JA['/'];
}

export function sitemapPaths() {
  return Object.keys(PAGE_TITLES_JA).filter(
    (path) => path !== '/mypage' && path !== '/mypage/email',
  );
}
