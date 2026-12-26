import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import prefectures from './minigames/data/index.json';
import worldSvg from './minigames/maps/world.svg?raw';
import japanSvg from './minigames/maps/japan.svg?raw';

const prefMapLoaders = import.meta.glob('./minigames/maps/*.svg', { query: '?raw', import: 'default' });

const REGION_LABELS = {
  hokkaido: '北海道',
  tohoku: '東北地方',
  kanto: '関東地方',
  chubu: '中部地方',
  kinki: '近畿地方',
  chugoku: '中国地方',
  shikoku: '四国地方',
  kyushu: '九州・沖縄',
};

const featuredGames = [
  {
    to: '/world',
    title: '世界の197カ国全部言えるかな？',
    thumb: 'world',
  },
  {
    to: '/japan',
    title: '日本の47都道府県全部言えるかな？',
    thumb: 'japan',
  },
  {
    to: '/monhan',
    title: 'モンハン歴代モンスター全部言えるかな？',
    src: '/thumbnail/monhan.png',
  },
  {
    to: '/element',
    title: '周期表の元素全部言えるかな？',
    src: '/thumbnail/element.png',
  },
];

const prefByName = new Map(prefectures.map((pref) => [pref.name, pref]));

function uniquifySvgIds(markup, prefix) {
  return markup
    .replace(/\sid="([^"]+)"/g, ` id="${prefix}-$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${prefix}-$1)`)
    .replace(/(?:xlink:)?href="#([^"]+)"/g, (match, id) => match.replace(`#${id}`, `#${prefix}-${id}`));
}

