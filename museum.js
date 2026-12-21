import { initialIncidentState, addIncident, createIncident } from './src/log.js';

const canvas = document.getElementById('gallery');
const ctx = canvas.getContext('2d');

const STEP = 12;
const MARGIN = 24;
const SPEED = 320;

let width = 0;
let height = 0;
let dpr = 1;
let gerald = { x: 0, y: 0, angle: -Math.PI / 2 };
let target = null;
let pointerDown = false;
let lastTime = performance.now();

const exhibits = [
  { x: 0.22, y: 0.30, w: 0.14, h: 0.10, label: 'Crystal Egg' },
  { x: 0.62, y: 0.28, w: 0.16, h: 0.10, label: 'Moon Idol' },
  { x: 0.30, y: 0.66, w: 0.14, h: 0.10, label: 'Brass Octopus' },
  { x: 0.64, y: 0.62, w: 0.16, h: 0.10, label: 'Glass Apple' },
];

const incidentList = document.getElementById('incident-list');
const jarCountEl = document.getElementById('jar-count');
const resetButton = document.getElementById('reset-night');

let incidentState = initialIncidentState();
const activeIncidents = new Set();

function updateJar() {
  jarCountEl.textContent = incidentState.jarCount;
}

function renderIncidentList() {
  if (incidentState.incidents.length === 0) {
    incidentList.innerHTML = `<li class='empty-state'>No incidents yet. Gerald's night is quiet.</li>`;
    return;
  }
  incidentList.innerHTML = '';
  for (const incident of incidentState.incidents) {
    const li = document.createElement('li');
    li.className = 'case-card';
    li.innerHTML = `<span class='case-time'>${incident.timeString}</span><span class='case-badge'>${incident.exhibitLabel}</span><span class='case-number'>Case #${incident.caseNumber}</span>`;
    incidentList.append(li);
  }
}

function logIncident(exhibitIndex) {
  const incident = createIncident(incidentState.jarCount + 1, exhibits[exhibitIndex].label);
  incidentState = addIncident(incidentState, incident);
  renderIncidentList();
  updateJar();
}

resetButton.addEventListener('click', () => {
  incidentState = initialIncidentState();
  updateJar();
  renderIncidentList();
  activeIncidents.clear();
});

