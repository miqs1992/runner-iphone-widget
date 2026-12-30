__parts(); const { picture, front, places, GROUND } = (() => {
  // Paints a color that is computed for each point, as rows of gradients.
  const shade = (c, x, y, w, h, colorAt, samples = 12000) => {
    const step = Math.max(Math.sqrt(w * h / samples), 0.5), cols = Math.ceil(w / step) + 4, rows = Math.ceil(h / step) + 4;
    const left = x - 2 * step, top = y - 2 * step, hex = Array.from({ length: 256 }, (_, n) => (n + 256).toString(16).slice(1));
    const part = v => hex[v > 0 ? v < 1 ? v * 255 + 0.5 | 0 : 255 : 0];
    // A blur ignores the transform, so it needs the scale.
    const m = c.getTransform(), zoom = Math.hypot(m.c, m.d);
    c.layer({ filter: "blur(" + step * 0.45 * zoom + "px)" }, () => {
      for (let j = 0; j < rows; j++) {
        const row = [];
        for (let i = 0; i <= cols; i++) {
          const p = colorAt(left + i * step, top + (j + 0.5) * step);
          row.push("#" + part(p[0]) + part(p[1]) + part(p[2]));
        }
        // A gradient holds 64 stops.
        for (let from = 0; from < cols; from += 63) {
          const n = Math.min(63, cols - from), start = left + from * step, g = c.createLinearGradient(start, 0, start + n * step, 0);
          for (let i = 0; i <= n; i++) g.addColorStop(i / n, row[from + i]);
          c.fillStyle = g;
          c.fillRect(start, top + j * step, n * step + 1, step + 1);
        }
      }
    });
  };
  // For art that has no front or places of its own.
  const front = () => {}, places = () => [];
  const art = (() => {
// Composition: slabs of clear glass float over a sky; the recommended hour is the one slab of lit amber glass.
// Under them runs a running track: its lanes sweep across the frame and bend where the glass refracts them.
// Light: from the top left. Rims catch it at two opposite corners, the shadow falls down and right.
// Lettering: rounded system figures, heavy on amber in dark ink, white on clear glass.
// 1 lens: the scene is drawn again inside each slab, enlarged, so lanes jump at the edge.
// 2 rim: thin bright line, bright at two corners and nearly gone between them. 3 a soft inner glow along the edge.
// 4 colored light: the amber slab throws a warm glow on the sky. 5 weather glyphs are small glass bodies with their own light.
// Layers: d.layer "back" paints the sky and the 2 knobs, which stay still; "front" paints the date and the glass, which slide to another day.
const GROUND = "#0B2440";
const SKY = {
  day: ["#0A3F8C", "#1868B4", "#57C7FF", "#2F6BFF"],
  dawn: ["#132A63", "#8A4553", "#FF9A6B", "#4C6FE0"],
  rain: ["#0D2A44", "#1F566F", "#4FB9C9", "#2C6FB0"],
  snow: ["#1F3B60", "#3C6890", "#A9DCFF", "#5C86D6"],
  night: ["#070E28", "#183569", "#3F7BE0", "#2A9DB0"],
  done: ["#06302A", "#0E5A4A", "#4FE0A0", "#1C8A6E"], // the run is done: a deep green evening of rest
};
const GREEN = "#7CF0A8";
const INK = "#2B1503", WHITE = "#FFFFFF", SOFT = "rgba(255,255,255,0.86)", CHANCE = "#E4F6FF";
const F = (size, weight = 600) => `${weight} ${size}px ui-rounded`;
const backOnly = d => d.layer === "back", frontOnly = d => d.layer === "front";
function T(c, s, x, y, font, color = WHITE, align = "left", max) {
  c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = "alphabetic";
  max ? c.fillText(s, x, y, max) : c.fillText(s, x, y);
}
function orb(c, x, y, r, color, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, color + "00");
  c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
}
function scene(c, w, h, d, q = 1) {
  const p = SKY[d.sky] || SKY.night;
  const g = c.createLinearGradient(0, 0, w * 0.25, h);
  g.addColorStop(0, p[0]); g.addColorStop(1, p[1]);
  c.fillStyle = g; c.fillRect(-14, -4, w + 28, h + 8);
  const m = Math.max(w, h);
  orb(c, w * 0.92, h * 0.02, m * 0.5, p[2], 0.34);
  orb(c, w * 0.05, h * 0.95, m * 0.55, p[3], 0.42);
  // the track
  const cx = w * 1.02, cy = h * 1.28, k = Math.max(h, w * 0.62);
  c.save(); c.lineCap = "butt";
  for (let i = 0; i < 7; i++) {
    const r = k * (0.62 + i * 0.105);
    c.beginPath(); c.ellipse(cx, cy, r * 1.35, r, -0.18, Math.PI * 0.9, Math.PI * 2.02);
    c.strokeStyle = `rgba(255,255,255,${(0.3 - i * 0.03) * q})`; c.lineWidth = 1.6; c.stroke();
  }
  c.beginPath(); c.ellipse(cx, cy, k * 0.725 * 1.35, k * 0.725, -0.18, Math.PI * 0.9, Math.PI * 2.02);
  c.strokeStyle = p[2]; c.globalAlpha = 0.16; c.lineWidth = k * 0.1; c.stroke();
  c.restore();
}
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
function rim(c, x, y, w, h, r, a) {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.3, `rgba(255,255,255,${a * 0.28})`);
  g.addColorStop(0.68, `rgba(255,255,255,${a * 0.18})`); g.addColorStop(1, `rgba(255,255,255,${a * 0.8})`);
  rr(c, x + 0.6, y + 0.6, w - 1.2, h - 1.2, r - 0.6); c.strokeStyle = g; c.lineWidth = 1.2; c.stroke();
}
function glass(c, W, H, d, x, y, w, h, r, lit) {
  c.save();
  c.shadowColor = lit ? "rgba(255,150,60,0.55)" : "rgba(0,8,28,0.38)"; c.shadowBlur = lit ? 18 : 12; c.shadowOffsetY = lit ? 3 : 5;
  rr(c, x, y, w, h, r); c.fillStyle = lit ? "#FFB45E" : "#16355A"; c.fill(); c.restore();
  c.save(); rr(c, x, y, w, h, r); c.clip();
  // the lens: the same world, larger
  const mx = x + w / 2, my = y + h / 2;
  c.save(); c.translate(mx, my); c.scale(1.35, 1.35); c.translate(-mx, -my + 6); scene(c, W, H, d, 0.45); c.restore();
  if (!lit) { c.fillStyle = "rgba(4,18,44,0.2)"; c.fillRect(x, y, w, h); }
  if (lit) {
    const g = c.createLinearGradient(x, y, x + w * 0.7, y + h);
    g.addColorStop(0, "rgba(255,236,170,0.96)"); g.addColorStop(0.5, "rgba(255,200,110,0.93)"); g.addColorStop(1, "rgba(255,158,84,0.92)");
    c.fillStyle = g; c.fillRect(x, y, w, h);
    orb(c, x + w * 0.2, y, Math.min(w, h * 1.6) * 0.7, "#FFFFFF", 0.5);
  } else {
    const g = c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, "rgba(255,255,255,0.17)"); g.addColorStop(0.5, "rgba(255,255,255,0.05)"); g.addColorStop(1, "rgba(255,255,255,0.11)");
    c.fillStyle = g; c.fillRect(x, y, w, h);
  }
  // light caught inside the edge
  c.save(); c.filter = "blur(3px)"; rr(c, x, y, w, h, r); c.strokeStyle = lit ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.34)"; c.lineWidth = 5; c.stroke(); c.restore();
  c.restore();
  rim(c, x, y, w, h, r, lit ? 1 : 0.85);
}
// ---- weather, as small glass bodies. (x, y) is the middle, s the size of the box
function sun(c, x, y, s) {
  orb(c, x, y, s * 0.62, "#FFC93C", 0.55);
  c.save(); c.translate(x, y); c.strokeStyle = "#FFD65A"; c.lineCap = "round"; c.lineWidth = s * 0.07; c.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.moveTo(Math.cos(a) * s * 0.36, Math.sin(a) * s * 0.36); c.lineTo(Math.cos(a) * s * 0.46, Math.sin(a) * s * 0.46); }
  c.stroke(); c.restore();
  const g = c.createRadialGradient(x - s * 0.08, y - s * 0.1, 0, x - s * 0.08, y - s * 0.1, s * 0.38);
  g.addColorStop(0, "#FFF6C2"); g.addColorStop(0.5, "#FFD447"); g.addColorStop(1, "#FF9A1F");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, s * 0.27, 0, 7); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = s * 0.018; c.beginPath(); c.arc(x, y, s * 0.255, 3.3, 4.9); c.stroke();
}
function moon(c, x, y, s) {
  orb(c, x, y, s * 0.6, "#BFD4FF", 0.4);
  const g = c.createLinearGradient(x - s * 0.3, y - s * 0.3, x + s * 0.25, y + s * 0.35);
  g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.5, "#DCE6FF"); g.addColorStop(1, "#8FA9EE");
  const R = s * 0.34;
  c.save(); c.translate(x, y); c.rotate(-0.45); c.beginPath(); c.arc(0, 0, R, 0.95, Math.PI * 2 - 0.95);
  c.quadraticCurveTo(-R * 0.55, 0, Math.cos(0.95) * R, Math.sin(0.95) * R); c.closePath();
  c.fillStyle = g; c.fill(); c.strokeStyle = "rgba(40,70,150,0.45)"; c.lineWidth = s * 0.02; c.stroke(); c.restore();
}
function cloud(c, x, y, s, dark) {
  const path = () => {
    c.beginPath(); c.arc(x - s * 0.2, y + s * 0.06, s * 0.17, 0, 7); c.closePath();
    c.moveTo(x + s * 0.22, y - s * 0.08); c.arc(x, y - s * 0.08, s * 0.225, 0, 7); c.closePath();
    c.moveTo(x + s * 0.39, y + s * 0.06); c.arc(x + s * 0.22, y + s * 0.06, s * 0.17, 0, 7); c.closePath();
    c.roundRect(x - s * 0.3, y + s * 0.02, s * 0.62, s * 0.21, s * 0.1);
  };
  const g = c.createLinearGradient(x, y - s * 0.3, x, y + s * 0.24);
  g.addColorStop(0, dark ? "#EAF1FA" : "#FFFFFF"); g.addColorStop(0.55, dark ? "#B4C5DA" : "#E3EEFB"); g.addColorStop(1, dark ? "#7F96B4" : "#A9C2E0");
  c.save(); c.shadowColor = "rgba(20,30,60,0.4)"; c.shadowBlur = s * 0.08; c.shadowOffsetY = s * 0.03; path(); c.fillStyle = g; c.fill(); c.restore();
  c.save(); path(); c.clip(); orb(c, x - s * 0.06, y - s * 0.22, s * 0.24, "#FFFFFF", 0.95); orb(c, x + s * 0.27, y - s * 0.02, s * 0.14, "#FFFFFF", 0.6); c.restore();
}
function drops(c, x, y, s) {
  [[-0.2, 0.36], [0.01, 0.43], [0.22, 0.36]].forEach(([dx, dy]) => {
    const px = x + dx * s, py = y + dy * s, r = s * 0.06;
    const g = c.createLinearGradient(px, py - r * 2.4, px, py + r); g.addColorStop(0, "#A8ECFF"); g.addColorStop(1, "#1583E8");
    c.beginPath(); c.moveTo(px + r * 0.5, py - r * 2.4); c.quadraticCurveTo(px + r * 1.2, py - r * 0.4, px + r, py); c.arc(px, py, r, 0, Math.PI); c.quadraticCurveTo(px - r, py - r, px + r * 0.5, py - r * 2.4); c.closePath();
    c.fillStyle = g; c.fill(); c.strokeStyle = "rgba(8,50,110,0.5)"; c.lineWidth = s * 0.012; c.stroke();
  });
}
function icon(c, k, x, y, s) {
  if (k === "sun") return sun(c, x, y, s);
  if (k === "moon") return moon(c, x, y, s);
  if (k === "partday") { sun(c, x + s * 0.15, y - s * 0.14, s * 0.78); return cloud(c, x - s * 0.05, y + s * 0.13, s * 0.88); }
  if (k === "partnight") { moon(c, x + s * 0.2, y - s * 0.16, s * 0.72); return cloud(c, x - s * 0.05, y + s * 0.13, s * 0.88); }
  if (k === "cloud") return cloud(c, x, y, s);
  if (k === "fog") {
    cloud(c, x, y - s * 0.1, s * 0.9); c.strokeStyle = "#C4D8EE"; c.lineWidth = s * 0.06; c.lineCap = "round"; c.beginPath();
    c.moveTo(x - s * 0.3, y + s * 0.24); c.lineTo(x + s * 0.3, y + s * 0.24); c.moveTo(x - s * 0.18, y + s * 0.38); c.lineTo(x + s * 0.2, y + s * 0.38); return c.stroke();
  }
  cloud(c, x, y - s * 0.1, s, true);
  if (k === "snow") {
    c.strokeStyle = "#FFFFFF"; c.lineCap = "round"; c.lineWidth = s * 0.035; c.save(); c.shadowColor = "rgba(20,60,120,0.7)"; c.shadowBlur = 2; c.beginPath();
    [[-0.2, 0.3], [0.02, 0.4], [0.24, 0.3]].forEach(([dx, dy]) => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + 0.5, r = s * 0.08; c.moveTo(x + dx * s - Math.cos(a) * r, y + dy * s - Math.sin(a) * r); c.lineTo(x + dx * s + Math.cos(a) * r, y + dy * s + Math.sin(a) * r); } });
    c.stroke(); return c.restore();
  }
  if (k === "storm") {
    c.beginPath(); c.moveTo(x + s * 0.06, y + s * 0.06); c.lineTo(x - s * 0.13, y + s * 0.3); c.lineTo(x, y + s * 0.3); c.lineTo(x - s * 0.06, y + s * 0.5); c.lineTo(x + s * 0.16, y + s * 0.23); c.lineTo(x + s * 0.03, y + s * 0.23); c.closePath();
    c.fillStyle = "#FFD23C"; c.fill(); c.strokeStyle = "#B36200"; c.lineWidth = s * 0.015; return c.stroke();
  }
  drops(c, x, y - s * 0.02, s);
}
function windSign(c, x, y, s, color) {
  c.save(); c.translate(x, y); c.strokeStyle = color; c.lineWidth = s * 0.12; c.lineCap = "round"; c.beginPath();
  c.moveTo(-s * 0.5, -s * 0.08); c.lineTo(s * 0.12, -s * 0.08); c.arc(s * 0.12, -s * 0.25, s * 0.17, Math.PI / 2, -Math.PI * 0.85, true);
  c.moveTo(-s * 0.36, s * 0.14); c.lineTo(s * 0.3, s * 0.14); c.arc(s * 0.3, s * 0.3, s * 0.16, -Math.PI / 2, Math.PI * 0.85);
  c.stroke(); c.restore();
}
// a drop of dark glass that carries the weather on the amber slab
function lens(c, k, x, y, r) {
  const g = c.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, "#3E6FB4"); g.addColorStop(1, "#0C2450");
  c.save(); c.shadowColor = "rgba(120,50,0,0.45)"; c.shadowBlur = r * 0.3; c.shadowOffsetY = r * 0.1;
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore();
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); orb(c, x - r * 0.4, y - r * 0.8, r * 1.1, "#CFE6FF", 0.45); c.restore();
  rim(c, x - r, y - r, 2 * r, 2 * r, r, 1);
  icon(c, k, x, y, r * 1.45);
}
// ---- one window of time
function dropSign(c, x, y, s, color) {
  c.beginPath(); c.moveTo(x, y - s * 0.55); c.bezierCurveTo(x + s * 0.12, y - s * 0.25, x + s * 0.36, y - s * 0.02, x + s * 0.36, y + s * 0.17);
  c.arc(x, y + s * 0.17, s * 0.36, 0, Math.PI); c.bezierCurveTo(x - s * 0.36, y - s * 0.02, x - s * 0.12, y - s * 0.25, x, y - s * 0.55); c.closePath();
  c.fillStyle = color; c.fill();
}
const wet = v => v.chance ? v.rain + ", " + v.chance : v.rain;
function tile(c, W, H, d, i, x, y, w, h) {
  const v = d.wins[i], lit = i === d.best, m = lit ? 12 : 11;
  glass(c, W, H, d, x, y, w, h, 22, lit);
  if (lit) {
    T(c, v.h, x + m, y + 35, F(25, 800), INK, "left", 70);
    lens(c, v.icon, x + w - 23, y + 26, 15);
    T(c, v.t, x + m, y + 65, F(16, 700), INK, "left", 40);
    T(c, v.feels, x + w - m, y + 65, F(13, 600), INK, "right", w - 2 * m - 40);
    dropSign(c, x + m + 5, y + h - 17, 14, "#0B4C9C");
    T(c, wet(v), x + m + 15, y + h - 12, F(13, 700), INK, "left", w - 2 * m - 13);
  } else {
    const ink = v.past ? "rgba(255,255,255,0.8)" : WHITE;
    T(c, v.h, x + m, y + 27, F(19, 700), ink, "left", w - 2 * m);
    c.layer({ globalAlpha: v.past ? 0.5 : 1 }, () => icon(c, v.icon, x + m + 13, y + 54, 32));
    T(c, v.t, x + w - m + 2, y + 61, F(15, 700), ink, "right", w - 2 * m - 28);
    if (v.past) return T(c, d.txt.past, x + m, y + h - 12, F(13, 600), ink, "left", w - 2 * m);
    dropSign(c, x + m + 5, y + h - 17, 14, "#8FE3FF");
    T(c, v.rain, x + m + 15, y + h - 12, F(13, 700), WHITE, "left", w - 2 * m - 13);
  }
}
function tiles(c, W, H, d, y, h) {
  const gap = 8, even = (W - 24 - 2 * gap) / 3, wide = d.best < 0 ? even : 126, thin = d.best < 0 ? even : (W - 24 - wide - 2 * gap) / 2;
  let x = 12;
  d.wins.forEach((_, i) => { const w = i === d.best ? wide : thin; tile(c, W, H, d, i, x, y, w, h); x += w + gap; });
}
function knob(c, x, y) { // a drop of clear glass
  c.save(); c.shadowColor = "rgba(0,8,28,0.4)"; c.shadowBlur = 6; c.shadowOffsetY = 2;
  const g = c.createLinearGradient(x, y - 14, x, y + 14); g.addColorStop(0, "#5B8FC4"); g.addColorStop(1, "#234F82");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill(); c.restore();
  rim(c, x - 14, y - 14, 28, 28, 14, 1);
  c.strokeStyle = WHITE; c.lineCap = "round"; c.lineJoin = "round";
}
// the 3 controls share one bar of clear glass, so the room between them belongs to the bar
function bar(c, x, y, w, h, done) { // done: green glass, to sit on the green ground of a day already run
  c.save(); c.shadowColor = done ? "rgba(0,24,16,0.4)" : "rgba(0,8,28,0.4)"; c.shadowBlur = 6; c.shadowOffsetY = 2;
  const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, done ? "#3F9C80" : "#5B8FC4"); g.addColorStop(1, done ? "#135646" : "#234F82");
  rr(c, x, y, w, h, h / 2); c.fillStyle = g; c.fill(); c.restore();
  rim(c, x, y, w, h, h / 2, 1);
  c.strokeStyle = WHITE; c.lineCap = "round"; c.lineJoin = "round";
}
// "I have run": before, a runner (an Icon node on top); once marked, a lit green disc with a white tick
function tick(c, x, y, on) {
  if (!on) return;
  c.save(); c.shadowColor = "rgba(60,220,130,0.6)"; c.shadowBlur = 9; c.shadowOffsetY = 2;
  const g = c.createLinearGradient(x, y - 13, x, y + 13); g.addColorStop(0, "#3FCF7A"); g.addColorStop(1, "#0F7A3F");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); c.restore();
  rim(c, x - 13, y - 13, 26, 26, 13, 1);
  c.strokeStyle = WHITE; c.lineCap = "round"; c.lineJoin = "round";
  c.lineWidth = on ? 3 : 2.6; c.beginPath(); c.moveTo(x - 5.5, y + 0.5); c.lineTo(x - 1.5, y + 4.5); c.lineTo(x + 6, y - 4.5); c.stroke();
}
function header(c, w, d, y) {
  const q = y - 5, s = d.later ? -1 : 1, x = w - 30, t = w - 142; // icons 56 apart, at the middles of their tap areas
  if (!frontOnly(d)) { // the bar stays where the finger is
    bar(c, t - 20, q - 15, x - t + 40, 30, d.ran); // 30 tall, so air is left above the glass below
    c.beginPath(); c.moveTo(x - 2.5 * s, q - 5.5); c.lineTo(x + 3 * s, q); c.lineTo(x - 2.5 * s, q + 5.5); c.lineWidth = 2.6; c.stroke();
    tick(c, t, q, d.ran); // refresh, between them: its Icon is a node on top
  }
  if (backOnly(d)) return;
  T(c, d.date, 16, y, F(15, 700), WHITE, "left", 122);
  const n = Math.min(c.measureText(d.date).width, 122);
  // with 3 knobs the place fits only beside a short date; else the temperature stands alone
  const room = w - 170 - 23 - n, full = d.place + " " + d.now;
  c.font = F(13, 600);
  T(c, c.measureText(full).width <= room ? full : d.now, 16 + n + 7, y, F(13, 600), WHITE, "left", room);
}
function small(c, w, h, d) {
  if (!frontOnly(d)) scene(c, w, h, d);
  if (backOnly(d)) return;
  if (d.ran) { // run done: the rest of the day, on clear glass
    const r = d.rest;
    c.strokeStyle = GREEN; c.lineWidth = 2.6; c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath(); c.moveTo(17, 26); c.lineTo(21, 30); c.lineTo(29, 20); c.stroke();
    T(c, d.head, 35, 32, F(15, 700), WHITE, "left", 72);
    icon(c, r.icon, w - 33, 25, 36);
    glass(c, w, h, d, 11, 48, w - 22, 54, 25, false);
    T(c, r.range, w / 2, 87, F(32, 800), WHITE, "center", w - 46);
    T(c, d.txt.restSmall + r.until, 16, 124, F(13, 700), WHITE, "left", w - 32);
    dropSign(c, 21, 140, 14, "#8FE3FF");
    return T(c, r.rain, 32, 144, F(13, 700), WHITE, "left", w - 52);
  }
  const v = d.wins[d.best];
  T(c, d.head, 16, 32, F(15, 700), WHITE, "left", 88);
  icon(c, v.icon, w - 33, 25, 36);
  glass(c, w, h, d, 11, 48, w - 22, 54, 25, true);
  T(c, v.h, w / 2, 89, F(41, 800), INK, "center", w - 46);
  T(c, v.t, 16, 124, F(17, 700), WHITE, "left", 56);
  T(c, v.feels, w - 16, 124, F(13, 600), WHITE, "right", 72);
  dropSign(c, 21, 140, 14, "#8FE3FF");
  T(c, wet(v), 32, 144, F(13, 700), WHITE, "left", w - 52);
}
function medium(c, w, h, d) {
  if (!frontOnly(d)) scene(c, w, h, d);
  header(c, w, d, 31);
  if (backOnly(d)) return;
  tiles(c, w, h, d, 49, 101);
}
function rested(c, W, H, d, y, h) { // the hero once the run is done: clear glass, the weather until 22:00
  const r = d.rest, x = 12, w = W - 24;
  glass(c, W, H, d, x, y, w, h, 28, false);
  c.strokeStyle = GREEN; c.lineWidth = 2.6; c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath(); c.moveTo(x + 18, y + 21); c.lineTo(x + 22, y + 25); c.lineTo(x + 30, y + 15); c.stroke();
  T(c, d.head, x + 38, y + 27, F(16, 700), WHITE, "left", 150);
  T(c, r.range, x + 16, y + 77, F(46, 800), WHITE, "left", 168);
  T(c, d.verdict, x + 18, y + h - 13, F(14, 700), WHITE, "left", 165);
  lens(c, r.icon, x + w - 44, y + 39, 26);
  T(c, r.wind, x + w - 16, y + h - 31, F(13, 600), WHITE, "right", 100);
  T(c, r.rain, x + w - 16, y + h - 13, F(13, 700), WHITE, "right", 100);
  dropSign(c, x + w - 24 - Math.min(100, c.measureText(r.rain).width), y + h - 18, 14, "#8FE3FF");
}
function hero(c, W, H, d, y, h) {
  if (d.ran) return rested(c, W, H, d, y, h);
  const v = d.wins[d.best], x = 12, w = W - 24;
  glass(c, W, H, d, x, y, w, h, 28, true);
  T(c, d.head, x + 18, y + 27, F(16, 700), INK, "left", 170);
  T(c, v.h, x + 16, y + 77, F(54, 800), INK, "left", 166);
  T(c, d.verdict, x + 18, y + h - 13, F(14, 700), INK, "left", 165);
  lens(c, v.icon, x + w - 99, y + 39, 29);
  T(c, v.t, x + w - 16, y + 38, F(20, 800), INK, "right", 58);
  T(c, v.feels, x + w - 16, y + h - 31, F(13, 600), INK, "right", 100);
  T(c, wet(v), x + w - 16, y + h - 13, F(13, 700), INK, "right", 100);
  dropSign(c, x + w - 24 - Math.min(100, c.measureText(wet(v)).width), y + h - 18, 14, "#0B4C9C");
}
function others(c, W, H, d, y, h) {
  const gap = 8, w = (W - 24 - gap) / 2;
  d.wins.map((v, i) => [v, i]).filter(p => p[1] !== d.best).slice(0, 2).forEach(([v], n) => {
    const x = 12 + n * (w + gap), ink = v.past ? "rgba(255,255,255,0.8)" : WHITE;
    glass(c, W, H, d, x, y, w, h, 22, false);
    T(c, v.h, x + 14, y + h / 2 + 7, F(20, 700), ink, "left", 56);
    c.layer({ globalAlpha: v.past ? 0.5 : 1 }, () => icon(c, v.icon, x + 81, y + h / 2, 26));
    T(c, v.t, x + w - 13, y + 24, F(16, 700), ink, "right", 42);
    T(c, v.past ? d.txt.past : v.rain, x + w - 13, y + 43, F(12, 700), ink, "right", 46);
  });
}
function chart(c, W, H, d, y, h) {
  const x = 12, w = W - 24, n = d.hours.length, x0 = x + 20, dx = (w - 40) / Math.max(1, n - 1), base = y + h - 24, top = y + 44;
  glass(c, W, H, d, x, y, w, h, 24, false);
  dropSign(c, x + 20, y + 17, 13, "#8FE3FF");
  T(c, d.peak ? d.txt.rainMax + d.peak + "/h" : d.txt.noRain, x + 30, y + 21, F(12, 700), WHITE, "left", 140);
  // the line is the chance of rain, so it is drawn in the white of rain, never in the amber of the run
  c.strokeStyle = CHANCE; c.lineWidth = 2.6; c.lineCap = "round"; c.beginPath(); c.moveTo(x + w - 128, y + 17); c.lineTo(x + w - 116, y + 17); c.stroke();
  T(c, d.txt.chance, x + w - 16, y + 21, F(12, 600), WHITE, "right", 96);
  c.strokeStyle = "rgba(255,255,255,0.3)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 - 6, base + 0.5); c.lineTo(x + w - 14, base + 0.5); c.stroke();
  if (!n) return;
  const max = Math.max(1, ...d.hours.map(o => o.mm)), Y = p => base - 3 - p / 100 * (base - 3 - top), hi = d.hours.reduce((a, o, i) => o.prob > d.hours[a].prob ? i : a, 0);
  d.hours.forEach((o, i) => {
    const px = x0 + i * dx;
    if (o.best) { const g = c.createLinearGradient(0, top - 8, 0, base); g.addColorStop(0, "rgba(255,200,110,0.75)"); g.addColorStop(1, "rgba(255,160,84,0.3)"); c.fillStyle = g; rr(c, px - 9, top - 12, 18, base - top + 12, 9); c.fill(); }
    if (o.mm > 0.04) { const bh = Math.max(5, o.mm / max * (base - top)); const g = c.createLinearGradient(0, base - bh, 0, base); g.addColorStop(0, "#B4F1FF"); g.addColorStop(1, "#2F9BEA"); c.fillStyle = g; rr(c, px - 6, base - bh, 12, bh, [5, 5, 0, 0]); c.fill(); }
  });
  c.beginPath();
  d.hours.forEach((o, i) => { const px = x0 + i * dx, py = Y(o.prob); if (!i) c.moveTo(px, py); else { const q = Y(d.hours[i - 1].prob); c.bezierCurveTo(px - dx / 2, q, px - dx / 2, py, px, py); } });
  c.lineJoin = "round"; c.strokeStyle = "rgba(5,20,45,0.5)"; c.lineWidth = 5; c.stroke(); c.strokeStyle = CHANCE; c.lineWidth = 2.4; c.stroke();
  c.fillStyle = WHITE; c.beginPath(); c.arc(x0 + hi * dx, Y(d.hours[hi].prob), 3.4, 0, 7); c.fill();
  T(c, Math.round(d.hours[hi].prob) + "%", x0 + hi * dx, Y(d.hours[hi].prob) - 7, F(12, 700), WHITE, hi > n - 3 ? "right" : hi < 2 ? "left" : "center");
  d.hours.forEach((o, i) => { if (i % 3 === 0) T(c, String(o.h), x0 + i * dx, y + h - 9, F(12, 600), WHITE, "center"); });
}
function foot(c, w, d, y) {
  T(c, d.gear, 18, y, F(13, 700), WHITE, "left", 168);
  T(c, d.txt.sun + d.sun + "–" + d.set, w - 18, y, F(12, 600), WHITE, "right", 132);
}
function large(c, w, h, d) {
  if (!frontOnly(d)) scene(c, w, h, d);
  header(c, w, d, 31);
  if (backOnly(d)) return;
  hero(c, w, h, d, 48, 104);
  others(c, w, h, d, 159, 56);
  chart(c, w, h, d, 223, 96);
  foot(c, w, d, h - 19);
}
function tall(c, w, h, d) {
  if (!frontOnly(d)) scene(c, w, h, d);
  header(c, w, d, 33);
  if (backOnly(d)) return;
  hero(c, w, h, d, 50, 118);
  others(c, w, h, d, 180, 58);
  chart(c, w, h, d, 250, 254);
  foot(c, w, d, h - 24);
}
function places(frame) {
  const day = { name: "day", index: 0, x: 290, y: 12, w: 44, h: 44 }; // 12 between tap areas; the icons sit at their middles
  return frame === "small" ? [] : [{ name: "ran", index: 0, x: 178, y: 12, w: 44, h: 44 }, { name: "refresh", index: 0, x: 234, y: 12, w: 44, h: 44 }, day];
}

