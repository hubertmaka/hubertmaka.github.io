import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import { judge, readForest } from '../src/lib/forest.ts';
import { linkFeatures } from '../src/lib/links.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url));
const unpacked = gunzipSync(read('../public/models/forest.dat'));
const forest = readForest(unpacked.buffer.slice(unpacked.byteOffset, unpacked.byteOffset + unpacked.byteLength) as ArrayBuffer);
const names: string[] = JSON.parse(read('../src/data/forest-features.json').toString());

// [link, features from Python, probability from scikit-learn]
type Known = [string, number[], number];
const known: Known[] = JSON.parse(read('./forest-known-links.json').toString());
// Point FOREST_PARITY at the full file written by scripts/export_forest.py to check thousands of links.
const extra = process.env.FOREST_PARITY;
if (extra && existsSync(extra)) known.push(...(JSON.parse(readFileSync(extra, 'utf8')) as Known[]));

test('counts the same features as the Python code', () => {
  const wrong = known.filter(([link, expected]) => { const f = linkFeatures(link); return names.some((name, i) => f[name] !== expected[i]); });
  for (const [link, expected] of wrong.slice(0, 8)) { const f = linkFeatures(link); console.log(JSON.stringify(link), names.filter((n, i) => f[n] !== expected[i]).map((n) => `${n}: ${f[n]} / ${expected[names.indexOf(n)]}`)); }
  assert.equal(wrong.length, 0, `${wrong.length} of ${known.length} links differ`);
});

test('gives the same probability as scikit-learn', () => {
  for (const [link, features, expected] of known) {
    const { probability } = judge(forest, features);
    assert.ok(Math.abs(probability - expected) < 1e-4, `${link}: ${probability} instead of ${expected}`);
  }
});

test('explains the whole answer', () => {
  for (const [, features] of known.slice(0, 50)) {
    const { base, pushes, probability } = judge(forest, features);
    assert.ok(Math.abs(base + pushes.reduce((sum, push) => sum + push, 0) - probability) < 1e-9);
  }
});
