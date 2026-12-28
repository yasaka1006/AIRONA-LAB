import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import prefectures from '../minigames/data/index.json';
import { PrefMapThumb } from './PrefMapThumb';

const TOTAL = 10;

const otherGames = [
  { to: '/world', title: '世界の197カ国全部言えるかな？', src: '/thumbnail/world.png', sea: true },
  { to: '/japan', title: '日本の47都道府県全部言えるかな？', src: '/thumbnail/japan.png', sea: true },
  { to: '/monhan', title: 'モンハン歴代モンスター全部言えるかな？', src: '/thumbnail/monhan.png' },
  { to: '/element', title: '周期表の元素全部言えるかな？', src: '/thumbnail/element.png' },
];

const prefGames = prefectures.map((pref) => ({
  to: `/${pref.slug}`,
  title: pref.gameTitle,
  slug: pref.slug,
}));

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function pickGames(currentPath) {
  const others = otherGames.filter((game) => game.to !== currentPath);
  const prefs = shuffle(prefGames.filter((game) => game.to !== currentPath)).slice(0, TOTAL - others.length);
  return shuffle([...others, ...prefs]);
}

function ArrowButton({ direction, onClick, hidden }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction < 0 ? '前へ' : '次へ'}
      className={`absolute top-[calc(50%-1.5rem)] z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-md ring-1 ring-slate-200 transition hover:bg-slate-100 ${
        direction < 0 ? '-left-1 md:-left-3' : '-right-1 md:-right-3'
      } ${hidden ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d={direction < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

const RecommendedGames = ({ currentPath }) => {
  const [games] = useState(() => pickGames(currentPath));
  const trackRef = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const updateEdges = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const start = track.scrollLeft <= 4;
    const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    updateEdges();
    window.addEventListener('resize', updateEdges);
    return () => window.removeEventListener('resize', updateEdges);
  }, [updateEdges]);

  const scrollPage = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.9, behavior: 'smooth' });
  };

  return (
    <section className="bg-white mt-4 mb-4 py-5 px-2 md:px-5 rounded-xl shadow-lg">
      <div className="relative flex items-center justify-center">
        <h3 className="lg:text-xl text-md font-extrabold text-slate-800 text-center">おすすめ</h3>
        <Link
          to="/minigames"
          className="absolute right-1 inline-flex items-center border border-[#161513]/25 bg-[#f7f4ec] px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#161513] transition-colors hover:border-[#161513]/55 hover:bg-lab-bg md:right-0 md:px-3 md:py-1.5 md:text-[12px]"
        >
          すべて見る
        </Link>
      </div>
      <div className="relative mt-4">
        <ArrowButton direction={-1} onClick={() => scrollPage(-1)} hidden={edges.start} />
        <div
          ref={trackRef}
          onScroll={updateEdges}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-1 px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {games.map((game) => (
            <Link
              key={game.to}
              to={game.to}
              className="group flex w-[42%] shrink-0 snap-start flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition hover:border-slate-400 hover:shadow-md sm:w-[30%] md:w-[23%] lg:w-[18.5%]"
            >
              <div className={`aspect-[16/9] overflow-hidden ${game.slug || game.sea ? 'bg-[#CAEEFB]' : 'bg-[#f8fafc]'}`}>
                {game.slug ? (
                  <PrefMapThumb slug={game.slug} />
                ) : (
                  <img
                    src={game.src}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                )}
              </div>
              <p className="line-clamp-2 shrink-0 px-2 py-2 text-[11px] font-bold leading-snug text-slate-700 md:text-[13px]">
                {game.title}
              </p>
            </Link>
          ))}
        </div>
        <ArrowButton direction={1} onClick={() => scrollPage(1)} hidden={edges.end} />
      </div>
    </section>
  );
};

export default RecommendedGames;