;return { GROUND, small, medium, large, tall, front, places };
  })();
  // The nearest frame, centered in this size. On a wider device a few points of ground show at its sides.
  const fit = (w, h) => {
    const [name, W, H] = w > 1.5 * h ? ["medium", 342, 162] : h > 1.3 * w ? ["tall", 342, 554] : w < 250 ? ["small", 162, 162] : ["large", 342, 358];
    const k = Math.min(w / W, h / H);
    return { name, W, H, k, left: (w - W * k) / 2, top: (h - H * k) / 2 };
  };
  return {
    GROUND: art.GROUND,
    picture(c, w, h, d) {
      const { name, W, H, k, left, top } = fit(w, h);
      if (d.layer !== "front") { // the sliding layer is clear, so the still sky shows through
        c.fillStyle = art.GROUND;
        c.fillRect(0, 0, w, h);
      }
      c.transform(k, 0, 0, k, left, top);
      art[name](c, W, H, d);
    },
    front(c, w, h, d) {
      const { name, k, left, top } = fit(w, h);
      c.transform(k, 0, 0, k, left, top);
      art.front(c, name, d);
    },
    places(ctx, d) {
      const { name, k, left, top } = fit(ctx.width, ctx.height);
      return art.places(name, d).map(({ x, y, w, h, ...rest }) => ({ ...rest, offset: { x: left + x * k, y: top + y * k }, width: w * k, height: h * k }));
    },
  };
})();

