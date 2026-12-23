/* Qishki effekt: qor yog'adi, sahifa pastida to'planadi; foydalanuvchi shu qordan sahifa burchagida qorbobo yasaydi.
   1-dekabr – 20-yanvar oralig'ida o'zi yoqiladi (?qor=1 bilan istalgan vaqtda). */
(function () {
  const now = new Date(), mo = now.getMonth(), dy = now.getDate();
  if (!(mo === 11 || (mo === 0 && dy <= 20) || /[?&]qor=1/.test(location.search))) return;
  const LS = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const SS = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch (e) {} };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let on = LS('qor') !== '0';
  const TX = {
    uz: { btn: 'Qorbobo yasash', b: ['Pastki qism', 'O‘rta qism', 'Bosh'], deco: 'Bezatilmoqda…', hi: 'Yangi yilingiz bilan!', again: 'Qayta yasash', off: 'Qorni o‘chirish', onn: 'Qorni yoqish', tip: 'Tugmani bosib turing — pastdagi qor yig‘ilib, qorbobo yasaladi ☃️' },
    ru: { btn: 'Слепить снеговика', b: ['Нижний ком', 'Средний ком', 'Голова'], deco: 'Украшаем…', hi: 'С Новым годом!', again: 'Слепить заново', off: 'Выключить снег', onn: 'Включить снег', tip: 'Удерживайте кнопку — снег соберётся в снеговика ☃️' },
    en: { btn: 'Build a snowman', b: ['Base', 'Body', 'Head'], deco: 'Decorating…', hi: 'Happy New Year!', again: 'Build again', off: 'Snow off', onn: 'Snow on', tip: 'Press and hold — the snow below rolls into a snowman ☃️' }
  };
  const tx = () => TX[(LS('lang') || 'uz').slice(0, 2)] || TX.uz;

  const st = document.createElement('style');
  st.textContent = `
  #qorCv{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:900}
  #qorUi{position:fixed;bottom:clamp(12px,2vh,22px);z-index:950;display:flex;align-items:center;gap:8px;font-family:inherit}
  .qorB{position:relative;display:flex;align-items:center;gap:9px;border:0;cursor:pointer;border-radius:999px;color:#fff;font-weight:700;font-size:14px;
    background:linear-gradient(135deg,#0b2a6b,#1e56d6);box-shadow:0 10px 26px rgba(10,30,90,.35),inset 0 1px 0 rgba(255,255,255,.25);transition:transform .2s,box-shadow .2s;
    user-select:none;-webkit-user-select:none;touch-action:none;-webkit-tap-highlight-color:transparent}
  #qorMain{padding:9px 18px 9px 9px}
  #qorMain .ic{position:relative;width:34px;height:34px;display:grid;place-items:center;font-size:20px;border-radius:50%;background:rgba(255,255,255,.14)}
  #qorMain .ic svg{position:absolute;inset:-3px;width:40px;height:40px;transform:rotate(-90deg)}
  #qorMain .ic circle{fill:none;stroke:#f2c14e;stroke-width:3.5;stroke-linecap:round;stroke-dasharray:113;stroke-dashoffset:113;transition:stroke-dashoffset .12s}
  #qorMain:hover,#qorTog:hover{transform:translateY(-2px)}
  #qorMain.hold{transform:scale(.96);box-shadow:0 0 0 6px rgba(242,193,78,.28),0 10px 26px rgba(10,30,90,.35)}
  #qorMain.pulse{animation:qorPulse 2.2s ease-in-out infinite}
  @keyframes qorPulse{0%,100%{box-shadow:0 10px 26px rgba(10,30,90,.35),0 0 0 0 rgba(242,193,78,.55)}50%{box-shadow:0 10px 26px rgba(10,30,90,.35),0 0 0 12px rgba(242,193,78,0)}}
  #qorTog{width:40px;height:40px;justify-content:center;font-size:17px;padding:0}
  #qorTip{position:absolute;bottom:calc(100% + 10px);left:0;width:230px;padding:10px 12px;border-radius:14px;background:#fff;color:#0b1f4d;font-size:12.5px;font-weight:600;line-height:1.35;
    box-shadow:0 12px 30px rgba(10,30,90,.25);opacity:0;transform:translateY(6px);transition:.3s;pointer-events:none}
  #qorTip.show{opacity:1;transform:none}
  #qorTip:after{content:"";position:absolute;top:100%;left:26px;border:7px solid transparent;border-top-color:#fff}
  #qorHit{position:fixed;z-index:940;cursor:pointer;display:none;border-radius:40% 40% 30% 30%}
  #qorSay{position:fixed;z-index:945;padding:9px 14px;border-radius:16px 16px 16px 4px;background:#fff;color:#0b1f4d;font-weight:800;font-size:14px;white-space:nowrap;
    box-shadow:0 12px 28px rgba(10,30,90,.28);opacity:0;transform:scale(.6);transform-origin:0 100%;transition:.35s cubic-bezier(.2,.9,.3,1.4);pointer-events:none}
  #qorSay.show{opacity:1;transform:none}
  @media(max-width:600px){#qorMain .tx{display:none}#qorMain{padding:7px}#qorTip{width:200px}}
  @media print{#qorCv,#qorUi,#qorHit,#qorSay{display:none}}`;
  document.head.appendChild(st);

  /* ---------- canvas ---------- */
  const cv = document.createElement('canvas'); cv.id = 'qorCv'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  const c = cv.getContext('2d');
  let W, H, DPR, K = 1, flakes = [], ground = [], COL = 5, mouse = { x: -999, y: -999 };
  const SX = () => Math.round(28 + 64 * K);
  const R0 = [46, 34, 25];
  const R = i => R0[i] * K;
  function mk(any) {
    const z = Math.random(), r = .8 + z * z * 3.6;
    return { x: Math.random() * W, y: any ? Math.random() * H : -12, z, r, vy: .3 + z * 1.05, ph: Math.random() * 6.28, sw: .3 + Math.random() * .9,
      a: .35 + z * .6, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .03, crystal: z > .78 && Math.random() < .55 };
  }
  const CR = document.createElement('canvas'); CR.width = CR.height = 64;
  (() => { const g = CR.getContext('2d'); g.translate(32, 32); g.strokeStyle = '#fff'; g.lineWidth = 3.2; g.lineCap = 'round'; g.shadowColor = 'rgba(180,210,255,.9)'; g.shadowBlur = 4;
    for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -27); g.moveTo(0, -12); g.lineTo(-7, -19); g.moveTo(0, -12); g.lineTo(7, -19); g.moveTo(0, -20); g.lineTo(-4, -25); g.moveTo(0, -20); g.lineTo(4, -25); g.stroke(); } })();
  const gAt = x => ground[Math.max(0, Math.min(ground.length - 1, Math.round(x / COL)))] || 0;
  const MAXG = () => Math.min(54, H * .07);

  /* ---------- snowman state ---------- */
  let stage = 0, grow = 0, holding = false, balls = [], decoT = 0, deco = 0, parts = [], wave = -1e9, sayT = -1e9;
  if (LS('qorbobo') === '1') { stage = 3; balls = [{ i: 0, t: -1e9 }, { i: 1, t: -1e9 }, { i: 2, t: -1e9 }]; deco = 1; decoT = -1e9; }
  const baseY = () => H - Math.max(0, Math.min(MAXG(), gAt(SX()))) + 4;
  const ballCY = i => { let y = baseY(); for (let k = 0; k < i; k++) y -= R(k) * 2 * .84; return y - R(i); };

  /* ---------- UI ---------- */
  const ui = document.createElement('div'); ui.id = 'qorUi';
  ui.innerHTML = `<button class="qorB" id="qorMain" type="button"><span class="ic">☃️<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/></svg></span><span class="tx"></span></button>
    <button class="qorB" id="qorTog" type="button">❄</button><div id="qorTip"></div>`;
  document.body.appendChild(ui);
  const hit = document.createElement('div'); hit.id = 'qorHit'; document.body.appendChild(hit);
  const say = document.createElement('div'); say.id = 'qorSay'; document.body.appendChild(say);
  const mainB = ui.querySelector('#qorMain'), togB = ui.querySelector('#qorTog'), tip = ui.querySelector('#qorTip'), ring = ui.querySelector('circle');
  function placeUi() { ui.style.left = (SX() + R(0) + 14) + 'px'; }
  function labels() {
    const L = tx();
    mainB.querySelector('.tx').textContent = stage >= 3 ? (deco < 1 ? L.deco : L.again) : (holding || grow > 0 ? L.b[stage] + ' · ' + Math.round(grow * 100) + '%' : L.btn);
    togB.title = on ? L.off : L.onn; togB.setAttribute('aria-label', togB.title); togB.style.opacity = on ? 1 : .55; tip.textContent = L.tip; say.textContent = L.hi + ' 🎄';
    ring.style.strokeDashoffset = 113 * (1 - (stage >= 3 ? 1 : (stage + grow) / 3));
    mainB.classList.toggle('pulse', stage === 0 && grow === 0 && !holding);
  }
  function resetMan() { stage = 0; grow = 0; balls = []; deco = 0; parts = []; SS('qorbobo', null); labels(); }
  const startHold = e => {
    e.preventDefault(); if (!on) { on = true; SS('qor', '1'); }
    if (stage >= 3) { if (deco >= 1) resetMan(); return; }
    holding = true; mainB.classList.add('hold'); tip.classList.remove('show'); labels();
  };
  const endHold = () => { if (!holding) return; holding = false; mainB.classList.remove('hold'); labels(); };
  mainB.addEventListener('pointerdown', startHold); addEventListener('pointerup', endHold); addEventListener('pointercancel', endHold); mainB.addEventListener('pointerleave', endHold);
  mainB.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) startHold(e) }); mainB.addEventListener('keyup', endHold);
  mainB.addEventListener('contextmenu', e => e.preventDefault());
  mainB.addEventListener('mouseenter', () => { if (stage === 0 && !holding) tip.classList.add('show') }); mainB.addEventListener('mouseleave', () => tip.classList.remove('show'));
  togB.onclick = () => { on = !on; SS('qor', on ? '1' : '0'); labels(); };
  hit.onclick = () => { wave = performance.now(); sayT = performance.now(); };
  if (!LS('qorTipSeen') && stage === 0) setTimeout(() => { tip.classList.add('show'); SS('qorTipSeen', '1'); setTimeout(() => tip.classList.remove('show'), 6500) }, 2500);
  addEventListener('storage', labels); document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.ldd')) setTimeout(labels, 60) });

  function size() {
    DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; K = W < 600 ? .72 : 1;
    cv.width = W * DPR; cv.height = H * DPR; c.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = Math.ceil(W / COL) + 2, old = ground;
    ground = Array.from({ length: n }, (_, i) => old.length ? old[Math.floor(i * old.length / n)] : Math.max(0, 8 + 5 * Math.sin(i / 9) + 4 * Math.sin(i / 23)));
    const want = Math.round(Math.min(190, Math.max(55, W * H / 9000)) * (reduce ? .35 : 1));
    while (flakes.length < want) flakes.push(mk(true)); flakes.length = want;
    placeUi();
  }
  addEventListener('resize', size);
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY }, { passive: true });

  /* ---------- drawing ---------- */
  const ease = x => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
  const back = x => { x = Math.min(1, Math.max(0, x)); const k = 1.70158; return 1 + (k + 1) * (x - 1) ** 3 + k * (x - 1) ** 2; };
  function ball(x, y, r) {
    if (r < 1) return;
    c.save(); c.shadowColor = 'rgba(20,60,150,.28)'; c.shadowBlur = 12; c.shadowOffsetY = 4;
    const g = c.createRadialGradient(x - r * .38, y - r * .42, r * .08, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.62, '#f1f6ff'); g.addColorStop(1, '#b8cdf2');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); c.restore();
    c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) { const a = i * 1.7, d = r * .55; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * .8, r * .06, 0, 6.28); c.fill(); }
  }
  function snowman(ts) {
    const x = SX();
    if (!balls.length && grow <= 0) return;
    c.fillStyle = 'rgba(30,70,160,.2)'; c.beginPath(); c.ellipse(x, baseY() - 2, R(0) * 1.15, R(0) * .2, 0, 0, 6.28); c.fill();
    for (const b of balls) { const k = back((ts - b.t) / 520); ball(x, ballCY(b.i) - (1 - k) * 40 * K, R(b.i)); }
    if (stage < 3 && grow > 0) { const wob = holding ? Math.sin(ts / 55) * 1.3 : 0, rr = R(stage) * Math.max(.12, grow); ball(x + wob, ballCY(stage) + R(stage) - rr, rr); }
    if (stage < 3) return;
    const hy = ballCY(2), by = ballCY(1), r2 = R(2), s = K, k = i => ease(deco * 3.4 - i * .5);
    const wv = Math.max(0, 1 - (ts - wave) / 1600), wa = Math.sin((ts - wave) / 90) * wv;
    c.lineCap = 'round';
    if (k(0) > 0) { const a = k(0); c.strokeStyle = '#6b3f1f'; c.lineWidth = 3.4 * s;
      c.beginPath(); c.moveTo(x - 27 * s, by - 4 * s); c.lineTo(x - (27 + 34 * a) * s, by - 22 * a * s); c.moveTo(x - (27 + 22 * a) * s, by - 14 * a * s); c.lineTo(x - (27 + 28 * a) * s, by - 30 * a * s); c.stroke();
      const ex = x + (27 + 34 * a) * s, ey = by - (26 + 14 * wa) * a * s - Math.sin(ts / 700) * 2;
      c.beginPath(); c.moveTo(x + 27 * s, by - 4 * s); c.lineTo(ex, ey); c.moveTo(x + (27 + 24 * a) * s, by - 19 * a * s); c.lineTo(ex - 2 * s, ey - 11 * s); c.stroke(); }
    c.fillStyle = '#20232c';
    for (let i = 0; i < 3; i++) if (k(1) > i / 3) { c.beginPath(); c.arc(x, by - 13 * s + i * 13 * s, 3.4 * s, 0, 6.28); c.fill(); }
    if (k(2) > 0) { const bl = (ts % 4200) < 140 ? .2 : 1;
      c.beginPath(); c.ellipse(x - 8 * s, hy - 6 * s, 3 * s, 3 * s * bl, 0, 0, 6.28); c.ellipse(x + 8 * s, hy - 6 * s, 3 * s, 3 * s * bl, 0, 0, 6.28); c.fill();
      c.fillStyle = 'rgba(255,120,140,.35)'; c.beginPath(); c.arc(x - 15 * s, hy + 3 * s, 4 * s, 0, 6.28); c.arc(x + 15 * s, hy + 3 * s, 4 * s, 0, 6.28); c.fill();
      c.fillStyle = '#20232c'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(x + i * 5 * s, hy + (10 - Math.abs(i) * 1.7) * s, 1.6 * s, 0, 6.28); c.fill(); } }
    if (k(3) > 0) { const a = k(3); c.fillStyle = '#f28c28'; c.beginPath(); c.moveTo(x, hy - 2.5 * s); c.lineTo(x + 21 * a * s, hy + 1 * s); c.lineTo(x, hy + 4 * s); c.fill(); }
    if (k(4) > 0) { const a = k(4), sy = hy + r2 - 2 * s, fl = Math.sin(ts / 380) * 3 * s;
      c.fillStyle = '#d9302c'; c.beginPath(); c.ellipse(x, sy, 25 * a * s, 6.5 * s, 0, 0, 6.28); c.fill();
      c.beginPath(); c.moveTo(x + 8 * s, sy); c.lineTo(x + 18 * s, sy); c.lineTo(x + 19 * s + fl, sy + 27 * a * s); c.lineTo(x + 9 * s + fl, sy + 27 * a * s); c.fill();
      c.fillStyle = '#f2c14e'; c.fillRect(x + 9 * s + fl * .7, sy + 15 * a * s, 10 * s, 3 * s); }
    if (k(5) > 0) { const a = back(deco * 3.4 - 2.5), y = hy - r2 + 5 * s - (1 - a) * 50 * s;
      c.save(); c.translate(x, y); c.rotate(-.08 + wa * .1);
      c.fillStyle = '#1b2233'; c.fillRect(-23 * s, -3 * s, 46 * s, 6 * s); c.fillRect(-15 * s, -31 * s, 30 * s, 29 * s);
      c.fillStyle = '#d9302c'; c.fillRect(-15 * s, -9 * s, 30 * s, 5 * s);
      c.fillStyle = '#2e8b57'; c.beginPath(); c.arc(9 * s, -7 * s, 3.4 * s, 0, 6.28); c.fill(); c.fillStyle = '#e33'; c.beginPath(); c.arc(12 * s, -9 * s, 2 * s, 0, 6.28); c.fill();
      c.restore(); }
  }
  function celebrate() {
    const x = SX(), y = ballCY(2);
    for (let i = 0; i < 90; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 4 + Math.random() * 7;
      parts.push({ conf: 1, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: Math.random() * 6, life: 0, col: ['#f2c14e', '#ff5a5f', '#4cc3ff', '#ffffff', '#5bd17a', '#b088ff'][i % 6] }); }
  }

  /* ---------- loop ---------- */
  let last = performance.now(), wind = 0;
  document.addEventListener('visibilitychange', () => { last = performance.now() });
  function frame(ts) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    const dt = Math.min(3, (ts - last) / 16.67); last = ts;
    c.clearRect(0, 0, W, H);
    wind = Math.sin(ts / 4300) * .55 + Math.sin(ts / 1700) * .2;
    const MG = MAXG();
    if (on) {
      for (const f of flakes) {
        f.ph += .02 * dt; f.y += f.vy * dt; f.x += (Math.sin(f.ph) * f.sw + wind * (.4 + f.z)) * .6 * dt; f.rot += f.vr * dt;
        const dx = f.x - mouse.x, dy = f.y - mouse.y, dd = dx * dx + dy * dy;
        if (dd < 8100) { const q = (1 - dd / 8100) * 2.4 * dt; f.x += dx / 38 * q; f.y += dy / 60 * q; }
        if (f.x < -12) f.x = W + 12; else if (f.x > W + 12) f.x = -12;
        const gi = Math.max(0, Math.min(ground.length - 1, Math.round(f.x / COL)));
        if (f.y > H - ground[gi] - f.r) {
          if (!reduce && ground[gi] < MG && f.z > .25) { const add = f.r * .55; ground[gi] += add; if (gi > 0) ground[gi - 1] += add * .5; if (gi < ground.length - 1) ground[gi + 1] += add * .5; }
          Object.assign(f, mk(false)); continue;
        }
        c.globalAlpha = f.a;
        if (f.crystal) { const s = f.r * 3.4; c.save(); c.translate(f.x, f.y); c.rotate(f.rot); c.drawImage(CR, -s / 2, -s / 2, s, s); c.restore(); }
        else { c.fillStyle = '#fff'; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 6.283); c.fill(); }
      }
      c.globalAlpha = 1;
    }
    if (holding && stage < 3) {
      for (let n = 0; n < 3; n++) {
        const gi = Math.floor(Math.random() * ground.length), fromG = ground[gi] > 3;
        if (fromG) ground[gi] -= .9;
        parts.push({ x: gi * COL, y: H - (fromG ? ground[gi] : 0), life: 0, dur: 26 + Math.random() * 18, arc: 60 + Math.random() * 120 });
      }
      grow += .0042 * dt * (stage === 0 ? .85 : 1.2);
      if (grow >= 1) { balls.push({ i: stage, t: ts }); stage++; grow = 0; if (stage === 3) { holding = false; mainB.classList.remove('hold'); decoT = ts; SS('qorbobo', '1'); } }
      labels();
    }
    if (stage === 3 && deco < 1) { deco = Math.min(1, (ts - decoT) / 3400); if (deco >= 1) { celebrate(); sayT = ts; } labels(); }
    if (on && !reduce) {
      for (let i = 1; i < ground.length - 1; i++) ground[i] = ground[i] * .92 + (ground[i - 1] + ground[i + 1]) * .04;
      for (let i = 0; i < ground.length; i++) ground[i] = Math.max(0, ground[i] - .0018 * dt);
      c.save(); c.beginPath(); c.moveTo(0, H);
      for (let i = 0; i < ground.length; i++) c.lineTo(i * COL, H - ground[i]);
      c.lineTo(W, H); c.closePath();
      const g = c.createLinearGradient(0, H - MG, 0, H); g.addColorStop(0, '#ffffff'); g.addColorStop(.6, '#eef4ff'); g.addColorStop(1, '#c9daf7');
      c.fillStyle = g; c.shadowColor = 'rgba(30,70,160,.35)'; c.shadowBlur = 14; c.shadowOffsetY = -2; c.fill(); c.restore();
      c.fillStyle = '#fff';
      for (let i = 3; i < ground.length; i += 7) { const tw = Math.sin(ts / 260 + i * 1.7); if (ground[i] > 7 && tw > .96) { const sx = i * COL, sy = H - ground[i] + 4, z = (tw - .96) * 100; c.globalAlpha = .9; c.fillRect(sx - z / 2, sy - .6, z, 1.2); c.fillRect(sx - .6, sy - z / 2, 1.2, z); } }
      c.globalAlpha = 1;
    }
    const tx_ = SX(), ty_ = stage < 3 ? ballCY(stage) : 0;
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i]; q.life += dt;
      if (q.conf) { q.vy += .16 * dt; q.vx *= .99; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += .2 * dt;
        c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.fillStyle = q.col; c.fillRect(-4, -2, 8, 4); c.restore(); if (q.y > H + 20 || q.life > 200) parts.splice(i, 1); continue; }
      const k = Math.min(1, q.life / q.dur), e = k * k * (3 - 2 * k);
      const x = q.x + (tx_ - q.x) * e, y = q.y + (ty_ - q.y) * e - Math.sin(k * Math.PI) * q.arc;
      c.fillStyle = '#fff'; c.globalAlpha = .95; c.beginPath(); c.arc(x, y, 2.4 * (1 - k * .4), 0, 6.28); c.fill(); c.globalAlpha = 1;
      if (k >= 1) parts.splice(i, 1);
    }
    snowman(ts);
    if (stage === 3 && deco >= 1) {
      const top = ballCY(2) - R(2) - 34 * K, x = SX(); hit.style.display = 'block';
      Object.assign(hit.style, { left: (x - R(0)) + 'px', top: top + 'px', width: R(0) * 2 + 'px', height: (baseY() - top) + 'px' });
      Object.assign(say.style, { left: (x + 20 * K) + 'px', top: (top - 30) + 'px' });
      say.classList.toggle('show', ts - sayT < 3800);
    } else { hit.style.display = 'none'; say.classList.remove('show'); }
  }
  size(); labels(); requestAnimationFrame(frame);
})();
