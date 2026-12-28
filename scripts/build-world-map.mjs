import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { geoMercator, geoPath } from 'd3-geo';
import { WORLD_COUNTRIES } from './world-countries.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const geoPathCandidates = [
  path.join(process.env.TEMP || '/tmp', 'world-map-src', 'ne_50m_admin_0_countries.geojson'),
  path.join(root, 'scripts', 'ne_50m_admin_0_countries.geojson'),
];

const geoFile = geoPathCandidates.find((candidate) => fs.existsSync(candidate));
if (!geoFile) {
  throw new Error('Natural Earth GeoJSON が見つかりません');
}

const geo = JSON.parse(fs.readFileSync(geoFile, 'utf8'));
const byNe = new Map(WORLD_COUNTRIES.map((country) => [country.ne, country]));

if (WORLD_COUNTRIES.length !== 197) {
  throw new Error(`国数が197ではありません: ${WORLD_COUNTRIES.length}`);
}

const width = 1280;
const height = 720;
const margin = 12;
// 日本付近を中央にしたメルカトル図法。西経32度で切り、ブラジルを右側に収める。少し拡大して左右の切れ目を画面外へ出す。北寄りにずらして北極側を見せる。
const projection = geoMercator()
  .rotate([-148, 0])
  .scale(((width - margin * 2) / (2 * Math.PI)) * 1.03)
  .translate([636, 468]);
const toPath = geoPath(projection).digits(1);

const ANTIMERIDIAN_EPS = 1e-4;

function isAntimeridianLon(lon) {
  return Math.abs(Math.abs(lon) - 180) < 0.05;
}

function openRing(ring) {
  if (
    ring.length > 1
    && Math.abs(ring[0][0] - ring[ring.length - 1][0]) < ANTIMERIDIAN_EPS
    && Math.abs(ring[0][1] - ring[ring.length - 1][1]) < ANTIMERIDIAN_EPS
  ) {
    return ring.slice(0, -1);
  }
  return ring.slice();
}

function closeRing(pts) {
  return [...pts, pts[0]];
}

function antimeridianCutRange(pts) {
  const flags = pts.map((point) => isAntimeridianLon(point[0]));
  if (!flags.some(Boolean) || flags.every(Boolean)) return null;
  const n = pts.length;
  let start = -1;
  for (let i = 0; i < n; i++) {
    if (flags[i] && !flags[(i - 1 + n) % n]) {
      start = i;
      break;
    }
  }
  if (start < 0) return null;
  let end = start;
  while (flags[(end + 1) % n]) end = (end + 1) % n;
  return { start, end };
}

function unwrapRing(ring) {
  const out = [ring[0].slice()];
  for (let i = 1; i < ring.length; i++) {
    let lon = ring[i][0];
    const prev = out[i - 1][0];
    while (lon - prev > 180) lon -= 360;
    while (prev - lon > 180) lon += 360;
    out.push([lon, ring[i][1]]);
  }
  return out;
}

function latitudesMatch(a, b) {
  return Math.abs(a - b) < 1e-3;
}

function cutEndpointsMatch(a, b) {
  const aLats = [a[0][1], a[1][1]].sort((x, y) => x - y);
  const bLats = [b[0][1], b[1][1]].sort((x, y) => x - y);
  return latitudesMatch(aLats[0], bLats[0]) && latitudesMatch(aLats[1], bLats[1]);
}

function walkCoast(pts, range) {
  const n = pts.length;
  const coast = [];
  let i = range.end;
  while (true) {
    coast.push(pts[i]);
    if (i === range.start) break;
    i = (i + 1) % n;
  }
  return coast;
}

function stitchAntimeridianPair(polyA, polyB) {
  const ringA = openRing(polyA[0]);
  const ringB = openRing(polyB[0]);
  const rangeA = antimeridianCutRange(ringA);
  const rangeB = antimeridianCutRange(ringB);
  if (!rangeA || !rangeB) return null;

  const coastA = walkCoast(ringA, rangeA);
  const coastB = walkCoast(ringB, rangeB);
  const startA = coastA[0];
  const endA = coastA[coastA.length - 1];
  const startB = coastB[0];
  const endB = coastB[coastB.length - 1];

  let merged;
  if (latitudesMatch(endA[1], startB[1]) && latitudesMatch(startA[1], endB[1])) {
    merged = [...coastA, ...coastB.slice(1, -1)];
  } else if (latitudesMatch(endA[1], endB[1]) && latitudesMatch(startA[1], startB[1])) {
    merged = [...coastA, ...coastB.slice().reverse().slice(1, -1)];
  } else {
    return null;
  }

  return [closeRing(unwrapRing(merged)), ...polyA.slice(1), ...polyB.slice(1)];
}

