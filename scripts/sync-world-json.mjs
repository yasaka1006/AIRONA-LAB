import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORLD_ALIASES } from './world-aliases.mjs';
import { WORLD_COUNTRIES } from './world-countries.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const jsonPath = path.resolve(__dirname, '..', 'src', 'components', 'minigames', 'data', 'world.json');
const world = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

const ids = new Set(WORLD_COUNTRIES.map((country) => country.id));
const unknownAliasIds = Object.keys(WORLD_ALIASES).filter((id) => !ids.has(id));
if (unknownAliasIds.length) {
  throw new Error(`未知の国ID: ${unknownAliasIds.join(', ')}`);
}

const owners = new Map();
const collisions = [];
for (const country of WORLD_COUNTRIES) {
  if (country.names[0] !== country.id) {
    throw new Error(`${country.id} の先頭名が id と違います`);
  }
  if (!/^[ぁ-ゖー]+$/.test(country.names[1] || '')) {
    throw new Error(`${country.id} の2番目がひらがなではありません: ${country.names[1]}`);
  }
  for (const name of country.names) {
    const previous = owners.get(name);
    if (previous && previous !== country.id) collisions.push(`${name}: ${previous} / ${country.id}`);
    owners.set(name, country.id);
  }
}
if (collisions.length) {
  throw new Error(`別名が衝突しています:\n${collisions.join('\n')}`);
}

const byId = new Map(WORLD_COUNTRIES.map((country) => [country.id, country.names]));
const missing = world.districts.filter((district) => !byId.has(district.id)).map((district) => district.id);
if (missing.length) {
  throw new Error(`world.json に未知の国: ${missing.join(', ')}`);
}

world.districts = world.districts.map((district) => ({
  ...district,
  names: byId.get(district.id),
}));
fs.writeFileSync(jsonPath, `${JSON.stringify(world)}\n`);

const samples = ['中国', 'ドイツ', 'タイ', 'モンゴル', 'メキシコ', 'トルコ', 'チェコ', '韓国', 'イギリス'];
for (const id of samples) {
  console.log(`${id}: ${byId.get(id).join(' / ')}`);
}
console.log(`updated ${world.districts.length} countries`);
