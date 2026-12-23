{
const $ = id => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const COLORS = ["#F2186F", "#F5B518", "#F7F2E9", "#8fd0cc"];
const rnd = (a, b) => a + Math.random() * (b - a);
const replay = (el, cls, ms) => { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); clearTimeout(el["t" + cls]); el["t" + cls] = setTimeout(() => el.classList.remove(cls), ms); };

/* ---------- Suoni: solo quando si tocca, muti mentre parla il podcast ---------- */
const audio = $("podcast");
let ctx;
try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* iPhone: suoni anche in modalità silenziosa */ }
document.addEventListener("touchstart", () => {}, { passive: true });
function tone(type, freqs, dur, vol, when = 0) {
  if (!audio.paused) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== "running") ctx.resume();
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(freqs[0], t);
    freqs.slice(1).forEach((f, i) => o.frequency.exponentialRampToValueAtTime(f, t + dur * (i + 1) / (freqs.length - 1)));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch (e) { /* senza audio si gioca lo stesso */ }
}
/* Terremotino: sul telefono trema solo ciò che si vede, altrimenti la pagina lampeggia */
function quake() {
  if (calm) return;
  if (!matchMedia("(pointer: coarse)").matches) return replay(document.body, "quake", 400);
  document.querySelectorAll(".story-paragraph, .chapter-kicker, .scene").forEach(e => { const r = e.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) replay(e, "quake", 400); });
}
const pi = (k = 1, when = 0) => tone("sine", [2100 * k, 3300 * k, 2500 * k], 0.13, 0.16, when);
const bell = f => { tone("sine", [f, f], 0.9, 0.16); tone("sine", [f * 2.76, f * 2.76], 0.4, 0.04); };
const pop = () => tone("sine", [rnd(500, 700), 1500], 0.07, 0.16);
const thud = () => tone("sine", [130, 42], 0.28, 0.5);