function MapThumb({ markup, prefix, className, fit = 'meet' }) {
  const html = useMemo(() => {
    const unique = uniquifySvgIds(markup, prefix);
    return unique.replace(/<svg\b([^>]*)>/, (_, attrs) => {
      const cleaned = attrs.replace(/\spreserveAspectRatio="[^"]*"/, '');
      return `<svg${cleaned} preserveAspectRatio="xMidYMid ${fit}">`;
    });
  }, [fit, markup, prefix]);
  return (
    <div
      className={`game-map-thumb game-map-thumb--${prefix.replace('thumb-', '')} ${className || ''}`}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function PrefMapThumb({ slug }) {
  const hostRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [markup, setMarkup] = useState('');

  useEffect(() => {
    setShouldLoad(false);
    setMarkup('');
  }, [slug]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px' },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, [slug]);

  useEffect(() => {
    if (!shouldLoad) return undefined;
    const loader = prefMapLoaders[`./minigames/maps/${slug}.svg`];
    if (!loader) return undefined;
    let cancelled = false;
    loader().then((mod) => {
      if (!cancelled) setMarkup(typeof mod === 'string' ? mod : mod.default);
    });
    return () => {
      cancelled = true;
    };
  }, [shouldLoad, slug]);

  const html = useMemo(
    () => (markup ? uniquifySvgIds(markup, `pref-${slug}`) : ''),
    [markup, slug],
  );

  return (
    <div
      ref={hostRef}
      className="pref-map-thumb h-full w-full"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

const REGION_ORDER = Object.keys(REGION_LABELS);

function PrefRegionList({ prefsByRegion, hoveredSlug, onHover, onLeave }) {
  const leaveIfOutside = (event) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    onLeave();
  };

  return (
    <div
      className="flex flex-col gap-5 md:gap-6"
      onMouseLeave={leaveIfOutside}
      onBlur={leaveIfOutside}
    >
      {prefsByRegion.map(({ region, prefs }) => (
        <div key={region}>
          <h3 className="text-[15px] font-black tracking-tight md:text-[17px]">
            {REGION_LABELS[region]}（{prefs.length}）
          </h3>
          <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[14px] leading-relaxed md:text-[15px]">
            {prefs.map((pref) => (
              <Link
                key={pref.slug}
                to={`/${pref.slug}`}
                onMouseEnter={() => onHover(pref.slug)}
                onFocus={() => onHover(pref.slug)}
                className={`transition-colors hover:text-[#3b82f6] ${
                  hoveredSlug === pref.slug ? 'text-[#3b82f6]' : 'text-[#4d4942]'
                }`}
              >
                {pref.name}
              </Link>
            ))}
          </p>
        </div>
      ))}
    </div>
  );
}

function JapanPrefMap({ hoveredSlug, onHover, onLeave }) {
  const hostRef = useRef(null);
  const tipRef = useRef(null);
  const navigate = useNavigate();
  const html = useMemo(
    () => uniquifySvgIds(japanSvg, 'japan-picker').replace(/viewBox="[^"]+"/, 'viewBox="290 -12 680 740"'),
    [],
  );
  const onHoverRef = useRef(onHover);
  const onLeaveRef = useRef(onLeave);
  onHoverRef.current = onHover;
  onLeaveRef.current = onLeave;

  const paintHot = (slug) => {
    const host = hostRef.current;
    if (!host) return;
    host.querySelectorAll('#japan-picker-group > g').forEach((group) => {
      const name = group.querySelector('text')?.textContent.trim();
      const pref = name ? prefByName.get(name) : null;
      group.classList.toggle('is-hot', Boolean(pref && pref.slug === slug));
    });
  };

  const moveTip = (x, y, name) => {
    const tip = tipRef.current;
    if (!tip) return;
    const nameNode = tip.querySelector('.japan-pref-cursor-tip-name');
    if (nameNode) nameNode.textContent = name;
    tip.style.left = `${x + 14}px`;
    tip.style.top = `${y - 52}px`;
    tip.hidden = false;
  };

  const hideTip = () => {
    if (tipRef.current) tipRef.current.hidden = true;
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    host.innerHTML = html;

    const groupFromEvent = (event) => {
      const group = event.target.closest?.('#japan-picker-group > g');
      if (!group) return null;
      const name = group.querySelector('text')?.textContent.trim();
      return name ? prefByName.get(name) : null;
    };

    const handleOver = (event) => {
      const pref = groupFromEvent(event);
      if (!pref) return;
      paintHot(pref.slug);
      onHoverRef.current(pref.slug);
      moveTip(event.clientX, event.clientY, pref.name);
    };
    const handleMove = (event) => {
      const pref = groupFromEvent(event);
      if (!pref) return;
      paintHot(pref.slug);
      onHoverRef.current(pref.slug);
      moveTip(event.clientX, event.clientY, pref.name);
    };
    const handleOut = (event) => {
      const next = event.relatedTarget;
      if (next && host.contains(next) && groupFromEvent({ target: next })) return;
      paintHot('');
      hideTip();
      onLeaveRef.current();
    };
    const handleClick = (event) => {
      const pref = groupFromEvent(event);
      if (pref) navigate(`/${pref.slug}`);
    };

    host.addEventListener('pointerover', handleOver);
    host.addEventListener('pointermove', handleMove);
    host.addEventListener('pointerout', handleOut);
    host.addEventListener('click', handleClick);
    return () => {
      host.removeEventListener('pointerover', handleOver);
      host.removeEventListener('pointermove', handleMove);
      host.removeEventListener('pointerout', handleOut);
      host.removeEventListener('click', handleClick);
    };
  }, [html, navigate]);

  useEffect(() => {
    paintHot(hoveredSlug);
  }, [hoveredSlug]);

  return (
    <>
      <div
        ref={hostRef}
        className="japan-pref-map"
        role="img"
        aria-label="都道府県をクリックしてクイズへ移動する日本地図"
      />
      <div ref={tipRef} className="japan-pref-cursor-tip" hidden>
        <span className="japan-pref-cursor-tip-name" />
        <span>クリックで開始</span>
      </div>
    </>
  );
}

const Minigames = () => {
  const [hoveredSlug, setHoveredSlug] = useState('');
  const hoveredPref = prefectures.find((pref) => pref.slug === hoveredSlug) || null;
  const prefsByRegion = useMemo(
    () => REGION_ORDER.map((region) => ({
      region,
      prefs: prefectures.filter((pref) => pref.region === region),
    })),
    [],
  );

  return (
    <main className="flex flex-col py-6 md:py-10">
      <header className="flex flex-col gap-4 border-b border-[#161513]/15 pb-7 md:flex-row md:items-end md:justify-between md:pb-8">
        <div>
          <p className="text-[12px] font-medium tracking-[0.28em] text-[#8a8478] md:text-[13px]">
            GAME
          </p>
          <h1 className="mt-2 text-[32px] font-black leading-none tracking-[-0.04em] md:text-[48px]">
            ゲーム一覧
          </h1>
        </div>
        <Link
          to="/ranking"
          className="inline-flex shrink-0 items-center self-start bg-[#161513] px-3 py-1.5 text-[12px] font-bold tracking-wide text-[#f7f4ec] transition-colors hover:bg-[#2a2824] md:px-4 md:py-2 md:text-[13px]"
        >
          ランキングを見る
        </Link>
      </header>

      <section className="grid grid-cols-4 gap-2 py-8 md:gap-4">
        {featuredGames.map((game) => (
          <Link
            key={game.to}
            to={game.to}
            className="group flex min-w-0 flex-col border border-[#161513]/15 bg-[#f7f4ec] transition-colors hover:border-[#161513]/45"
          >
            <div className={`aspect-square overflow-hidden ${game.thumb ? 'bg-[#CAEEFB]' : 'bg-[#f8fafc]'}`}>
              {game.thumb === 'world' ? (
                <MapThumb markup={worldSvg} prefix="thumb-world" className="h-full w-full" />
              ) : game.thumb === 'japan' ? (
                <MapThumb markup={japanSvg} prefix="thumb-japan" className="h-full w-full" fit="slice" />
              ) : (
                <img
                  src={game.src}
                  alt=""
                  className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                />
              )}
            </div>
            <div className="flex flex-1 items-start px-2 py-2.5 md:px-3 md:py-3">
              <h2 className="text-[11px] font-black leading-snug tracking-tight md:text-[15px]">
                {game.title}
              </h2>
            </div>
          </Link>
        ))}
      </section>

      <section className="border-t border-[#161513]/12 pt-8 pb-10">
        <div className="mb-5">
          <p className="text-[12px] font-medium tracking-[0.22em] text-[#8a8478]">PREFECTURE QUIZ</p>
          <h2 className="mt-1 text-[22px] font-black tracking-tight md:text-[28px]">
            各都道府県の市区町村全部言えるかな？
          </h2>
        </div>

        <div className="flex flex-col gap-8 md:grid md:grid-cols-2 md:items-start md:gap-10">
          <div className="japan-pref-card relative mx-auto w-full border border-[#161513]/15 bg-[#CAEEFB] md:mx-0">
            <JapanPrefMap
              hoveredSlug={hoveredSlug}
              onHover={setHoveredSlug}
              onLeave={() => setHoveredSlug('')}
            />
            {hoveredPref ? (
              <div className="japan-pref-detail">
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#CAEEFB]">
                  <PrefMapThumb slug={hoveredPref.slug} />
                </div>
                <div className="japan-pref-detail-body">
                  <p className="japan-pref-detail-region tracking-[0.16em] text-[#8a8478]">
                    {REGION_LABELS[hoveredPref.region]}
                  </p>
                  <div className="japan-pref-detail-title mt-0.5">
                    <p className="japan-pref-detail-name font-black tracking-tight">
                      {hoveredPref.name}
                    </p>
                    <p className="japan-pref-detail-count font-mono text-[#4d4942]">
                      {hoveredPref.count}市区町村
                    </p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <PrefRegionList
            prefsByRegion={prefsByRegion}
            hoveredSlug={hoveredSlug}
            onHover={setHoveredSlug}
            onLeave={() => setHoveredSlug('')}
          />
        </div>
      </section>
    </main>
  );
};

export default Minigames;