function stitchAntimeridianFeature(feature) {
  const geometry = feature.geometry;
  if (!geometry || geometry.type !== 'MultiPolygon') return feature;

  const polygons = geometry.coordinates;
  const used = new Set();
  const next = [];
  const cuts = polygons.map((poly, index) => {
    const pts = openRing(poly[0]);
    const range = antimeridianCutRange(pts);
    if (!range) return null;
    return { index, ends: [pts[range.start], pts[range.end]] };
  });

  for (let i = 0; i < polygons.length; i++) {
    if (used.has(i) || !cuts[i]) continue;
    const pair = cuts.find((cut, j) => j > i && cut && !used.has(j) && cutEndpointsMatch(cuts[i].ends, cut.ends));
    if (!pair) continue;
    const stitched = stitchAntimeridianPair(polygons[i], polygons[pair.index]);
    if (!stitched) continue;
    used.add(i);
    used.add(pair.index);
    next.push(stitched);
  }

  if (!used.size) return feature;
  for (let i = 0; i < polygons.length; i++) {
    if (!used.has(i)) next.push(polygons[i]);
  }
  return {
    ...feature,
    geometry: { type: 'MultiPolygon', coordinates: next },
  };
}

const quizFeatures = [];
const neighborFeatures = [];

for (const feature of geo.features) {
  const stitched = stitchAntimeridianFeature(feature);
  const code = stitched.properties.ADM0_A3;
  if (byNe.has(code)) quizFeatures.push(stitched);
  else neighborFeatures.push(stitched);
}

const missing = WORLD_COUNTRIES.filter(
  (country) => !quizFeatures.some((feature) => feature.properties.ADM0_A3 === country.ne),
);
if (missing.length) {
  throw new Error(`地図に無い国: ${missing.map((country) => country.ne).join(', ')}`);
}

