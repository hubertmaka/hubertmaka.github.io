import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as content from '../src/content/site.ts';
import gestures from '../src/data/gestures.json' with { type: 'json' };
import pq from '../src/data/pq.json' with { type: 'json' };

test('every text has both languages', () => {
  let checked = 0;
  (function walk(value: unknown, path: string) {
    if (typeof value !== 'object' || value === null) return;
    const entry = value as Record<string, unknown>;
    if ('en' in entry || 'pl' in entry) {
      for (const lang of ['en', 'pl']) assert.ok((typeof entry[lang] === 'object' && entry[lang] !== null) || String(entry[lang] ?? '').trim(), `${path}.${lang} is empty`);
      checked++;
    }
    for (const [key, child] of Object.entries(entry)) walk(child, `${path}.${key}`);
  })(content, 'content');
  assert.ok(checked > 60);
});

test('numbers quoted in the post-quantum text match the measurements', () => {
  const find = (name: string) => pq.results.find((row) => row.name === name)!;
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
  const [kem, rsa] = [find('ML-KEM-768'), find('RSA-3072')];
  const text = content.projects.find(({ id }) => id === 'post-quantum')!.result.en;
  assert.ok(text.includes(`${sum(kem.ms).toFixed(2)} ms`) && text.includes(`${Math.round(sum(rsa.ms))} ms`));
  assert.ok(text.includes((kem.publicKey + kem.payload).toLocaleString('en-GB')) && text.includes(String(rsa.publicKey + rsa.payload)));
});

test('the confusion matrix is complete', () => {
  assert.equal(gestures.labels.length, 27);
  for (const row of gestures.matrix) {
    assert.equal(row.length, 27);
    const total = row.reduce((sum, share) => sum + share, 0);
    assert.ok(total > 0.94 && total < 1.02, `row adds up to ${total}`);
  }
});

const built = ['index.html', 'pl/index.html'].map((page) => new URL(`../dist/${page}`, import.meta.url));
test('the built pages show no gaps and no dead local links', { skip: !built.every((page) => existsSync(page)) && 'run the build first' }, () => {
  for (const page of built) {
    const html = readFileSync(page, 'utf8');
    for (const marker of Object.values(content.ui.toFill)) assert.ok(!html.includes(marker), `${page.pathname} shows a placeholder`);
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), `#${id} does not exist`);
    for (const [, file] of html.matchAll(/(?:src|href)="(\/[^"#?]*\.\w+)"/g)) assert.ok(existsSync(new URL(`../dist${file}`, import.meta.url)), `${file} does not exist`);
  }
});
