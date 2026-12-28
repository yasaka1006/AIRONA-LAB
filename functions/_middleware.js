import {
  localeFromPathname,
  malformedVideoPathRedirect,
  pageDescription,
  pageTitle,
  sitemapPaths,
  stripLocalePrefix,
} from './_lib/pageMeta.js';

const SITE_ORIGIN = 'https://airona-lab.com';

const SECURITY_HEADERS = {
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

const AD_HOSTS = 'https://*.googlesyndication.com https://*.doubleclick.net https://*.adtrafficquality.google';

// AdSense は読み込み先のドメインが固定でないため、許可リストではなく nonce と strict-dynamic で許可する
function contentSecurityPolicy(nonce) {
  return [
    "default-src 'self'",
    `script-src 'nonce-${nonce}' 'strict-dynamic' 'self' https: 'unsafe-inline'`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: https:",
    `connect-src 'self' https://accounts.google.com https://*.google.com https://api.stripe.com https://csi.gstatic.com ${AD_HOSTS}`,
    `frame-src https://www.youtube.com https://www.youtube-nocookie.com https://js.stripe.com https://hooks.stripe.com https://www.google.com ${AD_HOSTS}`,
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self' https://accounts.google.com https://checkout.stripe.com",
  ].join('; ');
}

function createNonce() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}

function applyNonce(html, nonce) {
  return html
    .replace(/<script\b/g, `<script nonce="${nonce}"`)
    .replace(/<link rel="modulepreload"/g, `<link rel="modulepreload" nonce="${nonce}"`);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function isStaticAsset(pathname) {
  return /\.[a-zA-Z0-9]+$/.test(pathname) && !pathname.endsWith('.html');
}

function canonicalPath(pathname) {
  if (pathname.length > 1 && pathname.endsWith('/')) return pathname.slice(0, -1);
  return pathname || '/';
}

function sitemapXml() {
  const urls = sitemapPaths()
    .map((path) => `  <url><loc>${SITE_ORIGIN}${path === '/' ? '/' : path}</loc></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function tabbeastJsonLd() {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: 'TAB譜ソフトを作ったのでご紹介【TABbeast】',
    description: '弾いてみた動画のためのTAB制作ソフト TABbeast の紹介動画です。',
    thumbnailUrl: 'https://i.ytimg.com/vi/etUy39hHyPE/hqdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/etUy39hHyPE',
    uploadDate: '2026-10-12',
    url: `${SITE_ORIGIN}/tabbeast`,
  });
}

function applyHtmlMeta(html, pathname) {
  const locale = localeFromPathname(pathname);
  const title = escapeHtml(pageTitle(pathname, locale));
  const description = escapeHtml(pageDescription(pathname));
  const canonical = `${SITE_ORIGIN}${canonicalPath(pathname) === '/' ? '/' : canonicalPath(pathname)}`;
  const lang = locale === 'en' ? 'en' : 'ja';

  let next = html.replace(/<html\s+lang="[^"]*"/, `<html lang="${lang}"`);
  next = next.replace(/<title>.*?<\/title>/, `<title>${title}</title>`);

  const descriptionTag = `<meta name="description" content="${description}" />`;
  if (/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/.test(next)) {
    next = next.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, descriptionTag);
  } else {
    next = next.replace('</head>', `    ${descriptionTag}\n  </head>`);
  }

  const canonicalTag = `<link rel="canonical" href="${canonical}" />`;
  if (/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/.test(next)) {
    next = next.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, canonicalTag);
  } else {
    next = next.replace('</head>', `    ${canonicalTag}\n  </head>`);
  }

  const extras = [
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:type" content="website" />`,
  ];

  if (stripLocalePrefix(canonicalPath(pathname)) === '/tabbeast') {
    extras.push(`<script type="application/ld+json">${tabbeastJsonLd()}</script>`);
  }

  if (next.includes('</head>')) {
    next = next.replace('</head>', `    ${extras.join('\n    ')}\n  </head>`);
  }
  return next;
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const { pathname } = url;

  if (pathname === '/sitemap.xml') {
    return new Response(sitemapXml(), {
      headers: {
        'content-type': 'application/xml; charset=utf-8',
        'cache-control': 'public, max-age=3600',
      },
    });
  }

  if (pathname === '/robots.txt') {
    return new Response(`User-agent: *\nAllow: /\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`, {
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'public, max-age=3600',
      },
    });
  }

  const redirectTo = malformedVideoPathRedirect(pathname);
  if (redirectTo) {
    return Response.redirect(new URL(redirectTo + url.search + url.hash, url.origin), 301);
  }

  if (
    context.request.method !== 'GET' && context.request.method !== 'HEAD'
    || pathname.startsWith('/api/')
    || pathname === '/app'
    || pathname.startsWith('/app/')
    || isStaticAsset(pathname)
  ) {
    return context.next();
  }

  const assetResponse = await context.env.ASSETS.fetch(new URL('/index.html', url.origin));
  const nonce = createNonce();
  const html = applyNonce(applyHtmlMeta(await assetResponse.text(), canonicalPath(pathname)), nonce);
  const headers = new Headers(assetResponse.headers);
  headers.set('content-type', 'text/html; charset=utf-8');
  headers.set('cache-control', 'public, max-age=0, must-revalidate');
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(key, value);
  }
  headers.set('Content-Security-Policy', contentSecurityPolicy(nonce));

  return new Response(html, {
    status: 200,
    headers,
  });
}
