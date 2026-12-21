export const EXHIBITS = [
  { id: 'crystal-egg', label: 'Crystal Egg', x: 0.22, y: 0.30, w: 0.14, h: 0.10 },
  { id: 'moon-idol', label: 'Moon Idol', x: 0.62, y: 0.28, w: 0.16, h: 0.10 },
  { id: 'brass-octopus', label: 'Brass Octopus', x: 0.30, y: 0.66, w: 0.14, h: 0.10 },
  { id: 'glass-apple', label: 'Glass Apple', x: 0.64, y: 0.62, w: 0.16, h: 0.10 },
];

export function clampPosition(pos, bounds) {
  const fallbackX = Number.isFinite(bounds.minX) ? bounds.minX : 0;
  const fallbackY = Number.isFinite(bounds.minY) ? bounds.minY : 0;
  const x = Number.isFinite(pos?.x) ? pos.x : fallbackX;
  const y = Number.isFinite(pos?.y) ? pos.y : fallbackY;
  const minX = Number.isFinite(bounds.minX) ? bounds.minX : -Infinity;
  const minY = Number.isFinite(bounds.minY) ? bounds.minY : -Infinity;
  const maxX = Number.isFinite(bounds.maxX) ? bounds.maxX : Infinity;
  const maxY = Number.isFinite(bounds.maxY) ? bounds.maxY : Infinity;
  return {
    x: Math.max(minX, Math.min(maxX, x)),
    y: Math.max(minY, Math.min(maxY, y)),
  };
}

export function placeExhibits(exhibits, width, height) {
  return exhibits.map((ex) => ({
    id: ex.id,
    label: ex.label,
    x: ex.x * width,
    y: ex.y * height,
    w: ex.w * width,
    h: ex.h * height,
  }));
}

export function isInside(pos, rect) {
  return pos.x >= rect.x && pos.x <= rect.x + rect.w &&
         pos.y >= rect.y && pos.y <= rect.y + rect.h;
}

export function findIncident(pos, placedExhibits, excludedIds = new Set()) {
  for (const ex of placedExhibits) {
    if (!excludedIds.has(ex.id) && isInside(pos, ex)) {
      return ex;
    }
  }
  return null;
}

export function createPatrol({
  width,
  height,
  margin = 24,
  exhibits = EXHIBITS,
  startX = width / 2,
  startY = height / 2,
} = {}) {
  const safeWidth = Number.isFinite(width) && width > 0 ? width : 1;
  const safeHeight = Number.isFinite(height) && height > 0 ? height : 1;
  const bounds = {
    minX: margin,
    minY: margin,
    maxX: safeWidth - margin,
    maxY: safeHeight - margin,
  };
  const placedExhibits = placeExhibits(exhibits, safeWidth, safeHeight);
  const loggedIncidentIds = new Set();
  let nextCaseNumber = 1;
  let position = clampPosition({ x: startX, y: startY }, bounds);
  const incidents = [];

  function toFinite(value, fallback = 0) {
    return Number.isFinite(value) ? value : fallback;
  }

  function recordIncident(exhibit) {
    if (loggedIncidentIds.has(exhibit.id)) return null;
    const caseLog = {
      caseNumber: nextCaseNumber++,
      exhibitId: exhibit.id,
      exhibitLabel: exhibit.label,
      timestamp: new Date().toISOString(),
    };
    incidents.push(caseLog);
    loggedIncidentIds.add(exhibit.id);
    return caseLog;
  }

  function move(dx, dy) {
    const safeDx = toFinite(dx, 0);
    const safeDy = toFinite(dy, 0);
    const next = clampPosition(
      { x: position.x + safeDx, y: position.y + safeDy },
      bounds,
    );
    position = next;
    const incidentExhibit = findIncident(position, placedExhibits, loggedIncidentIds);
    if (incidentExhibit) {
      recordIncident(incidentExhibit);
    }
  }

  function setPosition(pos) {
    const next = clampPosition(pos, bounds);
    position = next;
    const incidentExhibit = findIncident(position, placedExhibits, loggedIncidentIds);
    if (incidentExhibit) {
      recordIncident(incidentExhibit);
    }
  }

  function reset() {
    position = clampPosition({ x: startX, y: startY }, bounds);
    loggedIncidentIds.clear();
    nextCaseNumber = 1;
    incidents.length = 0;
  }

  return {
    get position() { return { ...position }; },
    get incidents() { return incidents.map((i) => ({ ...i })); },
    move,
    setPosition,
    reset,
  };
}