const HOUR = 3600000;
// <fill-me>: the fallback place, used when the phone gives no location (see README, "Fill in before use")
const HOME = { name: "<fill-me>", lat: <fill-me>, lon: <fill-me> };
const row = r => ({ t: r[0], temp: r[1], wind: r[2] * 3.6, gust: r[3] * 3.6, mm: r[4], prob: r[5], sym: r[6] });
const feels = o => { // wind chill, as in the morning summary
  if (o.temp > 10 || o.wind <= 4.8) return o.temp;
  const v = Math.pow(o.wind, 0.16);
  return 13.12 + 0.6215 * o.temp - 11.37 * v + 0.3965 * o.temp * v;
};
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(y, Math.floor(n / 31) - 1, (n % 31) + 1);
}
function isFree(ms) { // weekend or Polish public holiday
  const d = new Date(ms), y = d.getFullYear(), key = (d.getMonth() + 1) + "." + d.getDate();
  if (d.getDay() === 0 || d.getDay() === 6) return true;
  if (["1.1", "1.6", "5.1", "5.3", "8.15", "11.1", "11.11", "12.24", "12.25", "12.26"].includes(key)) return true;
  const e = easter(y), same = n => new Date(y, e.getMonth(), e.getDate() + n).toDateString() === d.toDateString();
  return same(1) || same(60);
}
function sunTimes(ms, lat, lon) {
  const rad = Math.PI / 180, noonDay = new Date(ms); noonDay.setHours(12, 0, 0, 0);
  const n = Math.round(noonDay.getTime() / 86400000 - 10957.5 + lon / 360), J = n - lon / 360;
  const M = (357.5291 + 0.98560028 * J) % 360, C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad);
  const L = (M + C + 282.9372) % 360, dec = Math.asin(Math.sin(L * rad) * Math.sin(23.44 * rad));
  const noon = J + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * L * rad);
  const cos = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec));
  const half = Math.acos(Math.max(-1, Math.min(1, cos))) / rad / 360, at = j => (j + 10957.5) * 86400000;
  return { up: at(noon - half), down: at(noon + half) };
}
// ---- language: a setting, Auto follows the phone (Polish for a Polish phone, else English)
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const TEXT = {
  pl: {
    loc: "pl-PL", days: ["Dziś, ", "Jutro, ", "Pojutrze, "], heads: ["Biegaj dziś", "Biegaj jutro", "Biegaj pojutrze"],
    verdicts: ["Świetne warunki", "Dobre warunki", "Da się pobiec", "Kiepskie warunki"], dataFrom: "Dane z ", rest: "Reszta dnia do ",
    done: "Pobiegane", doneGear: "Trening zaliczony", gusts: "porywy ", feels: "odcz. ", dry: "sucho", noForecast: "Brak prognozy",
    title: "Kiedy biegać", today: "Dziś", here: "Tutaj", rainLine: "opady: ", until: " do ",
    gear: { icy: "Ślisko", lamp: "czołówka", jacket: "kurtka", wind: "silny wiatr", gloves: "rękawiczki", water: "woda", light: "lekki strój" },
    txt: { past: "minęło", rainMax: "opady, maks. ", noRain: "bez opadów", chance: "szansa opadów", sun: "słońce ", restSmall: "reszta dnia do " },
  },
  en: {
    loc: "en-GB", days: ["Today, ", "Tomorrow, ", "In 2 days, "], heads: ["Run today", "Run tomorrow", "Run in 2 days"],
    verdicts: ["Great conditions", "Good conditions", "Runnable", "Poor conditions"], dataFrom: "Data from ", rest: "Weather until ",
    done: "Run done", doneGear: "Workout done", gusts: "gusts ", feels: "feels ", dry: "dry", noForecast: "No forecast",
    title: "When to run", today: "Today", here: "Here", rainLine: "rain: ", until: " until ",
    gear: { icy: "Slippery", lamp: "headlamp", jacket: "jacket", wind: "strong wind", gloves: "gloves", water: "water", light: "light kit" },
    txt: { past: "past", rainMax: "rain, max ", noRain: "no rain", chance: "chance of rain", sun: "sun ", restSmall: "until " },
  },
};
const polish = ctx => { const v = settingsOf(ctx).option; return v === "Polski" || (v !== "English" && /^pl/i.test(ctx.locale || "")); };
const textOf = ctx => TEXT[polish(ctx) ? "pl" : "en"];
const clock = (ms, ctx) => new Intl.DateTimeFormat(textOf(ctx).loc, { // 24-hour clock in both languages
   hour: "numeric", minute: "2-digit", timeZone: ctx.timeZone }).format(ms);
