import { useEffect, useMemo, useState } from 'react';

const DIFFICULTIES = [
  { key: 'nyumon', label: '★☆☆☆☆ 入門' },
  { key: 'shokyu', label: '★★☆☆☆ 初級' },
  { key: 'chukyu', label: '★★★☆☆ 中級' },
  { key: 'chujokyu', label: '★★★★☆ 中上級' },
  { key: 'jokyu', label: '★★★★★ 上級' },
];

const TUNINGS = [
  { key: 'regular', label: 'レギュラー' },
  { key: 'half', label: '半音下げ' },
  { key: 'other', label: 'その他' },
];

const SORTS = [
  { key: 'date-desc', label: '投稿が新しい順' },
  { key: 'date-asc', label: '投稿が古い順' },
  { key: 'views-desc', label: '再生数が多い順' },
  { key: 'views-asc', label: '再生数が少ない順' },
  { key: 'difficulty-desc', label: '難易度が高い順' },
  { key: 'difficulty-asc', label: '難易度が低い順' },
  { key: 'likes-desc', label: '高評価順' },
];

const PAGE_SIZE = 20;

const DIFFICULTY_LABEL = Object.fromEntries(DIFFICULTIES.map((item) => [item.key, item.label]));
const TUNING_LABEL = Object.fromEntries(TUNINGS.map((item) => [item.key, item.label]));

function classifyTuning(cover) {
  if (cover.tuningGroup === 'regular' || cover.tuningGroup === 'half' || cover.tuningGroup === 'other') {
    return cover.tuningGroup;
  }
  const text = String(cover.tuning || '');
  const hasHalf = /半音下げ|半音下がり|half[-\s]?step|E♭|Ebチューニング/i.test(text);
  const hasRegular = /レギュラー|regular\s*tuning|standard\s*tuning|EADGBE/i.test(text);
  const hasOther = /全音下げ|一音下げ|1音下げ|ドロップ|drop\s*[dD]|DADGAD|オープン/i.test(text);
  if ((hasHalf && hasRegular) || (hasRegular && hasOther) || (hasHalf && hasOther)) return 'other';
  if (hasHalf) return 'half';
  if (hasOther) return 'other';
  if (hasRegular) return 'regular';
  return 'other';
}

function formatCount(value) {
  if (value == null) return '—';
  return Number(value).toLocaleString('ja-JP');
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('ja-JP');
}

function publishedTime(cover) {
  if (!cover.publishedAt) return null;
  const time = Date.parse(cover.publishedAt);
  return Number.isNaN(time) ? null : time;
}

function compareNullableTime(aTime, bTime, direction) {
  if (aTime == null && bTime != null) return 1;
  if (aTime != null && bTime == null) return -1;
  if (aTime == null && bTime == null) return 0;
  return direction === 'asc' ? aTime - bTime : bTime - aTime;
}

function compareCovers(a, b, sortKey) {
  if (sortKey === 'views-asc') {
    if (a.viewCount !== b.viewCount) return a.viewCount - b.viewCount;
  } else if (sortKey === 'date-desc' || sortKey === 'date-asc') {
    const dateCmp = compareNullableTime(
      publishedTime(a),
      publishedTime(b),
      sortKey === 'date-asc' ? 'asc' : 'desc',
    );
    if (dateCmp !== 0) return dateCmp;
  } else if (sortKey === 'difficulty-desc' || sortKey === 'difficulty-asc') {
    const aRank = a.difficultyRank || 0;
    const bRank = b.difficultyRank || 0;
    if (aRank !== bRank) return sortKey === 'difficulty-asc' ? aRank - bRank : bRank - aRank;
    if (b.viewCount !== a.viewCount) return b.viewCount - a.viewCount;
  } else if (sortKey === 'likes-desc') {
    const aLike = a.likeCount;
    const bLike = b.likeCount;
    if (aLike == null && bLike != null) return 1;
    if (aLike != null && bLike == null) return -1;
    if (aLike != null && bLike != null && bLike !== aLike) return bLike - aLike;
  } else if (b.viewCount !== a.viewCount) {
    return b.viewCount - a.viewCount;
  }
  return String(a.song || a.title).localeCompare(String(b.song || b.title), 'ja');
}

