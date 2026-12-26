const SHOP_URL = 'https://www.mymusic5.com/ja/airona';

export const DIFFICULTY_META = {
  nyumon: { rank: 1, label: '入門' },
  shokyu: { rank: 2, label: '初級' },
  chukyu: { rank: 3, label: '中級' },
  chujokyu: { rank: 4, label: '中上級' },
  jokyu: { rank: 5, label: '上級' },
};

const DIFFICULTY_BY_LABEL = {
  入門: 'nyumon',
  初級: 'shokyu',
  中級: 'chukyu',
  中上級: 'chujokyu',
  上級: 'jokyu',
};

const EXCLUDE_TITLE = /TABbeast|一人称|手元|ソロ抜粋|ご紹介|#shorts/i;
const COVER_TITLE = /弾いてみた|Guitar Cover|ギターカバー|【TAB/i;

export function parseDifficulty(description) {
  const text = String(description || '');
  const match = text.match(/難易度\s*[：:]\s*(?:[★☆＊*\s]+)?(中上級|入門|初級|中級|上級)/);
  if (!match) return null;
  const key = DIFFICULTY_BY_LABEL[match[1]];
  if (!key) return null;
  return { difficulty: key, difficultyRank: DIFFICULTY_META[key].rank };
}

export function parseSheetId(description) {
  const text = String(description || '');
  const match = text.match(/mymusic5\.com\/applink\?[^ \n]*sheet_id=(\d+)/i)
    || text.match(/sheet_id=(\d+)/i);
  return match ? match[1] : null;
}

export function parseTuning(description) {
  const text = String(description || '');
  const named = text.match(/(レギュラー|半音下げ|全音下げ|一音下げ|ドロップD|Drop\s*D)\s*チューニング/i);
  if (named) return named[1].replace(/\s+/g, '');
  const labeled = text.match(/チューニング[はをが:：]?\s*([^\n!！。]+)/);
  if (!labeled) return null;
  return labeled[1].replace(/です$/, '').trim() || null;
}

export function classifyTuning(description, tuningText = '') {
  const text = `${description || ''}\n${tuningText || ''}`;
  const hasHalf = /半音下げ|半音下がり|half[-\s]?step|E♭|Ebチューニング/i.test(text);
  const hasRegular = /レギュラー|regular\s*tuning|standard\s*tuning|EADGBE/i.test(text);
  const hasOther = /全音下げ|一音下げ|1音下げ|ドロップ|drop\s*[dD]|DADGAD|オープン/i.test(text);

  if ((hasHalf && hasRegular) || (hasRegular && hasOther) || (hasHalf && hasOther)) return 'other';
  if (hasHalf) return 'half';
  if (hasOther) return 'other';
  if (hasRegular) return 'regular';
  return 'other';
}

export function isRegularCover(title, description) {
  if (!parseDifficulty(description)) return false;
  const name = String(title || '');
  if (EXCLUDE_TITLE.test(name)) return false;
  return COVER_TITLE.test(name);
}

function stripTitleDecorations(title) {
  return String(title || '')
    .replace(/【[^】]*】/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\/\s*Guitar Cover\s*$/i, '')
    .replace(/ギター\s*弾いてみた\s*$/u, '')
    .replace(/弾いてみた\s*$/u, '')
    .replace(/Guitar Cover\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSongArtistByDash(cleaned) {
  // 「曲名 - アーティスト」。曲名側の「 - 」は残し、最後の区切りで分ける。
  const spaced = /(?:\s+[-–—－−]\s*|\s*[-–—－−]\s+)/g;
  let last = null;
  let match;
  while ((match = spaced.exec(cleaned))) last = match;
  if (last) {
    const song = cleaned.slice(0, last.index).trim();
    const artist = cleaned.slice(last.index + last[0].length).replace(/\s*ギター\s*$/u, '').trim();
    if (song && artist) return { song, artist };
  }

  const fullwidth = cleaned.lastIndexOf('－');
  if (fullwidth > 0 && fullwidth < cleaned.length - 1) {
    const song = cleaned.slice(0, fullwidth).trim();
    const artist = cleaned.slice(fullwidth + 1).replace(/\s*ギター\s*$/u, '').trim();
    if (song && artist) return { song, artist };
  }

  return null;
}

export function parseSongArtist(title) {
  const cleaned = stripTitleDecorations(title);
  if (!cleaned) return { song: '', artist: '' };

  const dashed = splitSongArtistByDash(cleaned);
  if (dashed) return dashed;

  return { song: cleaned, artist: '' };
}

export function sheetUrlFromId(sheetId) {
  return sheetId ? `https://mymusic5.com/applink?sheet_id=${sheetId}` : SHOP_URL;
}

export function applyOverride(record, override) {
  if (!override) return record;
  if (override.exclude) return null;
  const next = { ...record };
  if (override.song != null) next.song = override.song;
  if (override.artist != null) next.artist = override.artist;
  if (override.sheetUrl != null) next.sheetUrl = override.sheetUrl;
  if (override.tuning != null) next.tuning = override.tuning;
  if (override.tuningGroup != null) next.tuningGroup = override.tuningGroup;
  if (override.difficulty && DIFFICULTY_META[override.difficulty]) {
    next.difficulty = override.difficulty;
    next.difficultyRank = DIFFICULTY_META[override.difficulty].rank;
  }
  return next;
}

export function buildCoverRecord(video) {
  const title = video?.snippet?.title || '';
  const description = video?.snippet?.description || '';
  const difficulty = parseDifficulty(description);
  if (!difficulty) return null;
  if (!isRegularCover(title, description)) return null;

  const { song, artist } = parseSongArtist(title);
  const sheetId = parseSheetId(description);
  const thumbs = video.snippet?.thumbnails || {};
  const thumbnailUrl = thumbs.medium?.url || thumbs.high?.url || thumbs.default?.url || '';
  const likeRaw = video.statistics?.likeCount;
  const viewRaw = video.statistics?.viewCount;

  const record = {
    videoId: video.id,
    title,
    song,
    artist,
    difficulty: difficulty.difficulty,
    difficultyRank: difficulty.difficultyRank,
    viewCount: viewRaw == null ? 0 : Number(viewRaw),
    likeCount: likeRaw == null || likeRaw === '' ? null : Number(likeRaw),
    publishedAt: video.snippet?.publishedAt || null,
    thumbnailUrl,
    youtubeUrl: `https://www.youtube.com/watch?v=${video.id}`,
    sheetUrl: sheetUrlFromId(sheetId),
    tuningGroup: classifyTuning(description),
  };

  const tuning = parseTuning(description);
  if (tuning) record.tuning = tuning;
  record.tuningGroup = classifyTuning(description, tuning || '');
  return record;
}

export { SHOP_URL };
