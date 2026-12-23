import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { future, projects } from '../src/content/site.ts';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const css = read('src/styles/site.css');
const token = (name: string) => {
  const match = new RegExp(`--${name}: light-dark\\((#[0-9a-f]{6}), (#[0-9a-f]{6})\\)`).exec(css);
  assert.ok(match, `--${name} has no light and dark value`);
  return [match[1]!, match[2]!] as const;
};
const luminance = (colour: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(colour.slice(at, at + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light! + 0.05) / (dark! + 0.05);
};

for (const [theme, name] of ['light', 'dark'].entries()) {
  test(`text and chart marks can be read in the ${name} theme`, () => {
    for (const ground of ['paper', 'night', 'panel']) {
      for (const [mark, least] of [['ink', 4.5], ['muted', 4.5], ['link', 4.5], ['signal', 3], ['noise', 3], ['neutral', 3]] as const) {
        const value = contrast(token(mark)[theme]!, token(ground)[theme]!);
        assert.ok(value >= least, `${mark} on ${ground}: ${value.toFixed(2)}, needs ${least}`);
      }
    }
    assert.ok(contrast('#ffffff', token('blue')[theme]!) >= 4.5, 'white on blue');
  });
}

test('every project has a drawing that takes the colours of the theme', () => {
  for (const { id } of [...projects, ...future.items]) {
    assert.ok(existsSync(new URL(`../src/art/${id}.svg`, import.meta.url)), `${id} has no drawing`);
    assert.doesNotMatch(read(`src/art/${id}.svg`), /#[0-9a-f]{3,6}|rgb\(|style=/i, `${id} has a colour of its own`);
  }
});
