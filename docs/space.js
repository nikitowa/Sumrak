// Космос на стартовой странице: чёрное небо, живые звёзды, иногда одна срывается вниз, а на её месте вырастают другие
const Space = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a), TINT = ['#FFFFFF', '#DCE6FF', '#BFD2FF', '#FFF1DC', '#FFDDBE'];
  let live = true, stopAt = 0, shift = 0; const clock = () => ((live ? performance.now() : stopAt) - shift) / 1000; // на сайтах небо замирает, время звёзд тоже
  let stars = [], falls = [], next = 0, cv = null, g, W = 0, H = 0, D = 1, timer = 0, raf = 0, sprites;
  const later = ms => { clearTimeout(timer); cancelAnimationFrame(raf); if (ms) timer = setTimeout(() => { raf = requestAnimationFrame(frame); }, ms); else raf = requestAnimationFrame(frame); };
  // перелёт: скорость звёзд нарастает и гаснет, сами они тянутся за камерой
  let warp = null; const speed = () => { if (!warp) return 0; const k = (performance.now() - warp.t) / warp.d; if (k >= 1) { warp = null; return 0; } return Math.sin(Math.PI * Math.min(1, k)) ** 2 * warp.dir; };
  const glow = c => { const s = document.createElement('canvas'); s.width = s.height = 64; const x = s.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, c); r.addColorStop(.08, c); r.addColorStop(.2, c + '55'); r.addColorStop(.5, c + '12'); r.addColorStop(1, c + '00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return s; };
  // почти половина звёзд собирается вдоль Млечного Пути, остальные где попало
  function star(now, old) {
    let x = Math.random(), y = Math.random();
    if (Math.random() < .46) { const k = Math.random(), n = (Math.random() + Math.random() + Math.random() - 1.5) * .3; x = k * 1.1 - .05 + n * .35; y = .98 - k * .92 + n; }
    const big = Math.random();
    return { x, y, r: big > .98 ? rnd(1.7, 2.5) : big > .86 ? rnd(1, 1.5) : rnd(.4, .9), c: Math.floor(Math.random() ** 1.6 * TINT.length), a: rnd(.5, 1), sp: rnd(.4, 1.7), ph: rnd(0, 6.28), born: now - (old ? rnd(0, 60) : -rnd(0, 7)), life: rnd(45, 150) };
  }
  const shine = (s, t) => { const k = t - s.born; return k < 0 ? 0 : Math.min(1, k / 5, Math.max(0, (s.life - k) / 5)) * s.a * (.8 + .2 * Math.sin(t * s.sp + s.ph)); };
  function size() { D = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D; }
  function frame() {
    if (!cv?.isConnected) { if (cv) cv.width = cv.height = 0; cv = null; return; }
    if (document.hidden) return; // свёрнуто: ничего не считаем, продолжит visibilitychange
    const t = clock();
    if (cv.clientWidth !== W || cv.clientHeight !== H) size();
    const want = Math.min(760, Math.round(W * H / 2300));
    while (stars.length < want) stars.push(star(t, stars.fresh !== false)); stars.length = want; stars.fresh = false;
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    const v = speed(), dt = Math.min(.05, warp ? (performance.now() - (warp.last || performance.now())) / 1000 : 0); if (warp) warp.last = performance.now();
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i], a = shine(s, t); if (v) { s.x -= v * dt * (.35 + s.r * .75); if (s.x < -.1) s.x += 1.2; else if (s.x > 1.1) s.x -= 1.2; }
      if (t - s.born > s.life) { stars[i] = star(t); continue; }
      if (a < .02) continue;
      g.globalAlpha = a;
      if (Math.abs(v) > .04) { const len = v * (30 + s.r * 95), x = s.x * W, y = s.y * H; g.strokeStyle = TINT[s.c]; g.lineWidth = s.r * 1.3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y); g.stroke(); if (s.r <= .9) continue; }
      if (s.r > .9) { const z = s.r * 13; g.drawImage(sprites[s.c], s.x * W - z / 2, s.y * H - z / 2, z, z); }
      else { g.fillStyle = TINT[s.c]; g.fillRect(s.x * W - s.r, s.y * H - s.r, s.r * 2, s.r * 2); }
    }
    if (!calm && t > next) {
      if (next) fall(t);
      next = t + rnd(5, 15);
    }
    falls = falls.filter(f => t - f.t < f.d);
    for (const f of falls) {
      const k = (t - f.t) / f.d, e = k * k * (1.6 - .6 * k), x = f.x + f.dx * e, y = f.y + f.dy * e, tail = Math.min(e, .46) * (1 - k * .35), al = Math.min(1, k * 7) * (1 - k) ** .7;
      const l = g.createLinearGradient(x, y, x - f.dx * tail, y - f.dy * tail); l.addColorStop(0, `rgba(255,255,255,${al})`); l.addColorStop(.25, `rgba(190,212,255,${al * .6})`); l.addColorStop(1, 'rgba(140,170,255,0)');
      g.globalAlpha = 1; g.strokeStyle = l; g.lineWidth = f.w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - f.dx * tail, y - f.dy * tail); g.stroke();
      g.globalAlpha = al; const z = f.w * 13; g.drawImage(sprites[0], x - z / 2, y - z / 2, z, z);
    }
    g.globalAlpha = 1;
    // пока ничего не летит, хватает 12 кадров в секунду, так небо почти не нагружает компьютер
    if (live || warp) later(falls.length || warp ? 0 : calm ? 4000 : 80);
  }
  // срывается настоящая звезда с неба, а новая рождается позже и в другом месте
  function fall(t) {
    const able = stars.map((s, i) => [s, i]).filter(([s]) => s.r > .6 && s.y < .55 && shine(s, t) > .4);
    if (!able.length) return;
    const [s, i] = able[Math.floor(Math.random() * able.length)], dir = s.x > .5 ? -1 : 1, len = rnd(.32, .6) * Math.max(W, H), an = rnd(.35, .85);
    falls.push({ x: s.x * W, y: s.y * H, dx: Math.cos(an) * len * dir, dy: Math.sin(an) * len, t, d: rnd(.9, 1.7), w: rnd(1.6, 2.7) });
    stars[i] = star(t + rnd(4, 12));
    if (Math.random() < .12) setTimeout(() => cv && fall(clock()), rnd(250, 900));
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('visibilitychange', () => { if (!document.hidden && cv?.isConnected) later(0); });
  return {
    live(on) { if (on === live) return; if (on) { shift += performance.now() - stopAt; live = true; if (cv) later(0); } else { stopAt = performance.now(); live = false; } },
    warp(dir, d) { warp = { t: performance.now(), d, dir }; if (cv) later(0); },
    once: () => { if (cv && !live) later(0); },
    canvas() {
      sprites ||= TINT.map(glow);
      if (cv) cv.width = cv.height = 0;
      cv = document.createElement('canvas'); cv.className = 'stars'; g = cv.getContext('2d'); W = 0;
      later(0);
      return cv;
    },
    fall: () => cv && fall(clock()), info: () => ({ on: !!cv?.isConnected, live, stars: stars.length, falls: falls.length })
  };
})();
