import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXHIBITS,
  clampPosition,
  placeExhibits,
  findIncident,
  createPatrol,
} from '../src/patrol.js';

test('clampPosition clamps x and y to bounds', () => {
  const bounds = { minX: 10, minY: 10, maxX: 90, maxY: 90 };
  assert.deepEqual(clampPosition({ x: 5, y: 5 }, bounds), { x: 10, y: 10 });
  assert.deepEqual(clampPosition({ x: 95, y: 95 }, bounds), { x: 90, y: 90 });
  assert.deepEqual(clampPosition({ x: 50, y: 50 }, bounds), { x: 50, y: 50 });
});

test('clampPosition handles messy input by falling back to bounds min', () => {
  const bounds = { minX: 0, minY: 0, maxX: 100, maxY: 100 };
  assert.deepEqual(clampPosition({ x: NaN, y: NaN }, bounds), { x: 0, y: 0 });
  assert.deepEqual(clampPosition({ x: 'foo', y: 'bar' }, bounds), { x: 0, y: 0 });
  assert.deepEqual(clampPosition({ x: undefined, y: undefined }, bounds), { x: 0, y: 0 });
  assert.deepEqual(clampPosition(null, bounds), { x: 0, y: 0 });
});

test('placeExhibits scales normalized exhibit coordinates', () => {
  const placed = placeExhibits(EXHIBITS, 1000, 500);
  assert.equal(placed.length, EXHIBITS.length);
  assert.equal(placed[0].id, EXHIBITS[0].id);
  assert.ok(Math.abs(placed[0].x - EXHIBITS[0].x * 1000) < 1e-9);
  assert.ok(Math.abs(placed[0].y - EXHIBITS[0].y * 500) < 1e-9);
  assert.ok(Math.abs(placed[0].w - EXHIBITS[0].w * 1000) < 1e-9);
});

test('findIncident returns exhibit inside and respects excluded ids', () => {
  const placed = placeExhibits(EXHIBITS, 1000, 600);
  const pos = { x: placed[0].x + 10, y: placed[0].y + 10 };
  const incident = findIncident(pos, placed);
  assert.ok(incident);
  assert.equal(incident.id, placed[0].id);

  const excluded = new Set([placed[0].id]);
  assert.equal(findIncident(pos, placed, excluded), null);
});

test('createPatrol initializes Gerald centered and logs no incidents', () => {
  const patrol = createPatrol({ width: 1000, height: 600, margin: 24 });
  assert.deepEqual(patrol.position, { x: 500, y: 300 });
  assert.deepEqual(patrol.incidents, []);
});

test('move clamps to boundary and does not create incident outside exhibits', () => {
  const patrol = createPatrol({ width: 200, height: 200, margin: 10 });
  patrol.move(-1000, 0);
  assert.equal(patrol.position.x, 10);
  assert.equal(patrol.position.y, 100);
  assert.equal(patrol.incidents.length, 0);
});

test('incident is recorded once per exhibit when Gerald moves inside', () => {
  const patrol = createPatrol({
    width: 1000,
    height: 600,
    margin: 24,
    startX: 100,
    startY: 100,
  });
  patrol.setPosition({ x: 250, y: 200 });
  assert.equal(patrol.incidents.length, 1);
  const first = patrol.incidents[0];
  assert.equal(first.caseNumber, 1);
  assert.equal(first.exhibitId, 'crystal-egg');

  patrol.setPosition({ x: 260, y: 210 });
  assert.equal(patrol.incidents.length, 1);

  patrol.setPosition({ x: 650, y: 200 });
  assert.equal(patrol.incidents.length, 2);
  assert.equal(patrol.incidents[1].caseNumber, 2);
  assert.equal(patrol.incidents[1].exhibitId, 'moon-idol');
});

test('case numbering increments in detection order', () => {
  const patrol = createPatrol({
    width: 1000,
    height: 600,
    margin: 24,
    startX: 100,
    startY: 100,
  });
  const targets = [
    { id: 'brass-octopus', x: 0.30 * 1000 + 20, y: 0.66 * 600 + 20 },
    { id: 'glass-apple', x: 0.64 * 1000 + 20, y: 0.62 * 600 + 20 },
    { id: 'crystal-egg', x: 0.22 * 1000 + 20, y: 0.30 * 600 + 20 },
  ];
  for (const t of targets) {
    patrol.setPosition({ x: t.x, y: t.y });
  }
  assert.equal(patrol.incidents.length, 3);
  assert.deepEqual(patrol.incidents.map(i => i.caseNumber), [1, 2, 3]);
  assert.deepEqual(patrol.incidents.map(i => i.exhibitId), [
    'brass-octopus',
    'glass-apple',
    'crystal-egg',
  ]);
});

test('after all exhibits are logged, no new incidents are added', () => {
  const patrol = createPatrol({
    width: 1000,
    height: 600,
    margin: 24,
    startX: 100,
    startY: 100,
  });
  for (const ex of EXHIBITS) {
    patrol.setPosition({ x: ex.x * 1000 + 10, y: ex.y * 600 + 10 });
  }
  assert.equal(patrol.incidents.length, EXHIBITS.length);
  patrol.setPosition({ x: 100, y: 100 });
  assert.equal(patrol.incidents.length, EXHIBITS.length);
});

test('reset clears incidents and resets case numbering', () => {
  const patrol = createPatrol({
    width: 1000,
    height: 600,
    margin: 24,
    startX: 100,
    startY: 100,
  });
  patrol.setPosition({ x: 250, y: 200 });
  assert.equal(patrol.incidents.length, 1);
  patrol.reset();
  assert.deepEqual(patrol.incidents, []);
  assert.deepEqual(patrol.position, { x: 100, y: 100 });
  patrol.setPosition({ x: 250, y: 200 });
  assert.equal(patrol.incidents[0].caseNumber, 1);
});
