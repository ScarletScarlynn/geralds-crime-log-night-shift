import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (p) => readFileSync(join(root, p), 'utf8');

test('museum.js has incident blips, dawn callout, and reset flow', () => {
  const js = read('museum.js');
  assert.match(js, /playIncidentBlip/);
  assert.match(js, /dawnCallout/);
  assert.match(js, /endNight\(\)/);
  assert.match(js, /resetButton\.addEventListener/);
  assert.match(js, /MAX_JAR/);
});

test('index.html includes incident list, jar fill, reset button, and dawn callout', () => {
  const html = read('index.html');
  assert.match(html, /id="incident-list"/);
  assert.match(html, /id="jar-fill"/);
  assert.match(html, /id="reset-night"/);
  assert.match(html, /id="dawn-callout"/);
});

test('styles.css is responsive with phone breakpoint and jar fill', () => {
  const css = read('styles.css');
  assert.match(css, /@media \(max-width: 600px\)/);
  assert.match(css, /\.jar-fill/);
  assert.match(css, /\.dawn-callout/);
});
