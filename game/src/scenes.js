// Scene painters for Twin Peaks Observatory.
// Each painter draws one 600x450 picture. The right-hand twin is drawn with
// `alt` true, which flips exactly the listed differences and nothing else,
// so every difference is fair, findable, and identical in both panels'
// geometry. Stars and texture specks come from a seeded generator so both
// panels share them pixel for pixel.

export const PANEL_W = 600;
export const PANEL_H = 450;

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

function stars(ctx, seed, count, maxY) {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * PANEL_W;
    const y = rnd() * maxY;
    const r = 0.7 + rnd() * 1.7;
    ctx.globalAlpha = 0.35 + rnd() * 0.65;
    ctx.fillStyle = rnd() > 0.82 ? "#ffe9b0" : "#e8efff";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function pine(ctx, x, baseY, h, color) {
  ctx.fillStyle = "#4a3524";
  ctx.fillRect(x - 3, baseY - h * 0.14, 6, h * 0.14);
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    const w = h * (0.52 - i * 0.12);
    const y = baseY - h * (0.12 + i * 0.27);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x, y - h * 0.42);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "rgba(240,246,255,.85)";
  ctx.beginPath();
  ctx.moveTo(x - h * 0.07, baseY - h * 0.86);
  ctx.lineTo(x + h * 0.07, baseY - h * 0.86);
  ctx.lineTo(x, baseY - h * 1.02);
  ctx.closePath();
  ctx.fill();
}

function lanternPost(ctx, x, baseY, lit) {
  ctx.strokeStyle = "#2c2118";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, baseY - 74);
  ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(x, baseY - 86, 2, x, baseY - 86, 44);
    glow.addColorStop(0, "rgba(255,196,92,.85)");
    glow.addColorStop(1, "rgba(255,196,92,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 46, baseY - 132, 92, 92);
  }
  ctx.fillStyle = "#241a12";
  ctx.fillRect(x - 11, baseY - 100, 22, 28);
  ctx.fillStyle = lit ? "#ffd27a" : "#4b4238";
  ctx.fillRect(x - 7, baseY - 96, 14, 20);
  ctx.fillStyle = "#241a12";
  ctx.beginPath();
  ctx.moveTo(x - 14, baseY - 100);
  ctx.lineTo(x + 14, baseY - 100);
  ctx.lineTo(x, baseY - 112);
  ctx.closePath();
  ctx.fill();
}

