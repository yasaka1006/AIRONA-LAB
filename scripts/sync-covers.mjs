import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyOverride, buildCoverRecord } from './covers-parse.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const CHANNEL_HANDLE = 'AironA';
const OUTPUT_PATH = path.join(root, 'public', 'covers.json');
const OVERRIDES_PATH = path.join(__dirname, 'covers-overrides.json');

function loadDevVars() {
  const file = path.join(root, '.dev.vars');
  if (!fs.existsSync(file)) return;
  const text = fs.readFileSync(file, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && process.env[key] == null) process.env[key] = value;
  }
}

function readJson(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

async function youtubeGet(apiKey, pathname, params) {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${pathname}`);
  url.searchParams.set('key', apiKey);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  const response = await fetch(url);
  const body = await response.json();
  if (!response.ok) {
    const message = body?.error?.message || response.statusText;
    throw new Error(`YouTube API ${pathname} failed: ${message}`);
  }
  return body;
}

async function fetchUploadsPlaylistId(apiKey) {
  const data = await youtubeGet(apiKey, 'channels', {
    part: 'contentDetails',
    forHandle: CHANNEL_HANDLE,
  });
  const playlistId = data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!playlistId) {
    throw new Error(`チャンネル @${CHANNEL_HANDLE} の uploads 再生リストが見つかりません`);
  }
  return playlistId;
}

async function fetchAllVideoIds(apiKey, playlistId) {
  const ids = [];
  let pageToken = '';
  do {
    const data = await youtubeGet(apiKey, 'playlistItems', {
      part: 'contentDetails,status',
      playlistId,
      maxResults: 50,
      ...(pageToken ? { pageToken } : {}),
    });
    for (const item of data.items || []) {
      const privacy = item.status?.privacyStatus;
      const videoId = item.contentDetails?.videoId;
      if (!videoId) continue;
      if (privacy && privacy !== 'public') continue;
      ids.push(videoId);
    }
    pageToken = data.nextPageToken || '';
  } while (pageToken);
  return ids;
}

async function fetchVideos(apiKey, ids) {
  const videos = [];
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50);
    const data = await youtubeGet(apiKey, 'videos', {
      part: 'snippet,statistics,status',
      id: chunk.join(','),
      maxResults: 50,
    });
    videos.push(...(data.items || []));
  }
  return videos;
}

function sortCovers(covers) {
  return [...covers].sort((a, b) => {
    if (b.viewCount !== a.viewCount) return b.viewCount - a.viewCount;
    return String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''));
  });
}

async function main() {
  loadDevVars();
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error('YOUTUBE_API_KEY がありません。環境変数か .dev.vars に設定してください。');
  }

  const overrides = readJson(OVERRIDES_PATH, {});
  const playlistId = await fetchUploadsPlaylistId(apiKey);
  const videoIds = await fetchAllVideoIds(apiKey, playlistId);
  const videos = await fetchVideos(apiKey, videoIds);

  const covers = [];
  for (const video of videos) {
    if (video.status?.privacyStatus && video.status.privacyStatus !== 'public') continue;
    const record = buildCoverRecord(video);
    if (!record) continue;
    const overridden = applyOverride(record, overrides[record.videoId]);
    if (!overridden) continue;
    covers.push(overridden);
  }

  const payload = {
    updatedAt: new Date().toISOString(),
    covers: sortCovers(covers),
  };
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`wrote ${payload.covers.length} covers to public/covers.json`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