const Covers = () => {
  const [covers, setCovers] = useState([]);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [keyword, setKeyword] = useState('');
  const [difficulties, setDifficulties] = useState([]);
  const [tunings, setTunings] = useState([]);
  const [artists, setArtists] = useState([]);
  const [sortKey, setSortKey] = useState('date-desc');
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/covers.json')
      .then((response) => {
        if (!response.ok) throw new Error('カタログを読み込めませんでした');
        return response.json();
      })
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : data?.covers;
        setCovers(Array.isArray(list) ? list : []);
        setUpdatedAt(Array.isArray(data) ? null : data?.updatedAt || null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'カタログを読み込めませんでした');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const artistOptions = useMemo(() => {
    const counts = new Map();
    for (const cover of covers) {
      const name = cover.artist || '不明';
      counts.set(name, (counts.get(name) || 0) + 1);
    }
    return [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'ja'));
  }, [covers]);

  const filtered = useMemo(() => {
    const query = keyword.trim().toLowerCase();
    return covers
      .filter((cover) => {
        if (query) {
          const haystack = `${cover.song || ''} ${cover.artist || ''} ${cover.title || ''}`.toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        if (difficulties.length > 0 && !difficulties.includes(cover.difficulty)) return false;
        if (tunings.length > 0 && !tunings.includes(classifyTuning(cover))) return false;
        if (artists.length > 0 && !artists.includes(cover.artist || '不明')) return false;
        return true;
      })
      .sort((a, b) => compareCovers(a, b, sortKey));
  }, [covers, keyword, difficulties, tunings, artists, sortKey]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const toggleValue = (list, value, setter) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
    setPage(1);
  };

  const goToPage = (nextPage) => {
    setPage(Math.min(pageCount, Math.max(1, nextPage)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeFilterCount = difficulties.length + tunings.length + artists.length;
  const sortLabel = SORTS.find((item) => item.key === sortKey)?.label || '並び替え';

  useEffect(() => {
    if (!filtersOpen) return undefined;
    const media = window.matchMedia('(max-width: 1023px)');
    const applyLock = () => {
      const lock = media.matches;
      document.body.style.overflow = lock ? 'hidden' : '';
      document.body.classList.toggle('covers-filters-open', lock);
    };
    applyLock();
    media.addEventListener('change', applyLock);
    return () => {
      media.removeEventListener('change', applyLock);
      document.body.style.overflow = '';
      document.body.classList.remove('covers-filters-open');
    };
  }, [filtersOpen]);

  const renderFilterToggle = () => (
    <button
      type="button"
      className="flex w-full items-center justify-between gap-3 border border-[#161513]/20 bg-[#f7f4ec] px-3 py-2.5 text-left"
      aria-expanded={filtersOpen}
      aria-controls="covers-filters"
      onClick={() => setFiltersOpen((open) => !open)}
    >
      <span>
        <span className="block text-[12px] font-bold tracking-[0.16em] text-[#8a8478]">並び替え・絞り込み</span>
        <span className="mt-1 block text-[13px] text-[#4d4942]">
          {sortLabel}
          {activeFilterCount > 0 ? ` ／ 絞り込み ${activeFilterCount}件` : ''}
        </span>
      </span>
      <span className="shrink-0 text-[18px] leading-none text-[#4d4942]" aria-hidden="true">
        {filtersOpen ? '−' : '+'}
      </span>
    </button>
  );

  return (
    <main className="flex flex-col py-6 md:py-10">
      <header className="flex flex-col gap-4 border-b border-[#161513]/15 pb-7 md:flex-row md:items-end md:justify-between md:pb-8">
        <div className="shrink-0">
          <p className="text-[12px] font-medium tracking-[0.28em] text-[#8a8478] md:text-[13px]">
            COVERS
          </p>
          <h1 className="mt-2 text-[32px] font-black leading-none tracking-[-0.04em] whitespace-nowrap md:text-[48px]">
            弾いてみた曲一覧
          </h1>
        </div>
        <div>

          
          <p className="min-w-0 text-[15px] leading-relaxed break-keep text-[#4d4942] md:text-right">
          <a href="https://www.youtube.com/@AironA" className="text-[#4d4942] hover:text-[#161513]">あいろなギターCh </a>
            の弾いてみた曲を、難易度やチューニング、アーティストから探せます
          </p>
        </div>
      </header>

      <section className="grid gap-6 border-b border-[#161513]/12 py-6 lg:grid-cols-[minmax(0,1fr)_220px] lg:items-end">
        <label className="block">
          <span className="mb-2 block text-[12px] font-bold tracking-[0.16em] text-[#8a8478]">キーワード</span>
          <input
            type="search"
            value={keyword}
            onChange={(event) => {
              setKeyword(event.target.value);
              setPage(1);
            }}
            placeholder="曲名、アーティスト、タイトル"
            className="w-full border border-[#161513]/18 bg-[#f7f4ec] px-3 py-2.5 text-[15px] outline-none focus:border-[#161513]"
          />
        </label>
        <label className="hidden lg:block">
          <span className="mb-2 block text-[12px] font-bold tracking-[0.16em] text-[#8a8478]">並び替え</span>
          <select
            value={sortKey}
            onChange={(event) => {
              setSortKey(event.target.value);
              setPage(1);
            }}
            className="w-full border border-[#161513]/18 bg-[#f7f4ec] px-3 py-2.5 text-[15px] outline-none focus:border-[#161513]"
          >
            {SORTS.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      {!filtersOpen ? (
        <div className="sticky top-16 z-30 -mx-6 bg-lab-bg px-6 py-2 lg:hidden">
          {renderFilterToggle()}
        </div>
      ) : null}

      <section className="grid gap-8 py-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside
          className={`${
            filtersOpen
              ? 'fixed inset-x-0 top-16 bottom-0 z-[45] flex flex-col bg-lab-bg'
              : 'hidden'
          } lg:sticky lg:top-20 lg:z-auto lg:flex lg:max-h-[calc(100dvh-6rem)] lg:flex-col lg:gap-6 lg:self-start lg:overflow-hidden lg:bg-transparent`}
        >
          <div className="shrink-0 border-b border-[#161513]/12 px-6 py-2 lg:hidden">
            {renderFilterToggle()}
          </div>
          <div
            id="covers-filters"
            className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-6 py-4 lg:flex lg:overflow-hidden lg:px-0 lg:py-0"
          >
          <label className="block lg:hidden">
            <span className="mb-2 block text-[12px] font-bold tracking-[0.16em] text-[#8a8478]">並び替え</span>
            <select
              value={sortKey}
              onChange={(event) => {
                setSortKey(event.target.value);
                setPage(1);
              }}
              className="w-full border border-[#161513]/18 bg-[#f7f4ec] px-3 py-2.5 text-[15px] outline-none focus:border-[#161513]"
            >
              {SORTS.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <div>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-[12px] font-bold tracking-[0.16em] text-[#8a8478]">難易度</h2>
              {difficulties.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setDifficulties([]);
                    setPage(1);
                  }}
                  className="text-[12px] text-[#4d4942] hover:text-[#161513]"
                >
                  クリア
                </button>
              ) : null}
            </div>
            <ul className="space-y-2 pl-1">
              {DIFFICULTIES.map((item) => (
                <li key={item.key}>
                  <label className="flex cursor-pointer items-center gap-2 text-[14px]">
                    <input
                      type="checkbox"
                      checked={difficulties.includes(item.key)}
                      onChange={() => toggleValue(difficulties, item.key, setDifficulties)}
                    />
                    {item.label}
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-[12px] font-bold tracking-[0.16em] text-[#8a8478]">チューニング</h2>
              {tunings.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setTunings([]);
                    setPage(1);
                  }}
                  className="text-[12px] text-[#4d4942] hover:text-[#161513]"
                >
                  クリア
                </button>
              ) : null}
            </div>
            <ul className="space-y-2 pl-1">
              {TUNINGS.map((item) => (
                <li key={item.key}>
                  <label className="flex cursor-pointer items-center gap-2 text-[14px]">
                    <input
                      type="checkbox"
                      checked={tunings.includes(item.key)}
                      onChange={() => toggleValue(tunings, item.key, setTunings)}
                    />
                    {item.label}
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex min-h-0 flex-col lg:flex-1">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-[12px] font-bold tracking-[0.16em] text-[#8a8478]">アーティスト</h2>
              {artists.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setArtists([]);
                    setPage(1);
                  }}
                  className="text-[12px] text-[#4d4942] hover:text-[#161513]"
                >
                  クリア
                </button>
              ) : null}
            </div>
            <ul className="space-y-2 overflow-x-hidden py-0.5 pl-1 pr-3 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
              {artistOptions.map((item) => (
                <li key={item.name}>
                  <label className="flex cursor-pointer items-center gap-2 text-[14px]">
                    <input
                      type="checkbox"
                      className="shrink-0"
                      checked={artists.includes(item.name)}
                      onChange={() => toggleValue(artists, item.name, setArtists)}
                    />
                    <span className="min-w-0 flex-1 truncate" title={item.name}>{item.name}</span>
                    <span className="shrink-0 font-mono text-[12px] text-[#8a8478]">{item.count}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
          </div>
        </aside>

        <div>
          <div className="mb-4 flex items-end justify-between gap-3">
            <p className="text-[14px] text-[#4d4942]">
              {loading
                ? '読み込み中…'
                : filtered.length === 0
                  ? '0曲'
                  : `${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, filtered.length)} / ${filtered.length}曲`}
            </p>
            {updatedAt ? (
              <p className="text-[12px] text-[#8a8478]">
                更新 {new Date(updatedAt).toLocaleString('ja-JP')}
              </p>
            ) : null}
          </div>

          {error ? (
            <p className="border border-[#161513]/12 bg-[#f7f4ec] px-4 py-6 text-[14px] text-[#4d4942]">{error}</p>
          ) : null}

          {!loading && !error && covers.length === 0 ? (
            <p className="border border-[#161513]/12 bg-[#f7f4ec] px-4 py-6 text-[14px] text-[#4d4942]">
              同期データがまだありません。
            </p>
          ) : null}

          {!loading && !error && covers.length > 0 && filtered.length === 0 ? (
            <p className="border border-[#161513]/12 bg-[#f7f4ec] px-4 py-6 text-[14px] text-[#4d4942]">
              条件に合う楽曲がありません。
            </p>
          ) : null}

          <ul className="divide-y divide-[#161513]/12 border-y border-[#161513]/12">
            {pageItems.map((cover) => (
              <li key={cover.videoId} className="grid gap-4 py-4 md:grid-cols-[208px_minmax(0,1fr)] md:items-center">
                <a
                  href={cover.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block overflow-hidden bg-[#ddd8cc]"
                >
                  <img
                    src={cover.thumbnailUrl}
                    alt=""
                    className="aspect-video h-full w-full object-cover"
                  />
                </a>
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-[#8a8478]">
                    {DIFFICULTY_LABEL[cover.difficulty] || cover.difficulty}
                    {` ／ ${TUNING_LABEL[classifyTuning(cover)]}`}
                  </p>
                  <h2 className="mt-1 text-[18px] font-black tracking-tight md:text-[20px]">
                    {cover.song || cover.title}
                  </h2>
                  <p className="mt-1 text-[14px] text-[#4d4942]">{cover.artist || '不明'}</p>
                  <p className="mt-2 text-[13px] text-[#8a8478]">
                    投稿 {formatDate(cover.publishedAt)}
                    {' ／ '}
                    再生 {formatCount(cover.viewCount)}
                    {' ／ '}
                    高評価 {formatCount(cover.likeCount)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a
                      href={cover.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 border border-[#161513]/20 bg-[#f7f4ec] px-3 py-1.5 text-[13px] font-medium hover:border-[#161513]"
                    >
                      YouTube
                      <img src="/thumbnail/external-link.svg" alt="" className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={cover.sheetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 border border-[#161513]/20 bg-[#f7f4ec] px-3 py-1.5 text-[13px] font-medium hover:border-[#161513]"
                    >
                      楽譜DL
                      <img src="/thumbnail/external-link.svg" alt="" className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {filtered.length > PAGE_SIZE ? (
            <nav className="mt-6 flex flex-wrap items-center justify-center gap-2" aria-label="ページ切り替え">
              <button
                type="button"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage <= 1}
                className="border border-[#161513]/20 bg-[#f7f4ec] px-3 py-1.5 text-[13px] font-medium disabled:opacity-40"
              >
                前へ
              </button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => goToPage(pageNumber)}
                  aria-current={pageNumber === currentPage ? 'page' : undefined}
                  className={`min-w-9 border px-2.5 py-1.5 text-[13px] font-medium ${
                    pageNumber === currentPage
                      ? 'border-[#161513] bg-[#161513] text-[#f7f4ec]'
                      : 'border-[#161513]/20 bg-[#f7f4ec]'
                  }`}
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage >= pageCount}
                className="border border-[#161513]/20 bg-[#f7f4ec] px-3 py-1.5 text-[13px] font-medium disabled:opacity-40"
              >
                次へ
              </button>
            </nav>
          ) : null}
        </div>
      </section>
    </main>
  );
};

export default Covers;
