import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (p) => readFileSync(join(root, p), 'utf8');

test('scaffold wires museum canvas and Gerald movement controls', () => {
  const html = read('index.html');
  assert.match(html, /<canvas id="gallery"/);
  assert.match(html, /styles\.css/);
  assert.match(html, /type="module" src="museum\.js"/);
  assert.match(html, /tabindex="0"/);
});

test('museum.js has arrow keys, pointer handling, and WebAudio click', () => {
  const js = read('museum.js');
  assert.match(js, /getElementById\('gallery'\)/);
  assert.match(js, /addEventListener\('pointerdown'/);
  assert.match(js, /addEventListener\('keydown'/);
  assert.match(js, /AudioContext/);
  assert.match(js, /playClick/);
});

test('styles.css sets responsive canvas and focus outline', () => {
  const css = read('styles.css');
  assert.match(css, /canvas \{/);
  assert.match(css, /width: min\(96vw, 1100px\)/);
  assert.match(css, /height: min\(70vh, 700px\)/);
  assert.match(css, /canvas:focus-visible/);
});
