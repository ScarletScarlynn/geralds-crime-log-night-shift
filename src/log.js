export function formatTime(date = new Date()) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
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