const dark = (ms, s) => { const u = sunTimes(ms, s.lat, s.lon); return ms < u.up - 1200000 || ms + HOUR / 2 > u.down + 1200000; };
function near(rows, ms, hours = 3) { // the entry of that hour; far ahead the forecast has one for every 6 hours
  let best = null;
  rows.forEach(o => { if (!best || Math.abs(o.t - ms) < Math.abs(best.t - ms)) best = o; });
  return best && Math.abs(best.t - ms) <= hours * HOUR ? best : null;
}
function iconOf(o, night) {
  const s = o.sym;
  if (/thunder/.test(s)) return "storm";
  if (/snow|sleet/.test(s)) return "snow";
  if (/rain/.test(s)) return "rain";
  if (/fog/.test(s)) return "fog";
  if (/clearsky/.test(s)) return night ? "moon" : "sun";
  if (/fair|partly/.test(s)) return night ? "partnight" : "partday";
  return "cloud";
}
const icy = (rows, o) => o.temp <= 1 && rows.some(p => p.t <= o.t && p.t > o.t - 7 * HOUR && p.mm > 0.1);
function score(rows, o, ms, s, free) {
  const h = new Date(ms).getHours(), f = feels(o);
  let n = 100 - (h === 8 ? 0 : free ? 6 : h === 20 ? 6 : 12);
  n -= Math.min(55, o.mm * 60) + o.prob * 0.25 + Math.max(0, o.gust - 50) * 0.6; // rain counts most, wind only when it is strong
  n -= Math.max(0, -5 - f) * 3 + Math.max(0, f - 20) * 3 + (icy(rows, o) ? 25 : 0) + (/thunder/.test(o.sym) ? 60 : 0) + (dark(ms, s) ? 5 : 0);
  return n;
}
function windowsOf(now, s, rows, target = 0) { // the 3 windows of ONE day: today, or tomorrow once today's last one has passed
  let base = null;                             // target: the later day that the arrow has chosen
  for (const n of [0, 1, 2]) {
    const day = new Date(now); day.setHours(0, 0, 0, 0); day.setDate(day.getDate() + n);
    const free = isFree(day.getTime());
    const all = (free ? [8, 10, 12, 14, 16, 18] : [8, 17, 20]).map(h => {
      const d = new Date(day); d.setHours(h);
      const ms = d.getTime(), past = ms + HOUR / 2 <= now, o = near(rows, ms, past ? 0 : 3);
      return { ms, n, past, o, score: o ? score(rows, o, ms, s, free) : -999 };
    });
    const ahead = all.filter(w => !w.past && w.o).sort((a, b) => b.score - a.score);
    if (!ahead.length) continue;
    const gone = all.filter(w => w.past || !w.o).reverse(), after = new Date(day); after.setDate(after.getDate() + 1);
    const found = { best: ahead[0], wins: [...ahead, ...gone].slice(0, 3).sort((a, b) => a.ms - b.ms), after: after.getTime(), later: !!base };
    if (!base) { base = found; if (target !== base.after) break; } else return found;
  }
  return base || { wins: [] };
}
function dataOf(ctx) {
  const s = ctx.state, now = ctx.now, rows = (s.rows || []).map(row), L = textOf(ctx), txt = L.txt, refresh = "", dash = "—";
  const F = ctx.units.temperature === "fahrenheit", us = ctx.units.system !== "metric", unit = us ? "mph" : "km/h";
  const deg = t => String(Math.round(F ? t * 1.8 + 32 : t) || 0), letter = F ? "°F" : "°C", kmh = v => Math.round(us ? v / 1.609 : v);
  const inch = ctx.units.system === "us", rain = mm => (inch ? mm / 25.4 : mm).toLocaleString(L.loc, { maximumFractionDigits: inch ? 2 : 1 }) + (inch ? " in" : " mm");
  const { wins, best, later } = windowsOf(now, s, rows, s.next?.[ctx.family]);
  if (wins.length < 3) return { later: false, ran: false, txt, date: L.today, place: s.place || HOME.name, now: dash, refresh, sky: "night", best: 1, head: L.title, verdict: L.noForecast, gear: dash, sun: dash, set: dash, hours: [], peak: "", wins: Array(3).fill({ h: dash, icon: "cloud", t: dash, feels: "", rain: dash, chance: "", gust: dash, past: false }) };
  const ran = !!s.ran?.[dayKey(best.ms)], old = now - s.at > 3 * HOUR, sun = sunTimes(best.ms, s.lat, s.lon);
  const nowRow = near(rows, now), from = new Date(best.ms); from.setHours(7, 0, 0, 0); // the chart: 7:00 to 22:00 of the day shown, the hours one runs
  const hours = Array.from({ length: 16 }, (_, i) => from.getTime() + i * HOUR).map(ms => ({ ms, o: rows.find(r => r.t === ms) })).filter(p => p.o);
  const skyOf = (ms, ic, night) => ic === "snow" ? "snow" : night ? "night" : /rain|storm|fog/.test(ic) ? "rain" : Math.min(Math.abs(ms - sun.up), Math.abs(ms - sun.down)) < HOUR ? "dawn" : "day";
  const winOf = w => {
    const h = clock(w.ms, ctx), o = w.o;
    if (!o) return { h, icon: "cloud", t: dash, feels: "", rain: dash, chance: "", gust: dash, past: w.past };
    return { h, icon: iconOf(o, dark(w.ms, s)), t: deg(o.temp) + letter, feels: L.feels + deg(feels(o)) + "°", rain: o.mm < 0.05 ? L.dry : rain(o.mm), chance: o.mm < 0.05 && o.prob < 10 ? "" : Math.round(o.prob) + "%", gust: kmh(o.gust) + " " + unit, past: w.past };
  };
  const day = {
    later, ran, refresh, txt, date: L.days[best.n] + new Intl.DateTimeFormat(L.loc, { day: "numeric", month: "short", timeZone: ctx.timeZone }).format(best.ms),
    place: s.place || L.here, now: nowRow ? deg(nowRow.temp) + letter : dash, sun: clock(sun.up, ctx), set: clock(sun.down, ctx),
    peak: Math.max(0, ...hours.map(p => p.o.mm)) >= 0.05 ? rain(Math.max(...hours.map(p => p.o.mm))) : "",
  };
  if (ran) { // already run that day: no hour to suggest, only the weather of the rest of it, until 22:00
    const start = best.n === 0 ? Math.max(Math.ceil(now / HOUR) * HOUR, from.getTime() + HOUR) : from.getTime() + HOUR;
    let end = from.getTime() + 15 * HOUR;
    if (end - start < 2 * HOUR) end = start + 2 * HOUR;
    const mid = start + Math.round((end - start) / 2 / HOUR) * HOUR, slots = [start, mid, end].map(ms => ({ ms, past: false, o: near(rows, ms, 3) }));
    let span = rows.filter(r => r.t >= start && r.t <= end);
    if (!span.length) span = slots.map(w => w.o).filter(Boolean);
    const lo = Math.min(...span.map(r => r.temp)), hi = Math.max(...span.map(r => r.temp)), mm = span.reduce((a, r) => a + r.mm, 0), gust = Math.max(...span.map(r => r.gust));
    const m = slots[1].o || span[0], night = dark(mid, s), ic = m ? iconOf(m, night) : "cloud", until = clock(end, ctx);
    return {
      ...day, best: -1, sky: "done", head: L.done, gear: L.doneGear,
      verdict: old ? L.dataFrom + clock(s.at, ctx) : L.rest + until,
      rest: { range: !span.length ? dash : deg(lo) === deg(hi) ? deg(lo) + letter : deg(lo) + "–" + deg(hi) + letter, until, rain: !span.length ? dash : mm < 0.05 ? L.dry : rain(mm), wind: span.length ? L.gusts + kmh(gust) + " " + unit : dash, icon: ic },
      wins: slots.map(winOf), hours: hours.map(p => ({ h: new Date(p.ms).getHours(), prob: p.o.prob, mm: p.o.mm, best: false })),
    };
  }
  const night = dark(best.ms, s), icon = iconOf(best.o, night), f = feels(best.o);
  const G = L.gear, gear = [icy(rows, best.o) && G.icy, night && G.lamp, best.o.mm >= 0.1 && G.jacket, best.o.gust >= 60 && G.wind, f <= 4 && G.gloves, f > 20 && G.water].filter(Boolean).slice(0, 3).join(", ") || G.light;
  return {
    ...day, best: wins.indexOf(best), sky: skyOf(best.ms, icon, night),
    head: L.heads[best.n],
    verdict: old ? L.dataFrom + clock(s.at, ctx) : L.verdicts[best.score >= 75 ? 0 : best.score >= 55 ? 1 : best.score >= 35 ? 2 : 3],
    wins: wins.map(winOf), gear: gear[0].toUpperCase() + gear.slice(1),
    hours: hours.map(p => ({ h: new Date(p.ms).getHours(), prob: p.o.prob, mm: p.o.mm, best: p.ms === best.ms })),
  };
}
const dayKey = ms => new Date(ms).toDateString();
async function getJson(name, url, options) {
  const r = await fetch(url, options);
  if (!r.ok) throw new Error("HTTP " + r.status + " for " + name + ": " + (await r.text()).slice(0, 200));
  return r.json();
}
const num = (v, other = 0) => Number.isFinite(v) ? v : other;
async function fromMet(lat, lon) { // MET Norway, the forecast of yr.no
  const j = await getJson("met", "https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=" + lat + "&lon=" + lon, { headers: { "User-Agent": "KiedyBiegac/1.0 claude.ai" } });
  return j.properties.timeseries.slice(0, 60).map(e => {
    const i = e.data.instant.details, one = e.data.next_1_hours, x = one || e.data.next_6_hours || {}, d = x.details || {};
    return [Date.parse(e.time), i.air_temperature, i.wind_speed, num(i.wind_speed_of_gust, i.wind_speed * 1.8), num(d.precipitation_amount) / (one ? 1 : 6), num(d.probability_of_precipitation), x.summary?.symbol_code || "cloudy"];
  });
}
const WMO = c => c >= 95 ? "thunder" : c >= 85 || (c >= 71 && c <= 77) ? "snow" : c >= 51 ? "rain" : c >= 45 ? "fog" : ["clearsky", "fair", "partlycloudy"][c] || "cloudy";
async function fromOpenMeteo(lat, lon) { // the backup
  const h = (await getJson("open-meteo", "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon + "&hourly=temperature_2m,precipitation,precipitation_probability,weather_code,wind_speed_10m,wind_gusts_10m&wind_speed_unit=ms&timeformat=unixtime&forecast_days=3")).hourly;
  return h.time.map((t, i) => [t * 1000, h.temperature_2m[i], h.wind_speed_10m[i], num(h.wind_gusts_10m[i]), num(h.precipitation[i + 1]), num(h.precipitation_probability[i + 1]), WMO(h.weather_code[i])]);
}
// The switch of day: the sky and the knobs stand still under the finger, and only the sky's color crossfades.
// The day slides sideways: the next day comes in from the right and goes back out to the right, today from and to the left,
// so each way back retraces the way there. Short and soft: 0.35 s, decelerating, no bounce.
const SWAP = { curve: "smooth", duration: 0.35 };
widget = {
  layout: 2,
  largeText: true,
  settings: {
    option: { title: "Język / Language", type: "list", choices: ["Auto", "Polski", "English"], default: "Auto" },
  },
  initialState: { next: {}, rows: [], place: "", lat: HOME.lat, lon: HOME.lon, at: 0, spins: 0, ran: {} },
  refreshMinutes: 60,
  leftOut: { small: ["refresh", "day", "ran"] },
  async load(ctx) {
    let spot = HOME;
    try {
      const p = await location.current({ maxAge: 1800, place: true });
      spot = { name: p.place?.city || p.place?.name || "", lat: Math.round(p.latitude * 100) / 100, lon: Math.round(p.longitude * 100) / 100 };
    } catch (e) { console.log("no location, home is used"); }
    let rows;
    try { rows = await fromMet(spot.lat, spot.lon); } catch (e) { rows = await fromOpenMeteo(spot.lat, spot.lon); }
    // hours of today that have passed: kept from earlier loads, else from the second source
    const day = new Date(ctx.now); day.setHours(0, 0, 0, 0);
    const first = rows[0]?.[0] ?? 0, s = ctx.state, near = Math.abs(s.lat - spot.lat) < 0.2 && Math.abs(s.lon - spot.lon) < 0.3;
    let gone = near ? (s.rows || []).filter(r => r[0] < first) : [];
    if (first > day.getTime() + 8 * HOUR && !gone.some(r => r[0] === day.getTime() + 8 * HOUR)) {
      try { gone = (await fromOpenMeteo(spot.lat, spot.lon)).filter(r => r[0] < first); } catch (e) { console.log("no past hours"); }
    }
    rows = [...gone, ...rows].filter(r => r[0] >= day.getTime() - 7 * HOUR && r[0] < ctx.now + 72 * HOUR && Number.isFinite(r[1]) && Number.isFinite(r[2]));
    if (!rows.length) throw new Error("the forecast has no hours");
    Object.assign(ctx.state, { rows, place: spot.name, lat: spot.lat, lon: spot.lon, at: ctx.now });
  },
  render(ctx) {
    const d = { ...dataOf(ctx), largeText: ctx.largeText }, v = d.wins[d.best], pl = polish(ctx);
    const back = { layer: "back", sky: d.sky, later: d.later, ran: d.ran, largeText: d.largeText }, ahead = { ...d, layer: "front" };
    return ZStack({ align: "topLeading", fullBleed: true, containerBackground: GROUND, animation: { ...SWAP, value: d.later } },
      Canvas({ key: JSON.stringify(back), id: "sky-" + d.sky, transition: "opacity" }, (c, w, h) => picture(c, w, h, back)),
      Canvas({ key: JSON.stringify(ahead), id: d.later ? "later" : "today", transition: d.later ? "move:trailing" : "move:leading", label: pl ? "Najlepsza pora na bieganie i pogoda" : "Best time to run and the weather" }, (c, w, h) => picture(c, w, h, ahead)),
      Text(d.ran ? d.head + ", " + d.rest.range : v.h + ", " + v.t, { color: "clear", font: 11, width: 120, lineLimit: 1, offset: { x: 20, y: 60 } }),
      places(ctx, d).map(({ name, offset, width, height }) => name === "day"
        ? Button({ action: "day", label: d.later ? (pl ? "Wróć do bliższego dnia" : "Back to the nearer day") : (pl ? "Następny dzień" : "Next day"), offset }, Rectangle({ fill: "clear", width, height }))
        : name === "ran"
        ? Button({ action: "ran", label: d.ran ? (pl ? "Pobiegane, cofnij" : "Run done, undo") : (pl ? "Oznacz: pobiegłem" : "Mark as run"), offset },
          ZStack({ align: "topLeading", width, height }, Rectangle({ fill: "clear", width, height }),
            Icon("person-simple-run", { font: 17, style: "fill", color: "#FFFFFF", width: 28, height: 28, hidden: d.ran, offset: { x: 8, y: ctx.family === "extraLarge" ? 2 : 0 } })))
        : Button({ action: "refresh", label: pl ? "Odśwież prognozę" : "Refresh forecast", offset },
          ZStack({ align: "topLeading", width, height }, Rectangle({ fill: "clear", width, height }),
            // one full clockwise turn each time a tap brings new data: iOS animates nothing while it waits
            Icon("arrow-clockwise", { font: 17, style: "bold", color: "#FFFFFF", width: 28, height: 28, rotation: (ctx.state.spins || 0) * 360, animation: { curve: "easeInOut", duration: 0.6, value: ctx.state.spins || 0 }, offset: { x: 8, y: ctx.family === "extraLarge" ? 2 : 0 } })))));
  },
  timeline(ctx) { // a new picture when the next window has passed
    const rows = (ctx.state.rows || []).map(row), next = windowsOf(ctx.now, ctx.state, rows, ctx.state.next?.[ctx.family]).wins.find(w => !w.past);
    const at = [...(next ? [next.ms + HOUR / 2] : []), ...midnights(ctx.now).map(e => e.at)].sort((a, b) => a - b);
    return at.slice(0, 1).map(ms => ({ at: ms }));
  },
  actions: {
    async refresh(ctx) { await widget.load(ctx); ctx.state.spins = (ctx.state.spins || 0) + 1; }, // never wrapped: a jump back would unwind every turn
    day(ctx) { // each size keeps its own day; at midnight the chosen day is today, and the choice ends by itself
      const s = ctx.state, now = windowsOf(ctx.now, s, (s.rows || []).map(row), s.next?.[ctx.family]);
      s.next = { ...s.next, [ctx.family]: now.later ? 0 : now.after || 0 };
    },
    ran(ctx) { // marks the day shown as run, or takes the mark back; marks of past days drop out
      const s = ctx.state, w = windowsOf(ctx.now, s, (s.rows || []).map(row), s.next?.[ctx.family]);
      if (!w.best) return;
      const today = new Date(ctx.now); today.setHours(0, 0, 0, 0);
      const key = dayKey(w.best.ms), kept = Object.fromEntries(Object.entries(s.ran || {}).filter(([k]) => new Date(k).getTime() >= today.getTime()));
      if (kept[key]) delete kept[key]; else kept[key] = true;
      s.ran = kept;
    },
  },
  lockScreen: {
    circular: ctx => {
      const d = dataOf(ctx), v = d.wins[d.best], pl = polish(ctx);
      return VStack({ spacing: 0 }, Icon(d.ran ? "check-circle" : "person-simple-run", { font: 20, style: "fill", label: d.ran ? (pl ? "Pobiegane" : "Run done") : (pl ? "Bieganie" : "Running") }),
        Text(d.ran ? d.rest.range : v.h, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }));
    },
    rectangular: ctx => {
      const d = dataOf(ctx), v = d.wins[d.best], L = textOf(ctx);
      if (d.ran) return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(d.head, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        Text(d.rest.range + L.until + d.rest.until, { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(L.rainLine + d.rest.rain, { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 }));
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(d.head + " " + v.h, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        Text(v.t + " " + v.feels, { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(L.rainLine + v.rain, { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 }));
    },
    inline: ctx => { const d = dataOf(ctx), v = d.wins[d.best]; return Text(d.ran ? d.head + ", " + d.rest.range : d.head + " " + v.h); },
  },
};

// PARTS: check.mjs adds all from here to the end. Leave it out when you copy this file.
function __parts() {
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
for (const [name, part] of Object.entries({ midnights })) globalThis[name] ??= part;
}
// END OF PARTS
