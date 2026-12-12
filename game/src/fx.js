// Juice layer: pooled ember particles on a fixed-timestep canvas, trauma-based
// screen shake, and floating combat numbers. All cosmetic — never touches game state.
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const MAX_PARTICLES = 420;
const pool = Array.from({ length: MAX_PARTICLES }, () => ({ alive: false }));
let canvas, g, stage, floaters;
let trauma = 0;
let last = 0, acc = 0;
const STEP = 1 / 60;

export function initFx() {
  canvas = document.getElementById("fx");
  g = canvas.getContext("2d");
  stage = document.getElementById("stage");
  floaters = document.getElementById("floaters");
  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  addEventListener("resize", resize); resize();
  requestAnimationFrame(frame);
}
function spawn(p) {
  const slot = pool.find((s) => !s.alive);
  if (!slot) return;
  Object.assign(slot, { alive: true, vx: 0, vy: 0, life: 0, maxLife: 1, size: 3, hue: 30, grav: 0, drag: 1 }, p);
}
function frame(now) {
  requestAnimationFrame(frame);
  if (!last) last = now;
  acc += Math.min(0.1, (now - last) / 1000); last = now;
  while (acc >= STEP) { step(STEP); acc -= STEP; }
  draw();
  if (trauma > 0.001 && !reduced) {
    const s = trauma * trauma * 22;
    const x = (Math.random() * 2 - 1) * s, y = (Math.random() * 2 - 1) * s;
    const r = (Math.random() * 2 - 1) * 0.03 * trauma;
    stage.style.transform = `translate(${x}px,${y}px) rotate(${r}rad) scale(1.02)`;
  } else stage.style.transform = "";
}
let ambientTimer = 0;
function step(dt) {
  trauma = Math.max(0, trauma - dt * 1.9);
  ambientTimer -= dt;
  if (ambientTimer <= 0 && !reduced) { // rising embers, always alive on every screen
    ambientTimer = 0.09;
    spawn({ x: Math.random() * innerWidth, y: innerHeight + 8,
      vx: (Math.random() - 0.5) * 22, vy: -(36 + Math.random() * 70),
      life: 0, maxLife: 3.5 + Math.random() * 3, size: 1.4 + Math.random() * 2.6,
      hue: 18 + Math.random() * 26, sway: Math.random() * 6.28 });
  }
  for (const p of pool) {
    if (!p.alive) continue;
    p.life += dt;
    if (p.life >= p.maxLife) { p.alive = false; continue; }
    if (p.sway !== undefined) p.x += Math.sin(p.life * 2.2 + p.sway) * 26 * dt;
    p.vy += (p.grav || 0) * dt;
    p.vx *= p.drag; p.vy *= p.drag;
    p.x += p.vx * dt; p.y += p.vy * dt;
  }
}
function draw() {
  g.clearRect(0, 0, canvas.width, canvas.height);
  for (const p of pool) {
    if (!p.alive) continue;
    const t = 1 - p.life / p.maxLife;
    g.beginPath();
    g.fillStyle = `hsla(${p.hue},95%,${55 + t * 18}%,${0.85 * t})`;
    g.arc(p.x, p.y, p.size * (0.5 + t * 0.6), 0, 6.283);
    g.fill();
  }
}
export function burstAt(x, y, { count = 26, hue = 28, speed = 330, size = 4 } = {}) {
  if (reduced) return;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * 6.283, v = speed * (0.25 + Math.random() * 0.85);
    spawn({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90,
      life: 0, maxLife: 0.45 + Math.random() * 0.6, size: size * (0.5 + Math.random()),
      hue: hue + (Math.random() - 0.5) * 36, grav: 620, drag: 0.94 });
  }
}
export function confetti() {
  if (reduced) return;
  for (let i = 0; i < 130; i++) {
    spawn({ x: Math.random() * innerWidth, y: -12 - Math.random() * innerHeight * 0.3,
      vx: (Math.random() - 0.5) * 90, vy: 90 + Math.random() * 150,
      life: 0, maxLife: 2.4 + Math.random() * 1.6, size: 2.6 + Math.random() * 3.4,
      hue: Math.random() * 360, grav: 130, drag: 0.985, sway: Math.random() * 6.28 });
  }
}
export function shake(amount) { if (!reduced) trauma = Math.min(1, trauma + amount); }
export function floatText(x, y, text, cls = "dmg") {
  const el = document.createElement("div");
  el.className = "floater " + cls;
  el.textContent = text;
  el.style.left = (x + (Math.random() - 0.5) * 46) + "px";
  el.style.top = y + "px";
  floaters.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}
export function centerOf(el) {
  if (!el) return { x: innerWidth / 2, y: innerHeight / 2 };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, reduced ? Math.min(ms, 30) : ms));