function checkForIncident() {
  if (!width || !height) return;
  for (let i = 0; i < exhibits.length; i++) {
    const p = placeExhibit(exhibits[i]);
    const inside = gerald.x >= p.x && gerald.x <= p.x + p.w && gerald.y >= p.y && gerald.y <= p.y + p.h;
    if (inside) {
      if (!activeIncidents.has(i)) {
        activeIncidents.add(i);
        logIncident(i);
      }
    } else {
      activeIncidents.delete(i);
    }
  }
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function resize() {
  const rect = canvas.getBoundingClientRect();
  dpr = window.devicePixelRatio || 1;
  width = rect.width;
  height = rect.height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (width > 0 && height > 0 && gerald.x === 0 && gerald.y === 0) {
    gerald.x = width / 2;
    gerald.y = height / 2;
  }

  gerald.x = clamp(gerald.x, MARGIN, width - MARGIN);
  gerald.y = clamp(gerald.y, MARGIN, height - MARGIN);
  if (target) {
    target.x = clamp(target.x, MARGIN, width - MARGIN);
    target.y = clamp(target.y, MARGIN, height - MARGIN);
  }
}

function placeExhibit(ex) {
  return {
    x: ex.x * width,
    y: ex.y * height,
    w: ex.w * width,
    h: ex.h * height,
    label: ex.label,
  };
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawFloor() {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#17152b';
  ctx.fillRect(0, 0, width, height);

  const tile = Math.max(32, Math.min(width, height) / 16);
  ctx.strokeStyle = 'rgba(244, 198, 106, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += tile) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += tile) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#4a456b';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, width - 12, height - 12);

  const fontSize = Math.max(11, Math.min(width, height) * 0.022);
  ctx.font = `600 ${fontSize}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const ex of exhibits) {
    const p = placeExhibit(ex);
    ctx.fillStyle = 'rgba(244, 198, 106, 0.09)';
    ctx.strokeStyle = '#f4c66a';
    ctx.lineWidth = 2;
    roundRect(p.x, p.y, p.w, p.h, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(245, 238, 222, 0.72)';
    ctx.fillText(p.label, p.x + p.w / 2, p.y + p.h / 2);
  }
}

function drawGerald(time) {
  const wobble = Math.sin(time / 220) * 0.08;
  const breathe = 1 + Math.sin(time / 180) * 0.025;

  ctx.save();
  ctx.translate(gerald.x, gerald.y);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(gerald.angle + wobble);
  ctx.scale(breathe, breathe);

  ctx.fillStyle = '#c8d5f2';
  ctx.strokeStyle = '#5f6fc4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f4c66a';
  ctx.beginPath();
  ctx.ellipse(12, 0, 8, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#7f8fc9';
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffe08a';
  ctx.beginPath();
  ctx.arc(8, -6, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(8, 6, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f26d6d';
  ctx.beginPath();
  ctx.arc(-14, -5, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-14, 5, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function update(dt) {
  if (!target) return;

  const dx = target.x - gerald.x;
  const dy = target.y - gerald.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 2) {
    gerald.x = target.x;
    gerald.y = target.y;
    target = null;
    return;
  }

  const step = Math.min(dist, SPEED * dt);
  gerald.angle = Math.atan2(dy, dx);
  gerald.x += (dx / dist) * step;
  gerald.y += (dy / dist) * step;
}

function draw(time) {
  drawFloor();
  drawGerald(time);
}

function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  checkForIncident();
  draw(now);
  requestAnimationFrame(loop);
}

let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

function playClick() {
  if (!audioCtx) return;

  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = 'square';
  osc.frequency.setValueAtTime(300, t);
  osc.frequency.exponentialRampToValueAtTime(180, t + 0.06);

  gain.gain.setValueAtTime(0.05, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + 0.08);
}

function pageToCanvas(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

function startPointerMove(x, y) {
  const p = {
    x: clamp(x, MARGIN, width - MARGIN),
    y: clamp(y, MARGIN, height - MARGIN),
  };
  if (Math.hypot(p.x - gerald.x, p.y - gerald.y) > 2) {
    target = p;
    gerald.angle = Math.atan2(p.y - gerald.y, p.x - gerald.x);
    ensureAudio();
    playClick();
  }
}

function updatePointerTarget(x, y) {
  if (!pointerDown) return;
  target = {
    x: clamp(x, MARGIN, width - MARGIN),
    y: clamp(y, MARGIN, height - MARGIN),
  };
  const dx = target.x - gerald.x;
  const dy = target.y - gerald.y;
  if (Math.hypot(dx, dy) > 1) {
    gerald.angle = Math.atan2(dy, dx);
  }
}

function moveBy(dx, dy) {
  target = null;
  const nx = clamp(gerald.x + dx, MARGIN, width - MARGIN);
  const ny = clamp(gerald.y + dy, MARGIN, height - MARGIN);

  if (nx !== gerald.x || ny !== gerald.y) {
    gerald.x = nx;
    gerald.y = ny;
    gerald.angle = Math.atan2(dy, dx);
    ensureAudio();
    playClick();
    checkForIncident();
  }
}

canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  pointerDown = true;
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch {}
  canvas.focus({ preventScroll: true });
  const p = pageToCanvas(e);
  startPointerMove(p.x, p.y);
});

canvas.addEventListener('pointermove', (e) => {
  if (!pointerDown) return;
  e.preventDefault();
  const p = pageToCanvas(e);
  updatePointerTarget(p.x, p.y);
});

canvas.addEventListener('pointerup', () => {
  pointerDown = false;
});

canvas.addEventListener('pointercancel', () => {
  pointerDown = false;
  target = null;
});

window.addEventListener('blur', () => {
  pointerDown = false;
  target = null;
});

window.addEventListener('keydown', (e) => {
  const directions = {
    ArrowUp: [0, -STEP],
    ArrowDown: [0, STEP],
    ArrowLeft: [-STEP, 0],
    ArrowRight: [STEP, 0],
  };

  if (!directions[e.key]) return;
  e.preventDefault();
  const [dx, dy] = directions[e.key];
  moveBy(dx, dy);
});

window.addEventListener('resize', resize);

resize();
requestAnimationFrame(loop);
