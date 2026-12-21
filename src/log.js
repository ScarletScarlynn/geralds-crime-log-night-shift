import { EXHIBITS } from './patrol.js';

export const MAX_JAR = EXHIBITS.length;

export function formatTime(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function initialIncidentState() {
  return { jarCount: 0, incidents: [] };
}

export function createIncident(caseNumber, exhibitLabel, date = new Date()) {
  const now = date instanceof Date ? date : new Date(date);
  return {
    caseNumber,
    exhibitLabel,
    timeString: formatTime(now),
    timestamp: now.getTime(),
  };
}

export function addIncident(state, incident) {
  return {
    jarCount: state.incidents.length + 1,
    incidents: [incident, ...state.incidents],
  };
}
