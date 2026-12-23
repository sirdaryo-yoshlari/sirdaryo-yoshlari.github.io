/* Qishki effekt: qor yog'adi, pastda to'planadi va foydalanuvchi qorbobo yasaydi. 1-dekabr – 20-yanvar oralig'ida avtomatik yoqiladi. */
(function () {
  const now = new Date(), m = now.getMonth(), d = now.getDate();
  const season = m === 11 || (m === 0 && d <= 20) || /[?&]qor=1/.test(location.search);
  if (!season) return;
  const LS = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const SS = (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let on = LS('qor') !== '0';
  const L = (document.documentElement.lang || 'uz').slice(0, 2);
  const T = {
    uz: { btn: 'Qorbobo yasash', hold: 'Bosib turing — qor yig‘iladi', b1: 'Pastki qism', b2: 'O‘rta qism', b3: 'Bosh', deco: 'Bezatilmoqda…', done: 'Yangi yilingiz bilan! 🎄', again: 'Qayta yasash', off: 'Qorni o‘chirish', onn: 'Qorni yoqish' },
    ru: { btn: 'Слепить снеговика', hold: 'Удерживайте — собираем снег', b1: 'Нижний ком', b2: 'Средний ком', b3: 'Голова', deco: 'Украшаем…', done: 'С Новым годом! 🎄', again: 'Слепить заново', off: 'Выключить снег', onn: 'Включить снег' },
    en: { btn: 'Build a snowman', hold: 'Press and hold to gather snow', b1: 'Base', b2: 'Body', b3: 'Head', deco: 'Decorating…', done: 'Happy New Year! 🎄', again: 'Build again', off: 'Turn snow off', onn: 'Turn snow on' }
  };
  const t = () => T[(LS('lang') || 'uz').slice(0, 2)] || T.uz;

  /* ---------- styles ---------- */
  const st = document.createElement('style');
  st.textContent = `
  #qorCv{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:900}
  #qorBox{position:fixed;left:clamp(10px,2vw,28px);bottom:clamp(10px,2vh,24px);z-index:950;font-family:inherit;display:flex;flex-direction:column;align-items:flex-start;gap:8px}
  #qorBtn{display:flex;align-items:center;gap:8px;border:0;cursor:pointer;padding:10px 16px 10px 12px;border-radius:999px;
    background:linear-gradient(135deg,#0b2a6b,#1e56d6);color:#fff;font-weight:700;font-size:14px;box-shadow:0 10px 26px rgba(10,30,90,.35),inset 0 1px 0 rgba(255,255,255,.25);transition:transform .2s}
  #qorBtn:hover{transform:translateY(-2px)}
  #qorBtn .em{font-size:22px;line-height:1;animation:qorBob 2.4s ease-in-out infinite}
  @keyframes qorBob{50%{transform:translateY(-3px) rotate(-6deg)}}
  #qorPanel{display:none;width:250px;border-radius:22px;overflow:hidden;background:linear-gradient(180deg,#0a1f52 0%,#163f9e 70%,#2a62d8 100%);
    box-shadow:0 22px 50px rgba(5,20,70,.45);border:1px solid rgba(255,255,255,.18);color:#fff;user-select:none;-webkit-user-select:none;touch-action:none}
  #qorPanel.open{display:block;animation:qorIn .35s cubic-bezier(.2,.9,.3,1.3)}
  @keyframes qorIn{from{opacity:0;transform:translateY(16px) scale(.92)}}
  #qorPanel canvas{display:block;width:250px;height:300px;cursor:pointer}
  #qorBar{padding:10px 14px 12px;display:flex;flex-direction:column;gap:8px;background:rgba(0,0,0,.18)}
  #qorMsg{font-size:13px;font-weight:700;text-align:center;min-height:18px}
  #qorProg{height:6px;border-radius:6px;background:rgba(255,255,255,.18);overflow:hidden}
  #qorProg i{display:block;height:100%;width:0;background:linear-gradient(90deg,#f2c14e,#ffe29a);border-radius:6px;transition:width .15s}
  #qorRow{display:flex;gap:6px}
  #qorRow button{flex:1;border:0;border-radius:10px;padding:7px 6px;font-size:12px;font-weight:700;cursor:pointer;background:rgba(255,255,255,.14);color:#fff}
  #qorRow button:hover{background:rgba(255,255,255,.24)}
  #qorX{position:absolute;right:10px;top:8px;border:0;background:rgba(255,255,255,.16);color:#fff;width:26px;height:26px;border-radius:50%;cursor:pointer;font-size:14px}
  @media(max-width:600px){#qorBtn .tx{display:none}#qorBtn{padding:10px}}
  @media print{#qorCv,#qorBox{display:none}}`;
  document.head.appendChild(st);

  /* ---------- falling snow + ground ---------- */
  const cv = document.createElement('canvas'); cv.id = 'qorCv'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const cx = cv.getContext('2d');
  let W = 0, H = 0, DPR = 1, flakes = [], ground = [], COL = 6, mouse = { x: -999, y: -999 };
  function size() {
    DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = Math.ceil(W / COL) + 1; const old = ground; ground = new Array(n).fill(0).map((_, i) => old[Math.floor(i * old.length / n)] || 0);
    const want = Math.round(Math.min(160, Math.max(45, W * H / 11000)) * (reduce ? .35 : 1));
    while (flakes.length < want) flakes.push(mk(true)); flakes.length = want;
  }
  function mk(any) {
    const r = Math.random() ** 2 * 3.2 + .9;
    return { x: Math.random() * W, y: any ? Math.random() * H : -10, r, vy: .35 + r * .32, ph: Math.random() * 6.28, sw: .4 + Math.random() * .9, a: .55 + Math.random() * .45 };
  }
  addEventListener('resize', size); size();
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY }, { passive: true });
  const MAXG = () => Math.min(46, H * .06);
  let wind = 0, last = performance.now(), visible = true;
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; last = performance.now() });
  function frame(ts) {
    requestAnimationFrame(frame);
    if (!on || !visible) return;
    const dt = Math.min(3, (ts - last) / 16.67); last = ts;
    wind = Math.sin(ts / 4200) * .5 + Math.sin(ts / 1700) * .2;
    cx.clearRect(0, 0, W, H);
    // flakes
    cx.fillStyle = '#fff';
    for (const f of flakes) {
      f.ph += .02 * dt; f.y += f.vy * dt; f.x += (Math.sin(f.ph) * f.sw + wind) * .6 * dt;
      const dx = f.x - mouse.x, dy = f.y - mouse.y, dd = dx * dx + dy * dy;
      if (dd < 6400) { const k = (1 - dd / 6400) * 2.2 * dt; f.x += dx / 40 * k; f.y += dy / 60 * k; }
      if (f.x < -10) f.x = W + 10; if (f.x > W + 10) f.x = -10;
      const gi = Math.max(0, Math.min(ground.length - 1, Math.round(f.x / COL)));
      if (f.y > H - ground[gi] - f.r) {
        if (!reduce && ground[gi] < MAXG()) { const add = f.r * .5; ground[gi] += add; if (gi > 0) ground[gi - 1] += add * .45; if (gi < ground.length - 1) ground[gi + 1] += add * .45; }
        Object.assign(f, mk(false));
      }
      cx.globalAlpha = f.a; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill();
    }
    cx.globalAlpha = 1;
    // ground: smooth + slow melt
    if (!reduce) {
      for (let i = 1; i < ground.length - 1; i++) ground[i] = ground[i] * .9 + (ground[i - 1] + ground[i + 1]) * .05;
      for (let i = 0; i < ground.length; i++) ground[i] = Math.max(0, ground[i] - .0025 * dt);
      cx.beginPath(); cx.moveTo(0, H);
      for (let i = 0; i < ground.length; i++) cx.lineTo(i * COL, H - ground[i]);
      cx.lineTo(W, H); cx.closePath();
      const g = cx.createLinearGradient(0, H - MAXG(), 0, H); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dce8ff');
      cx.fillStyle = g; cx.shadowColor = 'rgba(30,70,160,.35)'; cx.shadowBlur = 10; cx.fill(); cx.shadowBlur = 0;
      // sparkle
      cx.fillStyle = 'rgba(255,255,255,.95)';
      for (let i = 0; i < ground.length; i += 9) { if (ground[i] > 6 && Math.sin(ts / 300 + i) > .97) { cx.beginPath(); cx.arc(i * COL, H - ground[i] + 3, 1.6, 0, 6.28); cx.fill(); } }
    }
  }
  requestAnimationFrame(frame);

  /* ---------- snowman builder ---------- */
  const box = document.createElement('div'); box.id = 'qorBox';
  box.innerHTML = `<div id="qorPanel" role="dialog" aria-label="Qorbobo" style="position:relative"><button id="qorX" aria-label="Yopish">✕</button><canvas width="500" height="600"></canvas>
    <div id="qorBar"><div id="qorMsg"></div><div id="qorProg"><i></i></div><div id="qorRow"><button id="qorAgain"></button><button id="qorTog"></button></div></div></div>
    <button id="qorBtn" type="button"><span class="em">☃️</span><span class="tx"></span></button>`;
  document.body.appendChild(box);
  const $ = s => box.querySelector(s), panel = $('#qorPanel'), pc = $('canvas'), p = pc.getContext('2d');
  p.scale(2, 2);
  const PW = 250, PH = 300, GY = 262;
  const R = [46, 34, 25];                 // ball radii
  let stage = 0, grow = 0, holding = false, balls = [], deco = 0, parts = [], doneT = 0, rollX = 0;
  function labels() {
    const L = t(); $('#qorBtn .tx').textContent = L.btn; $('#qorAgain').textContent = L.again; $('#qorTog').textContent = on ? L.off : L.onn;
    $('#qorMsg').textContent = stage < 3 ? (holding ? [L.b1, L.b2, L.b3][stage] + ' · ' + Math.round(grow * 100) + '%' : L.hold) : (deco < 1 ? L.deco : L.done);
    $('#qorProg i').style.width = Math.round(((stage + (stage < 3 ? grow : 0)) / 3) * 100) + '%';
  }
  function reset() { stage = 0; grow = 0; balls = []; deco = 0; parts = []; doneT = 0; labels(); }
  $('#qorBtn').onclick = () => { panel.classList.toggle('open'); labels(); };
  $('#qorX').onclick = () => panel.classList.remove('open');
  $('#qorAgain').onclick = reset;
  $('#qorTog').onclick = () => { on = !on; SS('qor', on ? '1' : '0'); if (!on) cx.clearRect(0, 0, W, H); labels(); };
  const down = e => { e.preventDefault(); if (stage < 3) holding = true; };
  const up = () => { holding = false; labels(); };
  pc.addEventListener('pointerdown', down); addEventListener('pointerup', up); pc.addEventListener('pointerleave', up);
  pc.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') down(e) }); pc.addEventListener('keyup', up); pc.tabIndex = 0;

  function ballY(i) { let y = GY; for (let k = 0; k < i; k++) y -= R[k] * 2 * .86; return y - R[i]; }
  function drawBall(x, y, r) {
    const g = p.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.7, '#eef4ff'); g.addColorStop(1, '#b9cdf3');
    p.fillStyle = g; p.beginPath(); p.arc(x, y, r, 0, 6.283); p.fill();
  }
  const ease = x => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
  const back = x => { x = Math.min(1, Math.max(0, x)); const c = 1.70158; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
  let pl = performance.now(), sky = [];
  for (let i = 0; i < 40; i++) sky.push({ x: Math.random() * PW, y: Math.random() * PH, r: Math.random() * 1.6 + .5, v: Math.random() * .5 + .3 });
  function tick(ts) {
    requestAnimationFrame(tick);
    if (!panel.classList.contains('open')) return;
    const dt = Math.min(3, (ts - pl) / 16.67); pl = ts;
    // logic
    if (holding && stage < 3) {
      grow += .0065 * dt * (stage === 0 ? .9 : 1.15);
      for (let k = 0; k < 2; k++) parts.push({ x: Math.random() * PW, y: GY + 6 + Math.random() * 20, tx: PW / 2, ty: ballY(stage), life: 0 });
      if (grow >= 1) { balls.push({ i: stage, t: ts }); stage++; grow = 0; holding = stage < 3 && holding; if (stage === 3) doneT = ts; }
      labels();
    } else if (stage < 3 && grow > 0) labels();
    if (stage === 3) { deco = Math.min(1, (ts - doneT) / 3200); if (deco >= 1 && !panel.dataset.cele) { panel.dataset.cele = 1; for (let i = 0; i < 60; i++) parts.push({ x: PW / 2, y: 120, vx: (Math.random() - .5) * 6, vy: -Math.random() * 5 - 1, life: 0, conf: 1, c: ['#f2c14e', '#ff6b6b', '#5ad1ff', '#fff', '#7be07b'][i % 5] }); } labels(); }
    else panel.dataset.cele = '';
    // draw
    const bg = p.createLinearGradient(0, 0, 0, PH); bg.addColorStop(0, '#0a1f52'); bg.addColorStop(1, '#2a62d8');
    p.fillStyle = bg; p.fillRect(0, 0, PW, PH);
    p.fillStyle = 'rgba(255,255,255,.12)'; p.beginPath(); p.arc(200, 48, 22, 0, 6.28); p.fill(); p.fillStyle = 'rgba(255,248,220,.9)'; p.beginPath(); p.arc(200, 48, 14, 0, 6.28); p.fill();
    p.fillStyle = '#fff';
    for (const s of sky) { s.y += s.v * dt; s.x += Math.sin(ts / 900 + s.y / 30) * .3; if (s.y > GY) { s.y = -4; s.x = Math.random() * PW; } p.globalAlpha = .8; p.beginPath(); p.arc(s.x, s.y, s.r, 0, 6.28); p.fill(); }
    p.globalAlpha = 1;
    // trees
    for (const [x, h] of [[26, 70], [52, 48], [222, 60]]) {
      p.fillStyle = '#0f5a3c'; p.beginPath(); p.moveTo(x, GY - h); p.lineTo(x - h * .32, GY - 4); p.lineTo(x + h * .32, GY - 4); p.fill();
      p.fillStyle = '#fff'; p.beginPath(); p.moveTo(x, GY - h); p.lineTo(x - h * .12, GY - h * .62); p.lineTo(x + h * .12, GY - h * .62); p.fill();
    }
    // ground
    const gg = p.createLinearGradient(0, GY - 10, 0, PH); gg.addColorStop(0, '#fff'); gg.addColorStop(1, '#cfdcf7');
    p.fillStyle = gg; p.beginPath(); p.moveTo(0, PH); p.lineTo(0, GY);
    for (let x = 0; x <= PW; x += 10) p.lineTo(x, GY - 4 * Math.sin(x / 23) - 2); p.lineTo(PW, PH); p.fill();
    // shadow
    p.fillStyle = 'rgba(20,50,120,.18)'; p.beginPath(); p.ellipse(PW / 2, GY + 2, 52, 9, 0, 0, 6.28); p.fill();
    // placed balls (with drop animation)
    for (const b of balls) { const k = back((ts - b.t) / 500); drawBall(PW / 2, ballY(b.i) - (1 - k) * 30, R[b.i]); }
    // growing ball
    if (stage < 3 && grow > 0) { const wob = holding ? Math.sin(ts / 60) * 1.2 : 0; drawBall(PW / 2 + wob, ballY(stage) + R[stage] * (1 - grow) * .0, Math.max(3, R[stage] * grow)); }
    // decorations
    if (stage === 3) {
      const hx = PW / 2, hy = ballY(2), by = ballY(1), k = i => ease((deco * 3.2 - i * .45));
      // arms
      if (k(0) > 0) { p.strokeStyle = '#6b3f1f'; p.lineWidth = 3; p.lineCap = 'round'; const a = k(0);
        p.beginPath(); p.moveTo(hx - 28, by - 4); p.lineTo(hx - 28 - 34 * a, by - 22 * a); p.moveTo(hx - 28 - 24 * a, by - 15 * a); p.lineTo(hx - 28 - 30 * a, by - 30 * a); p.stroke();
        p.beginPath(); p.moveTo(hx + 28, by - 4); p.lineTo(hx + 28 + 34 * a, by - 26 * a + Math.sin(ts / 200) * 4 * a); p.stroke(); }
      // buttons
      for (let i = 0; i < 3; i++) if (k(1) > i / 3) { p.fillStyle = '#22252e'; p.beginPath(); p.arc(hx, by - 14 + i * 14, 3.2, 0, 6.28); p.fill(); }
      // eyes + smile
      if (k(2) > 0) { p.fillStyle = '#22252e'; const blink = Math.sin(ts / 1300) > .97 ? .3 : 1;
        p.beginPath(); p.ellipse(hx - 8, hy - 6, 3, 3 * blink, 0, 0, 6.28); p.ellipse(hx + 8, hy - 6, 3, 3 * blink, 0, 0, 6.28); p.fill();
        for (let i = -2; i <= 2; i++) { p.beginPath(); p.arc(hx + i * 5, hy + 9 + Math.abs(i) * -1.6 + 2, 1.6, 0, 6.28); p.fill(); } }
      // carrot nose
      if (k(3) > 0) { const a = k(3); p.fillStyle = '#f28c28'; p.beginPath(); p.moveTo(hx, hy - 2); p.lineTo(hx + 20 * a, hy + 1); p.lineTo(hx, hy + 4); p.fill(); }
      // scarf
      if (k(4) > 0) { const a = k(4); p.fillStyle = '#d9302c'; p.beginPath(); p.ellipse(hx, hy + R[2] - 2, 24 * a, 6, 0, 0, 6.28); p.fill();
        p.fillRect(hx + 8, hy + R[2] - 2, 9, 26 * a); p.fillStyle = '#f2c14e'; p.fillRect(hx + 8, hy + R[2] + 12 * a, 9, 3); }
      // hat
      if (k(5) > 0) { const a = back(deco * 3.2 - 5 * .45), y = hy - R[2] + 4 - (1 - a) * 40;
        p.fillStyle = '#1b2233'; p.fillRect(hx - 22, y - 3, 44, 6); p.fillRect(hx - 14, y - 30, 28, 28); p.fillStyle = '#d9302c'; p.fillRect(hx - 14, y - 9, 28, 5); }
    }
    // particles
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i]; q.life += dt;
      if (q.conf) { q.vy += .15 * dt; q.x += q.vx * dt; q.y += q.vy * dt; p.fillStyle = q.c; p.fillRect(q.x, q.y, 4, 4); if (q.life > 90) parts.splice(i, 1); continue; }
      const k = Math.min(1, q.life / 22); const x = q.x + (q.tx - q.x) * k * k, y = q.y + (q.ty - q.y) * k * k - Math.sin(k * 3.14) * 30;
      p.fillStyle = 'rgba(255,255,255,.95)'; p.beginPath(); p.arc(x, y, 2.2, 0, 6.28); p.fill();
      if (k >= 1) parts.splice(i, 1);
    }
    if (stage === 3 && deco >= 1) { p.font = '800 17px Montserrat,system-ui,sans-serif'; p.textAlign = 'center'; p.fillStyle = '#ffe29a'; p.fillText(t().done.replace(' 🎄', ''), PW / 2 - 14, 30 + Math.sin(ts / 400) * 2); }
  }
  requestAnimationFrame(tick);
  labels();
  // react to the site's language switch
  addEventListener('storage', labels); document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.ldd')) setTimeout(labels, 50) });
})();
