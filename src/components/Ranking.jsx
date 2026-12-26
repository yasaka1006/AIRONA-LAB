import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import prefectures from './minigames/data/index.json';

const MOCK_RANKINGS = [
  { id: 1, gameid: 'element', user: 'テストユーザー1', cleartime: 300, data: '2024-01-01 12:00:00' },
  { id: 2, gameid: 'element', user: 'テストユーザー2', cleartime: 450, data: '2024-01-02 12:00:00' },
  { id: 3, gameid: 'tokyo', user: 'テストユーザー3', cleartime: 600, data: '2024-01-03 12:00:00' },
];

function rankingRequestUrl(apiUrl, gameid) {
  const isAbsolute = /^https?:\/\//i.test(apiUrl);
  const url = new URL(apiUrl, window.location.origin);
  url.searchParams.set('gameid', gameid);
  return isAbsolute ? url.toString() : `${url.pathname}${url.search}`;
}

const Ranking = () => {
  const [searchParams] = useSearchParams();
  const urlGameId = searchParams.get('gameid');

  const [rankings, setRankings] = useState([]);
  const [selectedGameId, setSelectedGameId] = useState(urlGameId || 'element');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const requestSeq = useRef(0);

  const gameNames = {
    element: '周期表クイズ',
    monhan: 'モンハンモンスタークイズ',
    world: '世界の197カ国クイズ',
    japan: '日本の47都道府県クイズ',
    ...Object.fromEntries(prefectures.map((pref) => [pref.slug, `${pref.name}の市区町村クイズ`])),
  };

  const getGameName = (gameid) => gameNames[gameid] || gameid;
  const rankingList = Object.keys(gameNames);

  const fetchRankings = useCallback(async (gameid) => {
    const seq = ++requestSeq.current;
    try {
      setLoading(true);
      setError(null);
      const apiUrl = import.meta.env.VITE_RANKING_API_URL || '/api/ranking';
      const response = await fetch(rankingRequestUrl(apiUrl, gameid));
      if (seq !== requestSeq.current) return;

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.warn('APIがJSONを返しませんでした。開発用モックデータを使用します。');
        setRankings(MOCK_RANKINGS.filter((row) => row.gameid === gameid));
        return;
      }

      if (!response.ok) {
        throw new Error('ランキングの取得に失敗しました');
      }

      const data = await response.json();
      if (seq !== requestSeq.current) return;
      setRankings(Array.isArray(data) ? data : []);
    } catch (err) {
      if (seq !== requestSeq.current) return;
      console.error('Error fetching rankings:', err);
      if (import.meta.env.DEV) {
        setRankings(MOCK_RANKINGS.filter((row) => row.gameid === gameid));
        setError(null);
      } else {
        setError(err.message);
      }
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (urlGameId) {
      setSelectedGameId(urlGameId);
    }
  }, [urlGameId]);

  useEffect(() => {
    fetchRankings(selectedGameId);
  }, [selectedGameId, fetchRankings]);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  return (
    <main className="flex flex-col py-6 md:py-10">
      <header className="flex flex-col gap-4 border-b border-[#161513]/15 pb-7 md:flex-row md:items-end md:justify-between md:pb-8">
        <div>
          <p className="text-[12px] font-medium tracking-[0.28em] text-[#8a8478] md:text-[13px]">
            RANKING
          </p>
          <h1 className="mt-2 text-[32px] font-black leading-none tracking-[-0.04em] md:text-[48px]">
            クリアタイム
          </h1>
        </div>
        <select
          value={selectedGameId}
          onChange={(e) => setSelectedGameId(e.target.value)}
          className="w-full max-w-xs border border-[#161513]/20 bg-[#f7f4ec] px-3 py-2 text-[14px] text-[#161513] md:text-[15px]"
        >
          {rankingList.map((gameid) => (
            <option key={gameid} value={gameid}>
              {getGameName(gameid)}
            </option>
          ))}
        </select>
      </header>

      {loading ? (
        <p className="py-16 text-center text-[16px] font-medium text-[#4d4942]">Loading...</p>
      ) : error ? (
        <p className="py-16 text-center text-[16px] font-medium text-red-700">{error}</p>
      ) : rankings.length === 0 ? (
        <p className="py-16 text-center text-[15px] text-[#4d4942]">まだランキングデータがありません</p>
      ) : (
        <ol className="divide-y divide-[#161513]/12 border-b border-[#161513]/12">
          {rankings.map((ranking, index) => (
            <li
              key={ranking.id}
              className="grid grid-cols-[48px_1fr_auto] items-baseline gap-3 py-4 md:grid-cols-[64px_1fr_140px_110px] md:gap-6 md:py-5"
            >
              <span className="font-mono text-[13px] text-[#8a8478] md:text-[14px]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="truncate text-[16px] font-medium md:text-[18px]" title={ranking.user}>
                {ranking.user}
              </span>
              <span className="font-mono text-[15px] md:text-right md:text-[16px]">
                {formatTime(ranking.cleartime)}
              </span>
              <span className="col-start-2 text-[12px] text-[#8a8478] md:col-start-auto md:text-right md:text-[13px]">
                {formatDate(ranking.data)}
              </span>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-8">
        <button
          type="button"
          onClick={() => fetchRankings(selectedGameId)}
          className="border border-[#161513] bg-[#161513] px-5 py-2 text-[14px] text-[#f7f4ec] hover:bg-[#2a2824]"
        >
          更新
        </button>
      </div>
    </main>
  );
};

export default Ranking;