// ---------------------------------------------------------------- level 1
function paintObservatory(ctx, alt) {
  sky(ctx, [[0, "#101736"], [0.55, "#24305e"], [0.78, "#4a4a78"], [1, "#6d6488"]]);
  stars(ctx, 1234, 130, 250);

  // Moon: crescent in the original, full in the twin.
  circle(ctx, 512, 66, 30, "#f6ead0");
  circle(ctx, 500, 58, 6, "#e4d3ac");
  circle(ctx, 524, 78, 4, "#e4d3ac");
  if (!alt) circle(ctx, 528, 54, 27, "#171f42");

  // Far ridge and near ridge.
  ctx.fillStyle = "#39406e";
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.lineTo(90, 196); ctx.lineTo(170, 262); ctx.lineTo(258, 172);
  ctx.lineTo(348, 258); ctx.lineTo(440, 190); ctx.lineTo(600, 286);
  ctx.lineTo(600, 450); ctx.lineTo(0, 450);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#dfe8f7";
  for (const [x, y, w] of [[258, 172, 46], [440, 190, 38], [90, 196, 34]]) {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y + 26); ctx.lineTo(x, y); ctx.lineTo(x + w / 2, y + 26);
    ctx.lineTo(x + w / 5, y + 18); ctx.lineTo(x, y + 28); ctx.lineTo(x - w / 5, y + 18);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#232a4e";
  ctx.beginPath();
  ctx.moveTo(0, 348); ctx.lineTo(150, 292); ctx.lineTo(330, 344);
  ctx.lineTo(470, 300); ctx.lineTo(600, 342); ctx.lineTo(600, 450); ctx.lineTo(0, 450);
  ctx.closePath(); ctx.fill();

  // Snowfield.
  const snow = ctx.createLinearGradient(0, 340, 0, 450);
  snow.addColorStop(0, "#cfdcf2");
  snow.addColorStop(1, "#93a7cf");
  ctx.fillStyle = snow;
  ctx.beginPath();
  ctx.moveTo(0, 372);
  ctx.quadraticCurveTo(200, 344, 380, 366);
  ctx.quadraticCurveTo(510, 380, 600, 364);
  ctx.lineTo(600, 450); ctx.lineTo(0, 450);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(250, 450);
  ctx.quadraticCurveTo(300, 408, 356, 392);
  ctx.stroke();

  // Pines; the small one at the right edge exists only in the original.
  pine(ctx, 36, 386, 118, "#1d3a34");
  pine(ctx, 84, 394, 88, "#23443c");
  pine(ctx, 392, 388, 96, "#1d3a34");
  pine(ctx, 566, 392, 122, "#23443c");
  if (!alt) pine(ctx, 524, 398, 64, "#1d3a34");

  // Observatory: stone drum, dome, slit, telescope.
  ctx.fillStyle = "#5b5f78";
  ctx.fillRect(168, 268, 150, 112);
  ctx.fillStyle = "#4a4e66";
  for (let r = 0; r < 4; r++) ctx.fillRect(168, 292 + r * 24, 150, 3);
  ctx.fillStyle = "#ffd27a";
  ctx.fillRect(196, 306, 20, 26);
  ctx.fillRect(272, 306, 20, 26);
  ctx.strokeStyle = "#333850";
  ctx.lineWidth = 3;
  ctx.strokeRect(196, 306, 20, 26);
  ctx.strokeRect(272, 306, 20, 26);
  ctx.fillStyle = "#4d5896";
  ctx.beginPath();
  ctx.arc(243, 268, 84, Math.PI, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(200,214,255,.35)";
  ctx.lineWidth = 2;
  for (const dx of [-56, -28, 28, 56]) {
    ctx.beginPath();
    ctx.moveTo(243 + dx, 268);
    ctx.quadraticCurveTo(243 + dx * 0.72, 208, 243, 188);
    ctx.stroke();
  }
  ctx.fillStyle = "#141a33";
  ctx.fillRect(232, 186, 22, 84);
  // Telescope tube poking from the slit; its lens glows gold, or teal.
  ctx.save();
  ctx.translate(243, 252);
  ctx.rotate(-0.62);
  ctx.fillStyle = "#8a6b3f";
  ctx.fillRect(-9, -96, 18, 96);
  ctx.fillStyle = "#6e5430";
  ctx.fillRect(-12, -100, 24, 12);
  circle(ctx, 0, -97, 7, alt ? "#57c7b8" : "#ffd27a");
  ctx.restore();
  // Flag on the dome: red in the original, teal in the twin.
  ctx.strokeStyle = "#d8dce8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(243, 186); ctx.lineTo(243, 150);
  ctx.stroke();
  ctx.fillStyle = alt ? "#57c7b8" : "#d94f4f";
  ctx.beginPath();
  ctx.moveTo(243, 150); ctx.lineTo(275, 158); ctx.lineTo(243, 168);
  ctx.closePath(); ctx.fill();

  // Cabin with chimney smoke; three lit windows, or the middle one dark.
  ctx.fillStyle = "#5d4230";
  ctx.fillRect(420, 300, 118, 82);
  ctx.fillStyle = "#43301f";
  ctx.beginPath();
  ctx.moveTo(408, 302); ctx.lineTo(479, 256); ctx.lineTo(550, 302);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8eefb";
  ctx.beginPath();
  ctx.moveTo(408, 302); ctx.lineTo(479, 256); ctx.lineTo(550, 302);
  ctx.lineTo(532, 302); ctx.lineTo(479, 268); ctx.lineTo(426, 302);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6e6a72";
  ctx.fillRect(512, 250, 18, 34);
  ctx.fillStyle = "rgba(235,240,250,.75)";
  const puffs = alt ? 2 : 3;
  for (let i = 0; i < puffs; i++) circle(ctx, 524 + i * 13, 238 - i * 17, 8 + i * 3.4, "rgba(235,240,250,.7)");
  for (let i = 0; i < 3; i++) {
    const lit = !(alt && i === 1);
    ctx.fillStyle = lit ? "#ffcf74" : "#2e2a33";
    ctx.fillRect(434 + i * 36, 322, 22, 26);
    ctx.strokeStyle = "#33241a";
    ctx.lineWidth = 3;
    ctx.strokeRect(434 + i * 36, 322, 22, 26);
  }
  ctx.fillStyle = "#3a2a1c";
  ctx.fillRect(470, 352, 20, 30);

  // Snowman; his scarf is red in the original, green in the twin.
  circle(ctx, 118, 404, 26, "#f2f6fd");
  circle(ctx, 118, 366, 18, "#f7faff");
  circle(ctx, 112, 362, 2.6, "#22263a");
  circle(ctx, 124, 362, 2.6, "#22263a");
  ctx.fillStyle = "#e8842c";
  ctx.beginPath();
  ctx.moveTo(118, 366); ctx.lineTo(136, 370); ctx.lineTo(118, 372);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#5d4230";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(96, 396); ctx.lineTo(66, 376);
  ctx.moveTo(140, 396); ctx.lineTo(168, 380);
  ctx.stroke();
  ctx.fillStyle = alt ? "#3f9e6e" : "#d94f4f";
  ctx.fillRect(101, 378, 34, 9);
  ctx.fillRect(124, 384, 10, 24);

  // Lantern by the path; lit in the original, dark in the twin.
  lanternPost(ctx, 338, 420, !alt);
  lanternPost(ctx, 60, 430, true);
}

// ---------------------------------------------------------------- level 2
function tent(ctx, x, baseY, w, h, cloth, stripe) {
  ctx.fillStyle = cloth;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, baseY);
  ctx.lineTo(x, baseY - h);
  ctx.lineTo(x + w / 2, baseY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = stripe;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.3, baseY);
  ctx.lineTo(x, baseY - h);
  ctx.lineTo(x - w * 0.08, baseY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#2e1c12";
  ctx.beginPath();
  ctx.moveTo(x - 13, baseY);
  ctx.lineTo(x + 2, baseY - h * 0.52);
  ctx.lineTo(x + 17, baseY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#3a281a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, baseY - h); ctx.lineTo(x, baseY - h - 16);
  ctx.stroke();
}

function camel(ctx, x, baseY, s, saddle) {
  ctx.fillStyle = "#4a2c1c";
  ctx.beginPath();
  ctx.ellipse(x, baseY - 44 * s, 42 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - 8 * s, baseY - 64 * s, 16 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#4a2c1c";
  ctx.lineWidth = 11 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 34 * s, baseY - 52 * s);
  ctx.quadraticCurveTo(x + 56 * s, baseY - 78 * s, x + 62 * s, baseY - 96 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x + 70 * s, baseY - 98 * s, 13 * s, 8 * s, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 7 * s;
  for (const dx of [-30, -16, 20, 33]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, baseY - 30 * s);
    ctx.lineTo(x + dx * s + (dx > 0 ? 3 : -3) * s, baseY);
    ctx.stroke();
  }
  ctx.strokeStyle = "#4a2c1c";
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(x - 46 * s, baseY - 52 * s);
  ctx.quadraticCurveTo(x - 56 * s, baseY - 30 * s, x - 50 * s, baseY - 14 * s);
  ctx.stroke();
  ctx.fillStyle = saddle;
  ctx.fillRect(x - 24 * s, baseY - 76 * s, 34 * s, 16 * s);
  ctx.fillStyle = "rgba(255,255,255,.35)";
  ctx.fillRect(x - 24 * s, baseY - 76 * s, 34 * s, 4 * s);
}

function jar(ctx, x, baseY, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, baseY - 16 * s, 13 * s, 17 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 6 * s, baseY - 40 * s, 12 * s, 10 * s);
  ctx.fillStyle = "rgba(255,255,255,.3)";
  ctx.fillRect(x - 13 * s, baseY - 22 * s, 26 * s, 4 * s);
}

function paintCaravan(ctx, alt) {
  sky(ctx, [[0, "#3b2a5e"], [0.42, "#8a4a6e"], [0.66, "#d97b4f"], [0.82, "#f2a65a"], [1, "#f7c873"]]);
  stars(ctx, 777, 46, 130);
  // Low sun; bigger in the twin.
  const sunR = alt ? 46 : 34;
  const glow = ctx.createRadialGradient(300, 268, 8, 300, 268, 150);
  glow.addColorStop(0, "rgba(255,214,140,.9)");
  glow.addColorStop(1, "rgba(255,214,140,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(140, 110, 320, 320);
  circle(ctx, 300, 268, sunR, "#ffd98c");

  // Birds; one of the flock is missing in the twin.
  ctx.strokeStyle = "#2e2140";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  const birds = [[118, 92], [158, 74], [198, 100], [430, 80], [468, 102]];
  birds.forEach(([x, y], i) => {
    if (alt && i === 2) return;
    ctx.beginPath();
    ctx.moveTo(x - 11, y);
    ctx.quadraticCurveTo(x - 4, y - 7, x, y);
    ctx.quadraticCurveTo(x + 4, y - 7, x + 11, y);
    ctx.stroke();
  });

  // Dunes.
  ctx.fillStyle = "#c97e4a";
  ctx.beginPath();
  ctx.moveTo(0, 318);
  ctx.quadraticCurveTo(170, 268, 340, 306);
  ctx.quadraticCurveTo(480, 334, 600, 300);
  ctx.lineTo(600, 450); ctx.lineTo(0, 450);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#a85f36";
  ctx.beginPath();
  ctx.moveTo(0, 368);
  ctx.quadraticCurveTo(210, 326, 420, 362);
  ctx.quadraticCurveTo(530, 380, 600, 362);
  ctx.lineTo(600, 450); ctx.lineTo(0, 450);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,220,170,.45)";
  ctx.lineWidth = 2;
  for (const [x, y, w] of [[70, 402, 90], [330, 420, 120], [470, 398, 80]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 9, x + w, y);
    ctx.stroke();
  }

  // Palm; three coconuts in the original, two in the twin.
  ctx.strokeStyle = "#5d3a22";
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(66, 392);
  ctx.quadraticCurveTo(84, 310, 118, 252);
  ctx.stroke();
  ctx.strokeStyle = "#2f6e4a";
  ctx.lineWidth = 6;
  for (const a of [-2.75, -2.25, -1.75, -1.2, -0.65, -0.15]) {
    ctx.beginPath();
    ctx.moveTo(118, 252);
    ctx.quadraticCurveTo(
      118 + Math.cos(a) * 52, 252 + Math.sin(a) * 40 - 14,
      118 + Math.cos(a) * 88, 252 + Math.sin(a) * 52 + 26,
    );
    ctx.stroke();
  }
  const nuts = alt ? 2 : 3;
  for (let i = 0; i < nuts; i++) circle(ctx, 108 + i * 13, 262 + (i % 2) * 7, 7, "#6e4a26");

  // Tents; the big tent's stripe changes colour in the twin.
  tent(ctx, 196, 392, 150, 104, "#e8d9b8", alt ? "#3f7d8c" : "#b84a3f");
  tent(ctx, 404, 398, 118, 82, "#dfc9a4", "#7a4a8c");
  tent(ctx, 516, 388, 92, 64, "#e8d9b8", "#b84a3f");

  // String of lanterns between the tents; one hangs dark in the twin.
  ctx.strokeStyle = "rgba(46,28,18,.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(238, 306);
  ctx.quadraticCurveTo(310, 344, 374, 330);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    const x = 238 + (374 - 238) * t;
    const y = 306 + (330 - 306) * t + Math.sin(t * Math.PI) * 20;
    const lit = !(alt && i === 2);
    if (lit) {
      const g = ctx.createRadialGradient(x, y + 10, 1, x, y + 10, 22);
      g.addColorStop(0, "rgba(255,205,110,.9)");
      g.addColorStop(1, "rgba(255,205,110,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - 23, y - 13, 46, 46);
    }
    ctx.fillStyle = lit ? "#ffcf74" : "#5a4636";
    ctx.fillRect(x - 5, y + 2, 10, 15);
  }

  // Camels; the nearer saddle is crimson, or indigo in the twin.
  camel(ctx, 96, 436, 0.82, alt ? "#3a4a9e" : "#b03040");
  camel(ctx, 500, 440, 0.62, "#7a4a8c");

  // Campfire; taller flames in the twin.
  ctx.fillStyle = "#4a2c1c";
  ctx.save();
  ctx.translate(306, 424);
  ctx.rotate(0.5); ctx.fillRect(-26, -4, 52, 8);
  ctx.rotate(-1.0); ctx.fillRect(-26, -4, 52, 8);
  ctx.restore();
  const flameH = alt ? 62 : 42;
  for (const [dx, w, color] of [[0, 30, "#e86a2c"], [-7, 20, "#f29a3f"], [6, 14, "#ffd27a"]]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(306 + dx - w / 2, 422);
    ctx.quadraticCurveTo(306 + dx - w / 3, 422 - flameH * 0.6, 306 + dx, 422 - flameH);
    ctx.quadraticCurveTo(306 + dx + w / 3, 422 - flameH * 0.6, 306 + dx + w / 2, 422);
    ctx.closePath(); ctx.fill();
  }
  circle(ctx, 306, 428, 30, "rgba(255,170,80,.18)");

  // Jars by the big tent; one jar is gone in the twin.
  jar(ctx, 140, 430, 1, "#9e5638");
  jar(ctx, 168, 434, 0.78, "#7a6a9e");
  if (!alt) jar(ctx, 196, 430, 0.92, "#b87a44");

  // Cactus with a flower; the flower blooms only in the twin.
  ctx.fillStyle = "#2f6e4a";
  ctx.beginPath();
  ctx.ellipse(562, 420, 13, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(540, 404, 9, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(540, 416, 14, 9);
  if (alt) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      circle(ctx, 562 + Math.cos(a) * 7, 384 + Math.sin(a) * 7, 6, "#ef7d9e");
    }
    circle(ctx, 562, 384, 5, "#ffd27a");
  }

  // Rug and crates.
  ctx.fillStyle = "#8c3a4a";
  ctx.beginPath();
  ctx.moveTo(232, 440); ctx.lineTo(268, 420); ctx.lineTo(352, 420); ctx.lineTo(386, 440);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e8d9b8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(252, 440); ctx.lineTo(282, 420);
  ctx.moveTo(366, 440); ctx.lineTo(338, 420);
  ctx.stroke();
  ctx.fillStyle = "#7a5636";
  ctx.fillRect(438, 408, 34, 30);
  ctx.strokeStyle = "#553a22";
  ctx.strokeRect(438, 408, 34, 30);
  ctx.beginPath();
  ctx.moveTo(438, 408); ctx.lineTo(472, 438);
  ctx.moveTo(472, 408); ctx.lineTo(438, 438);
  ctx.stroke();
}

// ---------------------------------------------------------------- level 3
function gear(ctx, x, y, r, teeth, color, hole) {
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillRect(r * 0.82, -r * 0.13, r * 0.3, r * 0.26);
    ctx.restore();
  }
  circle(ctx, x, y, r, color);
  circle(ctx, x, y, r * 0.34, hole);
  ctx.strokeStyle = "rgba(0,0,0,.25)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.36, y + Math.sin(a) * r * 0.36);
    ctx.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8);
    ctx.stroke();
  }
}