function circlePath(cx, cy, r) {
  return `M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
}

function featureArea(feature) {
  return Math.abs(toPath.area(feature));
}

function polygonsOf(feature) {
  const geometry = feature.geometry;
  if (!geometry) return [];
  if (geometry.type === 'Polygon') return [geometry.coordinates];
  if (geometry.type === 'MultiPolygon') return geometry.coordinates;
  return [];
}

function polygonFeature(coordinates, properties) {
  return {
    type: 'Feature',
    properties,
    geometry: { type: 'Polygon', coordinates },
  };
}

function largestPolygon(feature) {
  const polygons = polygonsOf(feature);
  if (polygons.length <= 1) return feature;
  let best = polygons[0];
  let bestArea = -1;
  for (const coordinates of polygons) {
    const area = Math.abs(toPath.area(polygonFeature(coordinates, feature.properties)));
    if (area > bestArea) {
      bestArea = area;
      best = coordinates;
    }
  }
  return polygonFeature(best, feature.properties);
}

function parsePathRings(d) {
  const tokens = d.match(/[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?/g) || [];
  const rings = [];
  let i = 0;
  let cx = 0;
  let cy = 0;
  let startX = 0;
  let startY = 0;
  let ring = [];
  let cmd = 'M';

  const pushPoint = (x, y) => {
    cx = x;
    cy = y;
    ring.push([x, y]);
  };
  const closeRing = () => {
    if (ring.length >= 3) rings.push(ring);
    ring = [];
  };

  while (i < tokens.length) {
    const token = tokens[i];
    if (/^[A-Za-z]$/.test(token)) {
      cmd = token;
      i += 1;
      if (cmd === 'Z' || cmd === 'z') {
        pushPoint(startX, startY);
        closeRing();
      }
      continue;
    }

    if (cmd === 'M' || cmd === 'L') {
      const x = Number(tokens[i]);
      const y = Number(tokens[i + 1]);
      i += 2;
      if (cmd === 'M') {
        closeRing();
        startX = x;
        startY = y;
        cmd = 'L';
      }
      pushPoint(x, y);
    } else if (cmd === 'm' || cmd === 'l') {
      const x = cx + Number(tokens[i]);
      const y = cy + Number(tokens[i + 1]);
      i += 2;
      if (cmd === 'm') {
        closeRing();
        startX = x;
        startY = y;
        cmd = 'l';
      }
      pushPoint(x, y);
    } else {
      i += 1;
    }
  }
  closeRing();
  return rings;
}

function ringsFromFeature(feature) {
  const d = toPath(feature);
  return d ? parsePathRings(d) : [];
}

function pointInEvenOdd(x, y, rings) {
  let inside = false;
  for (const ring of rings) {
    if (pointInRing(x, y, ring)) inside = !inside;
  }
  return inside;
}

function ringArea(ring) {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    area += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  }
  return area / 2;
}

function ringAreaCentroid(ring) {
  let area = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x0, y0] = ring[j];
    const [x1, y1] = ring[i];
    const cross = x0 * y1 - x1 * y0;
    area += cross;
    cx += (x0 + x1) * cross;
    cy += (y0 + y1) * cross;
  }
  if (Math.abs(area) < 1e-6) {
    const sum = ring.reduce((acc, [x, y]) => [acc[0] + x, acc[1] + y], [0, 0]);
    return [sum[0] / ring.length, sum[1] / ring.length];
  }
  return [cx / (3 * area), cy / (3 * area)];
}

function pointInRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-12) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointInPolygon(x, y, rings) {
  return pointInEvenOdd(x, y, rings);
}

function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSq = dx * dx + dy * dy;
  const t = lengthSq ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSq)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function distanceToRings(x, y, rings) {
  let min = Infinity;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      min = Math.min(min, distanceToSegment(x, y, ring[j][0], ring[j][1], ring[i][0], ring[i][1]));
    }
  }
  return min;
}

function interiorPoint(feature) {
  const rings = ringsFromFeature(largestPolygon(feature));
  if (!rings.length) return null;
  const mainRing = rings.slice().sort((a, b) => Math.abs(ringArea(b)) - Math.abs(ringArea(a)))[0];
  const centroid = ringAreaCentroid(mainRing);
  if (pointInPolygon(centroid[0], centroid[1], rings)) return centroid;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of mainRing) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }

  let best = centroid;
  let bestScore = -1;
  const steps = 28;
  for (let ix = 1; ix < steps; ix++) {
    for (let iy = 1; iy < steps; iy++) {
      const x = minX + ((maxX - minX) * ix) / steps;
      const y = minY + ((maxY - minY) * iy) / steps;
      if (!pointInPolygon(x, y, rings)) continue;
      const score = distanceToRings(x, y, rings);
      if (score > bestScore) {
        bestScore = score;
        best = [x, y];
      }
    }
  }
  return best;
}

const neighborMarkup = neighborFeatures
  .map((feature) => {
    const d = toPath(feature);
    if (!d) return '';
    return `<path d="${d}" fill="#A0EBD2" stroke="#FFFFFF" stroke-width="0.6" fill-rule="evenodd"/>`;
  })
  .join('\n');

// 面積はあるが島が細くて見つけにくい国にも丸を付ける
const FORCE_ISLAND_MARKER = new Set(['SLB']);

const quizMarkup = quizFeatures
  .map((feature) => {
    const country = byNe.get(feature.properties.ADM0_A3);
    const d = toPath(feature);
    const labelPoint = interiorPoint(feature) || toPath.centroid(largestPolygon(feature));
    const [cx, cy] = labelPoint;
    const area = featureArea(feature);
    const marker = area < 18 || FORCE_ISLAND_MARKER.has(country.ne) ? `<path d="${circlePath(cx, cy, area < 6 ? 4.2 : 3.4)}" fill="#e2e8f0" stroke="#FFFFFF" stroke-width="1" fill-rule="evenodd"/>` : '';
    const fontSize = 13;
    return `<g id="g-${country.ne}" data-area="${area.toFixed(1)}">
<path d="${d}" fill="#e2e8f0" stroke="#FFFFFF" stroke-width="0.7" fill-rule="evenodd"/>
${marker}
<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-weight="700" font-size="${fontSize}" fill="#000000">${country.id}</text>
</g>`;
  })
  .join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 ${width} ${height}" style="display:block;width:100%;height:auto">
<rect x="0" y="0" width="${width}" height="${height}" fill="#CAEEFB"/>
<g id="neighbors" pointer-events="none">
${neighborMarkup}
</g>
<g id="group">
${quizMarkup}
</g>
</svg>
`;

const mapsDir = path.join(root, 'src', 'components', 'minigames', 'maps');
const dataDir = path.join(root, 'src', 'components', 'minigames', 'data');
fs.writeFileSync(path.join(mapsDir, 'world.svg'), svg);

const worldJson = {
  slug: 'world',
  name: '世界',
  gameid: 'world',
  gameTitle: '世界の197カ国全部言えるかな？',
  isWide: true,
  credit: '地図データ：Natural Earth を加工して作成',
  districts: WORLD_COUNTRIES.map(({ id, names }) => ({ id, names })),
};
fs.writeFileSync(path.join(dataDir, 'world.json'), `${JSON.stringify(worldJson)}\n`);

console.log(`wrote world.svg (${quizFeatures.length} countries) and world.json`);
