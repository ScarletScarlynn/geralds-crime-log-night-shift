export function formatTime(date = new Date()) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function createIncident(caseNumber, exhibitLabel, timestamp = new Date()) {
  return {
    caseNumber,
    exhibitLabel,
    timestamp,
    timeString: formatTime(timestamp),
  };
}

export function addIncident(state, incident) {
  return {
    jarCount: state.jarCount + 1,
    incidents: [incident, ...state.incidents],
  };
}

export function initialIncidentState() {
  return {
    jarCount: 0,
    incidents: [],
  };
}
