// Twin Peaks Observatory — game state, input, HUD and the render loop.
// The pictures themselves live in scenes.js; sounds in audio.js.
import { LEVELS, PANEL_W, PANEL_H } from "./scenes.js";
import { playFind, playMiss, playHint, playWin, playLose } from "./audio.js";

const $ = (id) => document.getElementById(id);
const panels = [$("leftPanel"), $("rightPanel")];
const params = new URLSearchParams(location.search);

const state = {
  level: 0,
  found: new Set(),
  score: 0,
  streak: 1,
  hints: 3,
  timeLeft: 0,
  playing: false,
  hintAt: null,
  hintUntil: 0,
  misses: [],
  particles: [],
  crosshair: { x: PANEL_W / 2, y: PANEL_H / 2, panel: 1, visible: false },
  lens: false,
  mouse: null,
  lastTick: performance.now(),
};

function level() {
  return LEVELS[state.level];
}

function startLevel(index, keepScore = true) {
  state.level = index;
  state.found = new Set();
  state.hints = 3;
  state.streak = 1;
  state.timeLeft = level().seconds;
  state.playing = true;
  state.hintAt = null;
  state.misses = [];
  state.particles = [];
  if (!keepScore) state.score = 0;
  $("overlay").hidden = true;
  document.querySelectorAll(".levelBtn").forEach((btn, i) => {
    btn.classList.toggle("active", i === index);
  });
  syncHud();
}

function syncHud() {
  const total = level().differences.length;
  const found = state.found.size;
  $("remaining").textContent = String(total - found);
  $("foundCount").textContent = `${found} / ${total}`;
  $("score").textContent = String(state.score);
  $("streak").textContent = `×${state.streak}`;
  $("hintsLeft").textContent = String(state.hints);
  $("hintBtn").disabled = state.hints <= 0 || !state.playing;
  const mins = Math.floor(Math.max(0, state.timeLeft) / 60);
  const secs = Math.floor(Math.max(0, state.timeLeft) % 60);
  $("clock").textContent = `${mins}:${String(secs).padStart(2, "0")}`;
  $("clock").classList.toggle("low", state.timeLeft <= 30 && state.playing);
  $("dots").innerHTML = level().differences
    .map((_, i) => `<i class="${state.found.has(i) ? "on" : ""}"></i>`)
    .join("");
}

function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 34 + Math.random() * 95;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 26,
      born: performance.now(),
      hue: [46, 168, 350][i % 3],
    });
  }
}

function guess(x, y) {
  if (!state.playing) return;
  const diffs = level().differences;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  if (best >= 0) {
    state.found.add(best);
    const d = diffs[best];
    state.score += 100 * state.streak;
    state.streak = Math.min(state.streak + 1, 9);
    if (state.hintAt === best) state.hintAt = null;
    burst(d.x, d.y);
    playFind(state.streak);
    if (state.found.size === diffs.length) finishLevel(true);
  } else {
    state.streak = 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.score = Math.max(0, state.score - 25);
    state.misses.push({ x, y, at: performance.now() });
    playMiss();
    if (state.timeLeft <= 0) finishLevel(false);
  }
  syncHud();
}

function finishLevel(won) {
  state.playing = false;
  const total = level().differences.length;
  if (won) {
    const bonus = Math.round(state.timeLeft) * 2;
    state.score += bonus;
    playWin();
    $("overlayTitle").textContent = `${level().name} — complete!`;
    $("overlayText").textContent =
      `All ${total} differences found with ${Math.ceil(state.timeLeft)}s to spare. Time bonus +${bonus}. Score ${state.score}.`;
    $("overlayBtn").textContent = state.level < LEVELS.length - 1 ? "Next level" : "Play again from level 1";
  } else {
    playLose();
    $("overlayTitle").textContent = "The light faded…";
    $("overlayText").textContent =
      `You found ${state.found.size} of ${total}. The unfound differences are ringed in rose — study them, then try again.`;
    $("overlayBtn").textContent = "Retry level";
  }
  $("overlay").hidden = false;
  syncHud();
}

