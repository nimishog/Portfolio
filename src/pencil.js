// Pencil sound (synthesised, no audio file), handwritten name, doodling on empty paper, theme toggle.
const root = document.documentElement;
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let soundOn = store.get('sound') !== 'off';
let ctx, playing;

// Graphite on paper: noise in the 1-7 kHz range, shaped into short uneven strokes with a gritty surface.
function strokes(seconds) {
  const rate = ctx.sampleRate, buf = ctx.createBuffer(1, Math.ceil(seconds * rate), rate), d = buf.getChannelData(0);
  let i = 0;
  while (i < d.length) {
    const len = (0.07 + Math.random() * 0.13) * rate, force = 0.45 + Math.random() * 0.55;
    let grit = 1;
    for (let n = 0; n < len && i < d.length; n++, i++) {
      if (n % 36 === 0) grit = 0.35 + Math.random() * 0.65;
      const p = n / len;
      d[i] = (Math.random() * 2 - 1) * grit * force * Math.min(1, p * 9) * Math.pow(1 - p, 0.55);
    }
    i += Math.floor((0.015 + Math.random() * 0.05) * rate);
  }
  return buf;
}
function scratch(seconds, volume = 0.3) {
  if (!soundOn) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx ||= new AC();
  const go = () => {
    playing?.stop();
    const src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), body = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = strokes(seconds);
    hp.type = 'highpass'; hp.frequency.value = 1100;
    body.type = 'peaking'; body.frequency.value = 2900; body.Q.value = 0.9; body.gain.value = 8;
    lp.type = 'lowpass'; lp.frequency.value = 7000;
    gain.gain.value = volume;
    src.connect(hp).connect(body).connect(lp).connect(gain).connect(ctx.destination);
    src.start();
    playing = src;
    src.onended = () => { if (playing === src) playing = undefined; };
  };
  // Browsers keep audio suspended until the visitor interacts with the page.
  if (ctx.state === 'running') go(); else ctx.resume().then(go).catch(() => {});
}

const sound = document.getElementById('sound');
const showSound = () => sound.setAttribute('aria-pressed', String(soundOn));
showSound();
sound.addEventListener('click', () => {
  soundOn = !soundOn; store.set('sound', soundOn ? 'on' : 'off'); showSound();
  if (soundOn) scratch(0.5); else playing?.stop();
});

document.getElementById('theme').addEventListener('click', () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  store.set('theme', root.dataset.theme);
});

// Email links copy the address. Without JavaScript, or if copying is refused, they open the mail app as usual.
const toast = document.getElementById('toast');
let toastTimer;
for (const a of document.querySelectorAll('[data-copy]')) a.addEventListener('click', async (e) => {
  if (!navigator.clipboard || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  try { await navigator.clipboard.writeText(a.dataset.copy); } catch { location.href = a.href; return; }
  toast.textContent = `Copied ${a.dataset.copy}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.textContent = ''; }, 3000);
});

const written = document.querySelector('.written');
const WRITE = 1.7;
function write() {
  if (!calm.matches) { written.classList.remove('go'); void written.offsetWidth; written.classList.add('go'); }
  scratch(calm.matches ? 0.6 : WRITE);
}

// Drag on empty paper to doodle; lines fade after a few seconds.
const cv = document.getElementById('doodle'), g = cv.getContext('2d');
let lines = [], drawing = null, drew = false, raf = 0, lastTick = 0, heard = false;
const PAPER = 'body,main,section,header,footer,.wrap,.paper';
function size() { const r = devicePixelRatio || 1; cv.width = innerWidth * r; cv.height = innerHeight * r; g.setTransform(r, 0, 0, r, 0, 0); }
function paint(now) {
  g.clearRect(0, 0, innerWidth, innerHeight);
  g.strokeStyle = getComputedStyle(cv).color; g.lineWidth = 2; g.lineCap = g.lineJoin = 'round';
  lines = lines.filter((l) => l === drawing || now - l.end < 5000);
  for (const l of lines) {
    g.globalAlpha = l === drawing ? 0.85 : 0.85 * Math.max(0, Math.min(1, (5000 - (now - l.end)) / 1500));
    g.beginPath();
    l.p.forEach(([x, y], i) => (i ? g.lineTo(x, y - scrollY) : g.moveTo(x, y - scrollY)));
    g.stroke();
  }
  raf = lines.length ? requestAnimationFrame(paint) : 0;
}
if (matchMedia('(pointer: fine)').matches) {
  size(); addEventListener('resize', size);
  addEventListener('pointerdown', (e) => {
    drew = false;
    if (e.button || !e.target.matches(PAPER)) return;
    drawing = { p: [[e.clientX, e.clientY + scrollY]] };
    document.body.classList.add('drawing');
  });
  addEventListener('pointermove', (e) => {
    if (!drawing) return;
    drawing.p.push([e.clientX, e.clientY + scrollY]);
    if (drawing.p.length === 4) { drew = heard = true; lines.push(drawing); raf ||= requestAnimationFrame(paint); }
    if (drew && performance.now() - lastTick > 130) { lastTick = performance.now(); scratch(0.16, 0.2); }
  });
  const stop = () => { if (drawing) { drawing.end = performance.now(); drawing = null; document.body.classList.remove('drawing'); } };
  addEventListener('pointerup', stop); addEventListener('pointercancel', stop); addEventListener('blur', stop);
  // Without this, dragging from empty paper would select page text.
  addEventListener('selectstart', (e) => { if (drawing) e.preventDefault(); });
}

if (written) {
  document.getElementById('rewrite').addEventListener('click', () => { heard = true; write(); });
  // The first click on empty paper writes the name again, this time with sound.
  addEventListener('click', (e) => {
    if (heard || drew || !soundOn || !e.target.matches(PAPER) || scrollY > innerHeight / 2) return;
    heard = true; write();
  });
}