/* ---------- Coriandoli ---------- */
function burst(el, words, n, power = 1) {
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "fly"; s.textContent = words[i % words.length];
    s.style.color = COLORS[i % 3 === 0 ? 1 : i % 3 === 1 ? 2 : 3];
    s.style.fontSize = rnd(20, 46) + "px"; s.setAttribute("aria-hidden", "true");
    document.body.append(s);
    const a = rnd(-Math.PI, 0), d = rnd(110, 300) * power, dx = Math.cos(a) * d, dy = Math.sin(a) * d, z = rnd(-60, 60);
    s.animate([
      { transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(.2)`, opacity: 1 },
      { transform: `translate(${x + dx}px,${y + dy}px) translate(-50%,-50%) rotate(${z}deg)`, opacity: 1, offset: .45, easing: "ease-in" },
      { transform: `translate(${x + dx * 1.25}px,${y + dy + 260}px) translate(-50%,-50%) rotate(${z * 2}deg)`, opacity: 0 }
    ], { duration: rnd(1100, 1900), easing: "cubic-bezier(.1,.8,.3,1)" }).onfinish = () => s.remove();
  }
}

/* ---------- Neve ---------- */
const flakes = [...document.querySelectorAll(".snow")].map(c => ({ c, g: c.getContext("2d"), on: false, w: 0, h: 0, f: [] }));
const fit = s => {
  const d = Math.min(2, devicePixelRatio || 1);
  s.w = s.c.clientWidth; s.h = s.c.clientHeight; s.c.width = s.w * d; s.c.height = s.h * d; s.g.setTransform(d, 0, 0, d, 0, 0);
  const n = Math.min(110, Math.round(s.w * s.h / 9000));
  s.f = Array.from({ length: n }, () => ({ x: Math.random() * s.w, y: Math.random() * s.h, r: rnd(1, 3.6), p: rnd(0, 6) }));
};
const paint = (s, t) => {
  s.g.clearRect(0, 0, s.w, s.h); s.g.fillStyle = "rgba(255,255,255,.7)"; s.g.beginPath();
  for (const f of s.f) {
    if (t) { f.y += f.r * .38; f.x += Math.sin(t / 1400 + f.p) * .35; if (f.y > s.h + 4) { f.y = -4; f.x = Math.random() * s.w; } }
    s.g.moveTo(f.x + f.r, f.y); s.g.arc(f.x, f.y, f.r, 0, 7);
  }
  s.g.fill();
};
const see = new IntersectionObserver(es => es.forEach(e => { const s = flakes.find(k => k.c === e.target); s.on = e.isIntersecting; }));
flakes.forEach(s => see.observe(s.c));
let lastW = 0;
function resize() {
  if (innerWidth === lastW) return; lastW = innerWidth;
  flakes.forEach(s => { fit(s); paint(s, 0); }); garland(); scenes();
}

/* Sul telefono le scenette sono inquadrate più da vicino */
let pigMin = 20, pigMax = 500;
function scenes() {
  const m = innerWidth <= 800, box = (id, a, b) => document.querySelector("#" + id + " svg").setAttribute("viewBox", m ? a : b);
  box("sPiedi", "118 -20 410 360", "0 0 640 340"); box("sJacuzzi", "32 -110 588 490", "0 0 640 380");
  box("sPiccioni", "66 -80 508 520", "0 0 640 440"); box("sCasa", "24 -50 612 470", "0 0 640 420");
  pigMin = m ? 80 : 20; pigMax = m ? 430 : 500;
}

/* ---------- Palla di neve ---------- */
const globe = $("globe"), gs = $("globeSnow"), gg = gs.getContext("2d");
gs.width = gs.height = 460;
const gf = Array.from({ length: 90 }, () => ({ x: rnd(0, 460), y: rnd(0, 460), vx: 0, vy: 0, r: rnd(1.2, 3.8) }));
function globeStep() {
  gg.clearRect(0, 0, 460, 460); gg.fillStyle = "rgba(255,253,248,.95)"; gg.beginPath();
  for (const f of gf) {
    f.vx *= .965; f.vy = f.vy * .965 + f.r * .012; f.x += f.vx; f.y += f.vy;
    if (f.x < 0 || f.x > 460) { f.vx *= -.8; f.x = Math.max(0, Math.min(460, f.x)); }
    if (f.y > 466) { f.y = -6; f.x = rnd(0, 460); } if (f.y < -10) f.vy = Math.abs(f.vy) * .5;
    gg.moveTo(f.x + f.r, f.y); gg.arc(f.x, f.y, f.r, 0, 7);
  }
  gg.fill();
}
globe.addEventListener("click", () => {
  gf.forEach(f => { f.vx = rnd(-13, 13); f.vy = rnd(-15, 6); });
  replay(globe, "hop", 620); pi(); pi(1.12, .16);
  burst(globe.querySelector(".floating-stamp"), ["PI!", "pi", "✳"], 7, .7);
});

/* ---------- Lucine: ogni tocco suona la nota successiva di Jingle Bells ---------- */
const N = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 };
const SONG = "EEEEEEEGCDEFFFFFEEEEDDEDGEEEEEEEGCDEFFFFFEEEGGFDC";
let note = 0;
function garland() {
  const box = $("garland"), w = box.clientWidth, n = Math.max(7, Math.min(18, Math.floor(w / 76))), swags = Math.max(2, Math.round(w / 420)), sw = w / swags;
  const yAt = x => { const u = (x % sw) / sw; return 4 + 4 * 34 * u * (1 - u); };
  let d = "M0 4"; for (let i = 0; i < swags; i++) d += `Q${(i + .5) * sw} 72 ${(i + 1) * sw} 4`;
  box.innerHTML = `<svg aria-hidden="true"><path d="${d}" fill="none" stroke="#252522" stroke-width="3"/></svg>`;
  for (let i = 0; i < n; i++) {
    const x = (i + .5) * w / n, b = document.createElement("button");
    b.type = "button"; b.className = "bulb"; b.setAttribute("aria-label", "Suona la lucina " + (i + 1));
    b.style.cssText = `left:${x}px;top:${yAt(x) - 3}px;--c:${COLORS[i % 4]};--d:${-(i % 5) * .6}s`;
    b.addEventListener("click", () => { bell(N[SONG[note++ % SONG.length]]); replay(b, "ding", 700); });
    box.append(b);
  }
}

/* ---------- Lettore del podcast ---------- */
const player = $("player"), playBtn = $("playBtn"), seek = $("seek"), clock = $("clock");
player.hidden = false; audio.removeAttribute("controls");
const mmss = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const sync = () => { seek.value = audio.currentTime; seek.style.setProperty("--p", audio.currentTime / seek.max * 100 + "%"); clock.textContent = mmss(audio.currentTime); seek.setAttribute("aria-valuetext", mmss(audio.currentTime)); };
const setMax = () => { if (isFinite(audio.duration)) seek.max = Math.floor(audio.duration); };
audio.addEventListener("loadedmetadata", setMax); setMax();
audio.addEventListener("timeupdate", sync);
for (const ev of ["play", "pause", "ended"]) audio.addEventListener(ev, () => { player.classList.toggle("playing", !audio.paused); playBtn.setAttribute("aria-label", audio.paused ? "Ascolta" : "Pausa"); });
playBtn.addEventListener("click", () => { if (audio.paused) audio.play().catch(() => { clock.textContent = "–:––"; }); else audio.pause(); });
seek.addEventListener("input", () => { audio.currentTime = +seek.value; sync(); });

/* ---------- Gigapiedi ---------- */
const piedi = $("sPiedi"); let left = true;
piedi.querySelector("button").addEventListener("click", () => {
  replay($(left ? "footL" : "footR"), "stomp", 430); left = !left;
  replay(piedi.querySelector(".body"), "bob", 430);
  setTimeout(() => {
    thud(); if (navigator.vibrate) navigator.vibrate(60);
    quake();
    piedi.querySelectorAll(".hop").forEach(h => replay(h, "jump", 750));
    replay(piedi.querySelector(".stink"), "on", 1650);
  }, 300);
});

/* ---------- Jacuzzi ---------- */
const jac = $("sJacuzzi"), bubs = $("bubbles"); let jacOn = false;
new IntersectionObserver(e => { jacOn = e[0].isIntersecting; }).observe(jac);
function bubble() {
  const b = document.createElement("span"), s = rnd(26, 58);
  b.className = "bub"; b.style.cssText = `left:${rnd(36, 86)}%;width:${s}px;height:${s}px;--t:${rnd(4, 7)}s;--x:${rnd(-40, 40)}px`;
  b.addEventListener("pointerdown", () => { pop(); if (Math.random() < .3) { pi(1.2, .06); burst(b, ["pi"], 1, .4); } b.classList.add("pop"); setTimeout(() => b.remove(), 200); });
  b.addEventListener("animationend", () => b.remove()); bubs.append(b);
}
setInterval(() => { if (jacOn && !document.hidden && bubs.childElementCount < 16) bubble(); }, 380);
$("tub").addEventListener("click", () => {
  replay(jac, "squirt", 2100);
  tone("sawtooth", [300, 900, 200], .4, .04); setTimeout(() => pi(.8), 420);
  for (let i = 0; i < 5; i++) setTimeout(bubble, i * 60);
});

/* ---------- Piccioni Trasportatori ---------- */
const NS = "http://www.w3.org/2000/svg", pig = $("pigeon"), pile = $("pile"), cargo = $("cargo"), pigHint = $("pigHint");
let px = 420, py = 60, dir = -1, dropping = false, count = 0; const ROWS = [6, 7, 6, 5], FULL = 24;
const movePig = () => pig.setAttribute("transform", dir < 0 ? `translate(${px} ${py})` : `translate(${px + 120} ${py}) scale(-1 1)`);
function pigStep(t) { px += dir * 2.1; py = 56 + Math.sin(t / 500) * 14; if (px < pigMin) dir = 1; if (px > pigMax) dir = -1; movePig(); }
movePig();
const slot = i => { let r = 0; while (i >= ROWS[r]) i -= ROWS[r++]; const w = 62; return [320 - ROWS[r] * w / 2 + i * w, 338 - r * 48]; };
function place() {
  const [x, y] = slot(count), g = document.createElementNS(NS, "g");
  g.setAttribute("class", "item"); g.setAttribute("transform", `translate(${x} ${y}) rotate(${rnd(-14, 14)} 30 30)`);
  g.innerHTML = `<g><use href="#it${count % 4}" width="60" height="60"/></g>`; pile.append(g); count++;
  pigHint.textContent = ["Una bossetta!", "Un cappottino!", "Una sciappetta!", "Una scarpa!"][(count - 1) % 4];
  if (count === FULL) pigHint.textContent = "Lo spazio era sempre meno";
}
$("sPiccioni").querySelector("button").addEventListener("click", () => {
  if (dropping) return;
  if (count >= FULL) {
    dropping = true; thud(); quake();
    pile.querySelectorAll(".item").forEach(i => { i.style.opacity = 0; });
    setTimeout(() => { pile.replaceChildren(); count = 0; dropping = false; pigHint.textContent = "Tocca il piccione"; }, 520); return;
  }
  dropping = true; pi(.75);
  const [tx, ty] = slot(count), sx = px + 32, sy = py + 82, box = document.createElementNS(NS, "g");
  box.innerHTML = cargo.innerHTML.replace(/<path d="M60 66V84"[^>]*>(<\/path>)?/, ""); cargo.style.opacity = 0; pig.parentNode.append(box);
  const t0 = performance.now(), dur = 420;
  (function fall(t) {
    const u = Math.min(1, Math.max(0, (t - t0) / dur));
    box.setAttribute("transform", `translate(${sx + (tx - sx) * u - 32} ${sy + (ty - sy) * u * u - 82}) rotate(${u * 200} 60 99)`);
    if (u < 1) return requestAnimationFrame(fall);
    box.remove(); place(); pop(); cargo.style.opacity = 1; dropping = false;
  })(t0);
});

/* ---------- La casa che verrà ---------- */
const casa = $("sCasa"), pezzi = [...casa.querySelectorAll(".pz")], casaHint = $("casaHint"); let k = 1;
casa.querySelector("button").addEventListener("click", () => {
  if (k >= pezzi.length) { burst(casa, ["♥", "pi", "✳"], 16); pi(); pi(1.2, .14); return; }
  pezzi[k].classList.add("on", "new"); bell([523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319][k - 1]); k++;
  if (k === pezzi.length) { casa.classList.add("done"); casaHint.textContent = "La casa che verrà"; setTimeout(() => burst(casa, ["♥", "✳", "pi"], 22, 1.2), 350); }
});

/* ---------- DI’ «PI» ---------- */
const piButton = $("piButton"), piBurst = $("piBurst"), tree = $("tree"), bulbs = $("bulbs"), chick = document.querySelector(".tree-chick");
[[210, 112], [180, 136], [238, 140], [196, 188], [232, 200], [156, 226], [268, 228], [212, 238], [150, 288], [196, 296], [246, 290], [288, 306], [112, 350], [160, 340], [212, 350], [262, 346], [314, 356], [128, 318], [182, 262], [246, 256]]
  .forEach(([x, y], i) => { const c = document.createElementNS(NS, "circle"); c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 10); c.style.cssText = `--c:${COLORS[i % 4]};--d:${-(i % 4) * .25}s`; bulbs.append(c); });
let presses = 0, piT;
piButton.addEventListener("click", () => {
  presses++;
  const step = Math.min(presses, 10);
  piBurst.textContent = "P" + "I".repeat(4 + step) + "! ✳";
  piButton.textContent = "ANCORA UNA VOLTA";
  pi(1 + step * .035); replay(chick, "jump", 520);
  [...bulbs.children].slice(0, step * 2).forEach(c => c.classList.add("on"));
  burst(piButton, ["pi", "PI!", "✳", "pi", "♥"], 8 + step);
  if (presses === 10) {
    tree.classList.add("full");
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => bell(f), 150 + i * 130));
    setTimeout(() => burst(tree, ["♥", "PI!", "✳"], 40, 1.6), 400);
  }
  clearTimeout(piT); piT = setTimeout(() => { piBurst.textContent = ""; }, 1800);
});

/* ---------- L’ultimo pacchetto: tre tocchi e si apre ---------- */
const box = $("giftBox"), voucher = $("voucher"), vImg = $("voucherImg"); let taps = 0, lesson = "modellato";
box.addEventListener("click", () => {
  if (taps > 2) return;
  taps++; replay(box, "wob", 520); pi(1 + taps * .15);
  if (taps < 3) { box.classList.add("t" + taps); $("giftHint").textContent = ["Ancora!", "Un altro ancora!"][taps - 1]; return; }
  new Image().src = "assets/buono-tornio.png";
  box.classList.add("go"); burst(box, ["♥", "PI!", "✳", "pi"], 34, 1.5);
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => bell(f), i * 120));
  setTimeout(() => { $("giftClosed").hidden = true; $("giftOpen").hidden = false; $("giftTitle").focus({ preventScroll: true }); $("regalo").scrollIntoView({ block: "start" }); }, 950);
});
function choose(k) {
  if (k === lesson) return; lesson = k; pi(1.1); voucher.classList.add("turn");
  document.querySelectorAll(".choice button").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === k));
  setTimeout(() => { vImg.src = `assets/buono-${k}.png`; vImg.alt = `Buono regalo per Alice: una lezione privata di ${k} presso Kanso Ceramica, da Amin`; voucher.classList.remove("turn"); }, 230);
}
document.querySelectorAll(".choice button").forEach(b => b.addEventListener("click", () => choose(b.dataset.k)));
voucher.addEventListener("click", () => choose(lesson === "tornio" ? "modellato" : "tornio"));

/* ---------- Un solo motore per tutto ---------- */
addEventListener("resize", resize); resize();
const vis = { globe: true, pig: false };
new IntersectionObserver(e => { vis.globe = e[0].isIntersecting; }).observe(globe);
new IntersectionObserver(e => { vis.pig = e[0].isIntersecting; }).observe($("sPiccioni"));
let prev = 0;
function loop(t) {
  requestAnimationFrame(loop);
  if (t - prev < 15) return; prev = t;
  if (!calm) flakes.forEach(s => s.on && paint(s, t));
  if (vis.globe) globeStep();
  if (vis.pig) pigStep(t);
}
requestAnimationFrame(loop);
}