function clockFace(ctx, x, y, r, hourAngle, minuteAngle) {
  circle(ctx, x, y, r + 6, "#6e4a26");
  circle(ctx, x, y, r, "#f3ead8");
  ctx.fillStyle = "#33302a";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82, i % 3 === 0 ? 3.4 : 1.8, "#33302a");
  }
  ctx.strokeStyle = "#33302a";
  ctx.lineCap = "round";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(hourAngle) * r * 0.52, y - Math.cos(hourAngle) * r * 0.52);
  ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(minuteAngle) * r * 0.78, y - Math.cos(minuteAngle) * r * 0.78);
  ctx.stroke();
  circle(ctx, x, y, 4, "#b84a3f");
}

function paintClockTower(ctx, alt) {
  // Panelled wall and floorboards.
  ctx.fillStyle = "#3d3350";
  ctx.fillRect(0, 0, PANEL_W, 352);
  ctx.fillStyle = "rgba(255,255,255,.05)";
  for (let x = 0; x < PANEL_W; x += 75) ctx.fillRect(x, 0, 34, 352);
  ctx.fillStyle = "#5d4230";
  ctx.fillRect(0, 352, PANEL_W, 98);
  ctx.strokeStyle = "rgba(0,0,0,.3)";
  ctx.lineWidth = 2;
  for (let y = 372; y < 450; y += 20) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke();
  }
  // Rug.
  ctx.fillStyle = "#7a3a52";
  ctx.beginPath();
  ctx.ellipse(300, 420, 190, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e8c9a0";
  ctx.beginPath();
  ctx.ellipse(300, 420, 158, 18, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Round window with the night sky; one extra star shines in the twin.
  circle(ctx, 300, 128, 86, "#6e4a26");
  circle(ctx, 300, 128, 76, "#16204a");
  ctx.save();
  ctx.beginPath();
  ctx.arc(300, 128, 76, 0, Math.PI * 2);
  ctx.clip();
  stars(ctx, 4242, 60, 210);
  circle(ctx, 338, 92, 17, "#f6ead0");
  circle(ctx, 348, 86, 15, "#16204a");
  if (alt) {
    ctx.fillStyle = "#ffe9b0";
    ctx.beginPath();
    const sx = 252, sy = 84;
    ctx.moveTo(sx, sy - 13); ctx.lineTo(sx + 3.4, sy - 3.4); ctx.lineTo(sx + 13, sy);
    ctx.lineTo(sx + 3.4, sy + 3.4); ctx.lineTo(sx, sy + 13); ctx.lineTo(sx - 3.4, sy + 3.4);
    ctx.lineTo(sx - 13, sy); ctx.lineTo(sx - 3.4, sy - 3.4);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#232a4e";
  ctx.beginPath();
  ctx.moveTo(224, 204); ctx.lineTo(286, 150); ctx.lineTo(340, 188); ctx.lineTo(376, 162);
  ctx.lineTo(376, 204); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#6e4a26";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(300, 52); ctx.lineTo(300, 204);
  ctx.moveTo(224, 128); ctx.lineTo(376, 128);
  ctx.stroke();

  // Gears on the wall; the small gear is brass, or copper in the twin.
  gear(ctx, 96, 104, 46, 10, "#8a6b3f", "#3d3350");
  gear(ctx, 158, 168, 30, 8, alt ? "#b87347" : "#c9a44f", "#3d3350");
  gear(ctx, 84, 196, 24, 8, "#6e7a8c", "#3d3350");
  gear(ctx, 512, 84, 34, 9, "#8a6b3f", "#3d3350");

  // Wall clock; it tells a different time in the twin.
  clockFace(ctx, 492, 196, 44, alt ? 2.6 : 5.2, alt ? 0.9 : 3.6);

  // Grandfather pendulum under the window; round bob, or a star in the twin.
  ctx.fillStyle = "#4a3524";
  ctx.fillRect(268, 232, 64, 132);
  ctx.fillStyle = "#2e2140";
  ctx.fillRect(278, 244, 44, 96);
  ctx.strokeStyle = "#c9a44f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(300, 248); ctx.lineTo(300, 316);
  ctx.stroke();
  if (alt) {
    ctx.fillStyle = "#f2b84b";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 17 : 7.5;
      const px = 300 + Math.cos(a) * r;
      const py = 326 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else {
    circle(ctx, 300, 326, 15, "#f2b84b");
    circle(ctx, 295, 321, 4, "#ffe1a0");
  }

  // Bookshelf; one spine changes colour in the twin.
  ctx.fillStyle = "#4a3524";
  ctx.fillRect(36, 252, 168, 10);
  ctx.fillRect(36, 318, 168, 10);
  const spines = ["#b84a3f", "#3f7d8c", "#c9a44f", "#5d7a4a", "#7a4a8c", "#b87a44", "#4a5d9e", "#a03a52"];
  spines.forEach((color, i) => {
    const h = 44 + ((i * 13) % 16);
    ctx.fillStyle = alt && i === 3 ? "#e86a2c" : color;
    ctx.fillRect(44 + i * 20, 252 - h, 16, h);
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.fillRect(44 + i * 20, 252 - h + 6, 16, 3);
  });
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = spines[(i + 3) % spines.length];
    ctx.fillRect(48 + i * 21, 282, 17, 36);
  }
  jar(ctx, 178, 318, 0.8, "#3f7d8c");

  // Workbench with lamp, teapot and tools.
  ctx.fillStyle = "#5d4230";
  ctx.fillRect(372, 330, 196, 14);
  ctx.fillRect(384, 344, 14, 62);
  ctx.fillRect(542, 344, 14, 62);
  // Lamp; its shade is green, or amber in the twin.
  const lampGlow = ctx.createRadialGradient(416, 282, 4, 416, 282, 86);
  lampGlow.addColorStop(0, "rgba(255,214,140,.55)");
  lampGlow.addColorStop(1, "rgba(255,214,140,0)");
  ctx.fillStyle = lampGlow;
  ctx.fillRect(326, 192, 180, 180);
  ctx.strokeStyle = "#2c2118";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(416, 330); ctx.lineTo(416, 292);
  ctx.stroke();
  ctx.fillStyle = alt ? "#e8a13f" : "#2f7a5e";
  ctx.beginPath();
  ctx.moveTo(388, 292); ctx.lineTo(444, 292); ctx.lineTo(430, 260); ctx.lineTo(402, 260);
  ctx.closePath(); ctx.fill();
  circle(ctx, 416, 294, 7, "#ffd98c");
  // Teapot; steam curls only in the original.
  ctx.fillStyle = "#3f7d8c";
  ctx.beginPath();
  ctx.ellipse(486, 312, 26, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(508, 306); ctx.lineTo(532, 292); ctx.lineTo(534, 302); ctx.lineTo(512, 316);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#3f7d8c";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(458, 310, 12, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  circle(ctx, 486, 292, 6, "#2c5a66");
  if (!alt) {
    ctx.strokeStyle = "rgba(240,246,255,.8)";
    ctx.lineWidth = 3.4;
    for (const dx of [-6, 7]) {
      ctx.beginPath();
      ctx.moveTo(530 + dx, 284);
      ctx.bezierCurveTo(524 + dx, 268, 538 + dx, 258, 530 + dx, 242);
      ctx.stroke();
    }
  }
  // Scattered gears and a magnifying glass on the bench.
  gear(ctx, 540, 318, 13, 8, "#c9a44f", "#5d4230");
  ctx.strokeStyle = "#8a6b3f";
  ctx.lineWidth = 4;
  circle(ctx, 448, 320, 11, "rgba(190,225,255,.35)");
  ctx.beginPath();
  ctx.arc(448, 320, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(456, 328); ctx.lineTo(470, 340);
  ctx.stroke();

  // Framed picture; a moon in the original, a sun in the twin.
  ctx.fillStyle = "#6e4a26";
  ctx.fillRect(150, 52, 62, 76);
  ctx.fillStyle = "#1c2a52";
  ctx.fillRect(157, 59, 48, 62);
  if (alt) {
    circle(ctx, 181, 84, 13, "#ffd98c");
    ctx.strokeStyle = "#ffd98c";
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(181 + Math.cos(a) * 17, 84 + Math.sin(a) * 17);
      ctx.lineTo(181 + Math.cos(a) * 23, 84 + Math.sin(a) * 23);
      ctx.stroke();
    }
  } else {
    circle(ctx, 186, 84, 13, "#f6ead0");
    circle(ctx, 194, 78, 11, "#1c2a52");
  }
  ctx.fillStyle = "#2e4a3a";
  ctx.beginPath();
  ctx.moveTo(157, 121); ctx.lineTo(181, 100); ctx.lineTo(205, 121);
  ctx.closePath(); ctx.fill();

  // Cat asleep on the rug; its tail curls the other way in the twin.
  ctx.fillStyle = "#2b2733";
  ctx.beginPath();
  ctx.ellipse(150, 414, 44, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, 188, 402, 16, "#2b2733");
  ctx.beginPath();
  ctx.moveTo(178, 392); ctx.lineTo(180, 378); ctx.lineTo(189, 388);
  ctx.moveTo(192, 388); ctx.lineTo(200, 377); ctx.lineTo(202, 392);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2b2733";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (alt) {
    ctx.moveTo(108, 414);
    ctx.quadraticCurveTo(78, 410, 76, 386);
  } else {
    ctx.moveTo(108, 420);
    ctx.quadraticCurveTo(80, 430, 62, 416);
  }
  ctx.stroke();
  ctx.strokeStyle = "#f3ead8";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(184, 402); ctx.lineTo(192, 402);
  ctx.stroke();
}

export const LEVELS = [
  {
    name: "Alpine Observatory",
    seconds: 180,
    paint: paintObservatory,
    differences: [
      { x: 512, y: 66, r: 40, label: "The moon is full in the twin" },
      { x: 258, y: 158, r: 34, label: "The dome flag changed colour" },
      { x: 300, y: 168, r: 34, label: "The telescope lens glows teal" },
      { x: 470, y: 335, r: 36, label: "The cabin's middle window went dark" },
      { x: 530, y: 222, r: 38, label: "A smoke puff is missing" },
      { x: 524, y: 366, r: 38, label: "A small pine vanished" },
      { x: 118, y: 392, r: 42, label: "The snowman's scarf is green" },
      { x: 338, y: 346, r: 38, label: "The path lantern is dark" },
    ],
  },
  {
    name: "Caravan Dusk",
    seconds: 210,
    paint: paintCaravan,
    differences: [
      { x: 300, y: 268, r: 54, label: "The sun grew" },
      { x: 198, y: 100, r: 30, label: "A bird left the flock" },
      { x: 118, y: 262, r: 32, label: "A coconut is missing" },
      { x: 172, y: 346, r: 44, label: "The big tent's stripe changed colour" },
      { x: 306, y: 336, r: 34, label: "A string lantern went dark" },
      { x: 96, y: 376, r: 46, label: "The camel's saddle is indigo" },
      { x: 306, y: 392, r: 44, label: "The campfire flames grew taller" },
      { x: 196, y: 408, r: 34, label: "A jar is missing" },
      { x: 562, y: 384, r: 32, label: "The cactus flowered" },
    ],
  },
  {
    name: "Clockmaker's Tower",
    seconds: 240,
    paint: paintClockTower,
    differences: [
      { x: 252, y: 84, r: 30, label: "A bright star appeared in the window" },
      { x: 158, y: 168, r: 40, label: "The small gear turned copper" },
      { x: 181, y: 90, r: 40, label: "The picture shows a sun" },
      { x: 492, y: 196, r: 54, label: "The wall clock tells another time" },
      { x: 300, y: 326, r: 34, label: "The pendulum bob is a star" },
      { x: 110, y: 222, r: 38, label: "A book spine changed colour" },
      { x: 416, y: 278, r: 42, label: "The lamp shade is amber" },
      { x: 532, y: 268, r: 40, label: "The teapot stopped steaming" },
      { x: 84, y: 404, r: 44, label: "The cat's tail curls upward" },
    ],
  },
];
