import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as content from '../src/content/site.ts';
import networks from '../src/data/gesture-networks.json' with { type: 'json' };
import gestures from '../src/data/gestures.json' with { type: 'json' };
import models from '../src/data/models.json' with { type: 'json' };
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

test('main, future and smaller projects are where they belong', () => {
  const main = content.projects.map(({ id }) => id);
  assert.deepEqual(main, ['speech-enhancement', 'culinary-agent', 'post-quantum', 'phishing', 'gestures']);
  assert.ok(content.smallProjects.some(({ href }) => href.endsWith('/digital-notary')));
  assert.deepEqual(content.future.items.map(({ id }) => id), ['sport-agent']);
  for (const project of content.projects) {
    // A project either has a demo, and says what in it is live, or says how far the work has got.
    if (project.id === 'culinary-agent') assert.ok(project.status && project.status.now.length && project.status.next.length && !project.note);
    else assert.ok(project.note && !project.status, `${project.id} does not describe its demo`);
  }
});

test('numbers quoted in the gesture text match the thesis', () => {
  const { solution, result } = content.projects.find(({ id }) => id === 'gestures')!;
  for (const { test: accuracy, own, cpuSeconds } of networks.networks) {
    for (const value of [`${(accuracy * 100).toFixed(1)}%`, `${(own * 100).toFixed(1)}%`, `${cpuSeconds} s`]) {
      assert.ok(result.en.includes(value), `${value} is not in the English text`);
      assert.ok(result.pl.includes(value.replace('.', ',')), `${value} is not in the Polish text`);
    }
  }
  assert.ok(solution.en.includes(networks.clips.toLocaleString('en-GB')) && solution.pl.includes('148 092'));
});

test('numbers quoted in the post-quantum text match the measurements', () => {
  const find = (name: string) => pq.results.find((row) => row.name === name)!;
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
  const [kem, rsa] = [find('ML-KEM-768'), find('RSA-3072')];
  const text = content.projects.find(({ id }) => id === 'post-quantum')!.result.en;
  assert.ok(text.includes(`${sum(kem.ms).toFixed(2)} ms`) && text.includes(`${Math.round(sum(rsa.ms))} ms`));
  assert.ok(text.includes((kem.publicKey + kem.payload).toLocaleString('en-GB')) && text.includes(String(rsa.publicKey + rsa.payload)));
});

test('numbers quoted in the thesis text match the results of the models', () => {
  const find = (name: string) => models.models.find((model) => model.name === name)!;
  const [input, mine, best] = [find('X_noisy'), find('MelReGAN'), find('SGMSE+')];
  const { en, pl } = content.projects.find(({ id }) => id === 'speech-enhancement')!.result;
  for (const value of [input.paired.dnsmos.toFixed(2), mine.paired.dnsmos.toFixed(2), mine.dnsmos[0]!.toFixed(2), best.dnsmos[0]!.toFixed(2), mine.size!.toFixed(1), best.size!.toFixed(1)]) {
    assert.ok(en.includes(value), `${value} is not in the English text`);
    assert.ok(pl.includes(value.replace('.', ',')), `${value} is not in the Polish text`);
  }
  assert.ok(en.includes(String(models.files.input)) && pl.includes(String(models.files.input)));
  const order = (value: (model: (typeof models.models)[number]) => number) => models.models.filter(({ name }) => name !== 'X_noisy').sort((a, b) => value(a) - value(b)).map(({ name }) => name);
  assert.deepEqual(order((model) => -model.dnsmos[0]!).slice(0, 2), ['SGMSE+', 'MelReGAN']);
  assert.deepEqual(order((model) => model.wer[0]!).slice(0, 3), ['Conv-TasNet', 'CleanUNet', 'MelReGAN']);
});

test('all eight models have every measure', () => {
  assert.equal(models.models.length, 9);
  assert.deepEqual(models.files, { test: 597, input: 290, transcripts: 458, blind: 743 });
  for (const model of models.models) {
    for (const measure of ['dnsmos', 'squim', 'wer'] as const) assert.equal(model[measure].length, models.gaps.length, `${model.name} ${measure}`);
    for (const score of [...model.dnsmos, ...model.squim, model.blind.dnsmos, model.blind.squim]) assert.ok(score > 1 && score < 5, `${model.name} ${score}`);
    for (const share of model.wer) assert.ok(share > 0 && share < 1, `${model.name} ${share}`);
    assert.equal(model.size === null, model.name === 'X_noisy');
  }
});

test('every recording has its sound and its picture', () => {
  for (const clip of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) for (const version of clip === 'a' ? ['noisy', 'enhanced'] : ['noisy', 'enhanced', 'clean']) {
    for (const file of [`audio/${clip}-${version}.mp3`, `spectrograms/${clip}-${version}.webp`]) assert.ok(existsSync(new URL(`../public/${file}`, import.meta.url)), `${file} does not exist`);
  }
});

test('every frame of the webcam app has a picture and a gesture the model knows', () => {
  assert.equal(networks.frames.length, 6);
  for (const { file, gesture, probability } of networks.frames) {
    assert.ok(existsSync(new URL(`../public/gestures/${file}.webp`, import.meta.url)), `${file}.webp does not exist`);
    assert.ok(gestures.labels.includes(gesture), `${gesture} is not one of the 27 gestures`);
    assert.ok(probability > 0 && probability <= 1);
  }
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
    assert.ok(!/href="tel:|\+48/.test(html), `${page.pathname} shows a phone number`);
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), `#${id} does not exist`);
    for (const [, file] of html.matchAll(/(?:(?:src|href)="|url\()(\/[^"#?)]*\.\w+)["')]/g)) assert.ok(existsSync(new URL(`../dist${file}`, import.meta.url)), `${file} does not exist`);
  }
});