function useHint() {
  if (!state.playing || state.hints <= 0) return;
  const open = level().differences
    .map((d, i) => i)
    .filter((i) => !state.found.has(i));
  if (!open.length) return;
  state.hintAt = open[Math.floor(Math.random() * open.length)];
  state.hintUntil = performance.now() + 2600;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 50);
  playHint();
  syncHud();
}

function drawPanel(ctx, alt, now) {
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  level().paint(ctx, alt);

  // Found markers ring the difference in both pictures.
  level().differences.forEach((d, i) => {
    const isFound = state.found.has(i);
    const revealed = !state.playing && !isFound && !$("overlay").hidden;
    if (!isFound && !revealed) return;
    ctx.strokeStyle = isFound ? "#57c7b8" : "#ef7d7d";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.75)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 0.72 + 3.4, 0, Math.PI * 2);
    ctx.stroke();
    if (isFound) {
      ctx.fillStyle = "#57c7b8";
      ctx.beginPath();
      ctx.arc(d.x + d.r * 0.72, d.y - d.r * 0.72, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0d2b27";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(d.x + d.r * 0.72 - 3.6, d.y - d.r * 0.72);
      ctx.lineTo(d.x + d.r * 0.72 - 0.8, d.y - d.r * 0.72 + 3);
      ctx.lineTo(d.x + d.r * 0.72 + 4, d.y - d.r * 0.72 - 3.4);
      ctx.stroke();
    }
  });

  // Hint pulse.
  if (state.hintAt !== null && now < state.hintUntil) {
    const d = level().differences[state.hintAt];
    const phase = (now % 700) / 700;
    ctx.strokeStyle = `rgba(242,184,75,${1 - phase})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(d.x, d.y, 14 + phase * (d.r + 16), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Wrong-click crosses fade out.
  state.misses = state.misses.filter((m) => now - m.at < 650);
  for (const m of state.misses) {
    const a = 1 - (now - m.at) / 650;
    ctx.strokeStyle = `rgba(239,90,90,${a})`;
    ctx.lineWidth = 3.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(m.x - 10, m.y - 10); ctx.lineTo(m.x + 10, m.y + 10);
    ctx.moveTo(m.x + 10, m.y - 10); ctx.lineTo(m.x - 10, m.y + 10);
    ctx.stroke();
  }

  // Sparkles on a find.
  state.particles = state.particles.filter((p) => now - p.born < 780);
  for (const p of state.particles) {
    const t = (now - p.born) / 1000;
    const x = p.x + p.vx * t;
    const y = p.y + p.vy * t + 130 * t * t;
    ctx.fillStyle = `hsla(${p.hue}, 85%, 68%, ${1 - t / 0.78})`;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCrosshair(ctx) {
  const c = state.crosshair;
  if (!c.visible || !state.playing) return;
  ctx.strokeStyle = "#f2b84b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(c.x, c.y, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(c.x - 25, c.y); ctx.lineTo(c.x - 9, c.y);
  ctx.moveTo(c.x + 9, c.y); ctx.lineTo(c.x + 25, c.y);
  ctx.moveTo(c.x, c.y - 25); ctx.lineTo(c.x, c.y - 9);
  ctx.moveTo(c.x, c.y + 9); ctx.lineTo(c.x, c.y + 25);
  ctx.stroke();
}

function drawLens(ctx, sourceCanvas) {
  if (!state.lens || !state.mouse || !state.playing) return;
  const { x, y } = state.mouse;
  const R = 74;
  const zoom = 2.1;
  // Snapshot first: drawing a canvas into itself would feed back.
  const snapshot = document.createElement("canvas");
  snapshot.width = PANEL_W;
  snapshot.height = PANEL_H;
  snapshot.getContext("2d").drawImage(sourceCanvas, 0, 0);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(
    snapshot,
    x - R / zoom, y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
    x - R, y - R, R * 2, R * 2,
  );
  ctx.restore();
  ctx.strokeStyle = "#f2b84b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(242,184,75,.6)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + R * 0.72, y + R * 0.72);
  ctx.lineTo(x + R * 1.06, y + R * 1.06);
  ctx.stroke();
}

function frame(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.playing && !params.has("still")) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      finishLevel(false);
    } else if (Math.floor(state.timeLeft) !== Math.floor(state.timeLeft + dt)) {
      syncHud();
    }
  }
  panels.forEach((canvas, i) => {
    const ctx = canvas.getContext("2d");
    drawPanel(ctx, i === 1, now);
    if (state.crosshair.panel === i) drawCrosshair(ctx);
    if (state.mouse && state.mouse.panel === i) drawLens(ctx, canvas);
  });
  requestAnimationFrame(frame);
}

function panelPos(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

panels.forEach((canvas, i) => {
  canvas.addEventListener("click", (event) => {
    const pos = panelPos(event, canvas);
    state.crosshair = { ...pos, panel: i, visible: false };
    guess(pos.x, pos.y);
  });
  canvas.addEventListener("mousemove", (event) => {
    state.mouse = { ...panelPos(event, canvas), panel: i };
  });
  canvas.addEventListener("mouseleave", () => {
    if (state.mouse && state.mouse.panel === i) state.mouse = null;
  });
});

document.querySelectorAll(".levelBtn").forEach((btn) => {
  btn.addEventListener("click", () => startLevel(Number(btn.dataset.level)));
});
$("hintBtn").addEventListener("click", useHint);
$("restartBtn").addEventListener("click", () => startLevel(state.level));
$("lensBtn").addEventListener("click", () => {
  state.lens = !state.lens;
  $("lensBtn").classList.toggle("active", state.lens);
});
$("overlayBtn").addEventListener("click", () => {
  const won = state.found.size === level().differences.length;
  if (won && state.level < LEVELS.length - 1) startLevel(state.level + 1);
  else if (won) startLevel(0, false);
  else startLevel(state.level);
});

window.addEventListener("keydown", (event) => {
  const c = state.crosshair;
  const step = event.shiftKey ? 26 : 11;
  const moves = {
    ArrowLeft: [-step, 0], ArrowRight: [step, 0],
    ArrowUp: [0, -step], ArrowDown: [0, step],
  };
  if (moves[event.key]) {
    c.visible = true;
    c.x = Math.min(PANEL_W - 6, Math.max(6, c.x + moves[event.key][0]));
    c.y = Math.min(PANEL_H - 6, Math.max(6, c.y + moves[event.key][1]));
    event.preventDefault();
  } else if (event.key === "Enter" || event.key === " ") {
    if (c.visible) {
      guess(c.x, c.y);
      event.preventDefault();
    }
  } else if (event.key === "Tab") {
    c.panel = c.panel === 0 ? 1 : 0;
    c.visible = true;
    event.preventDefault();
  } else if (event.key.toLowerCase() === "h") useHint();
  else if (event.key.toLowerCase() === "m") $("lensBtn").click();
  else if (event.key.toLowerCase() === "r") startLevel(state.level);
  else if (["1", "2", "3"].includes(event.key)) startLevel(Number(event.key) - 1);
});

// Screenshot staging: ?level=1&found=4&still=1 opens mid-hunt, timer held.
const startAt = Math.min(LEVELS.length - 1, Math.max(0, Number(params.get("level") || 0)));
startLevel(startAt, false);
const preFound = Math.min(level().differences.length - 1, Math.max(0, Number(params.get("found") || 0)));
for (let i = 0; i < preFound; i++) {
  state.found.add(i);
  state.score += 100 * (i + 1);
}
state.streak = preFound + 1;
if (params.has("time")) state.timeLeft = Number(params.get("time"));
if (params.has("lens")) {
  state.lens = true;
  $("lensBtn").classList.add("active");
  const d = level().differences[preFound] || level().differences[0];
  state.mouse = { x: d.x + 60, y: d.y + 44, panel: 1 };
}
syncHud();
requestAnimationFrame(frame);

// Exposed for local play-testing in the console.
window.__twinPeaks = { state, guess, startLevel, LEVELS };
