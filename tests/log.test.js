import test from 'node:test';
import assert from 'node:assert/strict';
import { formatTime, createIncident, addIncident, initialIncidentState } from '../src/log.js';

test('formatTime returns two-digit hour and minute', () => {
  const date = new Date(2025, 0, 1, 7, 5);
  const time = formatTime(date);
  assert.match(time, /07:05/);
});

test('createIncident sets case number, exhibit label, and time string', () => {
  const timestamp = new Date(2025, 0, 1, 7, 5);
  const incident = createIncident(1, 'Crystal Egg', timestamp);
  assert.equal(incident.caseNumber, 1);
  assert.equal(incident.exhibitLabel, 'Crystal Egg');
  assert.equal(incident.timeString, '07:05');
});

test('addIncident increments jar count and prepends newest incident', () => {
  let state = initialIncidentState();
  const first = createIncident(1, 'Crystal Egg', new Date(2025, 0, 1, 1, 0));
  const second = createIncident(2, 'Moon Idol', new Date(2025, 0, 1, 2, 0));
  state = addIncident(state, first);
  state = addIncident(state, second);
  assert.equal(state.jarCount, 2);
  assert.equal(state.incidents.length, 2);
  assert.equal(state.incidents[0].caseNumber, 2);
  assert.equal(state.incidents[1].caseNumber, 1);
});

test('initialIncidentState starts empty', () => {
  const state = initialIncidentState();
  assert.equal(state.jarCount, 0);
  assert.equal(state.incidents.length, 0);
});
