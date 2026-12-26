// Планета под стартовой страницей. Полоса сумрака на её краю идёт за настоящим временем суток, ночью видны огни городов
const Horizon = (() => {
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
  const geom = (w, h, cx = w / 2) => { const R = Math.max(w * 1.12, 980), top = h - clamp(h * .235, 118, 210); return { R, cx, cy: top + R, top, y: x => top + R - Math.sqrt(Math.max(0, R * R - (x - cx) ** 2)) }; };
  // где солнце: 0 слева у края, 1 справа у края, e — высота
  function sun(d) {
    const day = (d - new Date(d.getFullYear(), 0, 0)) / 864e5, tilt = -.4091 * Math.cos(TAU / 365 * (day + 10)), half = Math.acos(clamp(-Math.tan(tilt), -1, 1)) * 12 / Math.PI;
    const dst = d.getTimezoneOffset() < new Date(d.getFullYear(), 0, 1).getTimezoneOffset() ? 1 : 0, noon = 12.25 + dst, t = d.getHours() + d.getMinutes() / 60, up = noon - half, len = half * 2;
    if (t >= up && t <= up + len) { const u = (t - up) / len; return { x: .06 + .88 * u, e: Math.sin(Math.PI * u) }; }
    const v = ((t - up - len + 24) % 24) / (24 - len); return { x: .94 - .88 * v, e: -Math.sin(Math.PI * v) };
  }
  const seeded = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function layer(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // сияние атмосферы: кольцо света у края, ярче там, где солнце
  function glow(g, G, w, h, D, color, thick, power, sx, spread, inner = .25, how = 'screen') {
    if (power < .01) return;
    const c = layer(w * D, h * D), x = c.getContext('2d'); x.scale(D, D);
    const r = x.createRadialGradient(G.cx, G.cy, G.R - thick * inner, G.cx, G.cy, G.R + thick), at = (G.R - (G.R - thick * inner)) / (thick * (1 + inner));
    r.addColorStop(0, `rgb(${color}/0)`); r.addColorStop(at * .82, `rgb(${color}/.35)`); r.addColorStop(at, `rgb(${color}/1)`);
    for (let i = 1; i <= 8; i++) { const k = i / 8; r.addColorStop(at + (1 - at) * k, `rgb(${color}/${(Math.exp(-4.2 * k) * (1 - k)).toFixed(4)})`); }
    x.fillStyle = r; x.fillRect(0, 0, w, h);
    if (spread) { x.globalCompositeOperation = 'destination-in'; const m = x.createRadialGradient(sx, 0, 0, sx, 0, spread); m.addColorStop(0, '#000'); m.addColorStop(.35, 'rgb(0 0 0/.62)'); m.addColorStop(.7, 'rgb(0 0 0/.16)'); m.addColorStop(1, 'rgb(0 0 0/0)'); x.save(); x.translate(0, G.y(sx)); x.fillStyle = m; x.fillRect(0, -h * 2, w, h * 4); x.restore(); }
    g.globalAlpha = Math.min(1, power); g.globalCompositeOperation = how; g.drawImage(c, 0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; c.width = 0;
  }
  function cities(g, G, w, h, S, night) {
    const r = seeded(7), n = Math.round(w / 11), px = x => G.cx + x;
    for (let i = 0; i < n; i++) {
      // глубина от края: у горизонта всё сжато, ближе к нам крупнее
      const k = r() ** .8, ang = (r() - .5) * 1.12, dep = 9 + k * k * 185, R = G.R - dep, x = px(Math.sin(ang) * R), y = G.cy - Math.cos(ang) * R, big = r() ** 3, flat = clamp(dep / 130, .16, .74);
      const dark = night * clamp(Math.abs(x / w - S.x) * 2.1 - (S.e > 0 ? .35 : .12)) + (S.e < -.3 ? .45 : 0); if (dark < .03 || y > h + 30) { for (let j = 0; j < 40; j++) r(); continue; }
      const size = (7 + big * 34) * (.45 + k * .9), dots = Math.round(12 + big * 95);
      if (big > .12) { const q = g.createRadialGradient(0, 0, 0, 0, 0, size); q.addColorStop(0, `rgb(255 178 92/${.2 * dark * (.4 + big)})`); q.addColorStop(1, 'rgb(255 160 80/0)'); g.save(); g.translate(x, y); g.scale(1, flat); g.fillStyle = q; g.fillRect(-size, -size, size * 2, size * 2); g.restore(); }
      for (let j = 0; j < dots; j++) { const a = r() * TAU, m = r() ** 1.9 * size, z = .35 + r() * .75; g.fillStyle = `rgb(255 ${190 + r() * 50 | 0} ${110 + r() * 90 | 0}/${((.25 + r() * .75) * dark * (1 - m / size * .7)).toFixed(3)})`; g.fillRect(x + Math.cos(a) * m, y + Math.sin(a) * m * flat, z, z); }
      // дороги между городами
      if (big > .2) for (let q = 0; q < 3; q++) { const a = r() * TAU, len = size * (1.6 + r() * 3.4), bend = (r() - .5) * .9; for (let m = size * .5; m < len; m += 2.1 + r() * 2.8) { const t = a + bend * m / len; g.fillStyle = `rgb(255 200 130/${(.42 * dark * (1 - m / len) * (.3 + r() * .7)).toFixed(3)})`; g.fillRect(x + Math.cos(t) * m, y + Math.sin(t) * m * flat, .65, .65); } }
    }
  }
  // ---------- Виды планет ----------
  const PAL = {
    blue: { air: '92 156 255', deep: '40 84 196', a: '7 11 24', main: '#4C8DF0', light: '#BFD8FF', accent: '#6DB3F2' }, violet: { air: '168 126 255', deep: '98 60 200', a: '14 8 32', main: '#8B5CF0', light: '#E0CCFF', accent: '#B08AF6' },
    amber: { air: '255 184 104', deep: '176 98 28', a: '24 14 6', main: '#E09A3E', light: '#FFE6BF', accent: '#F2B544' }, green: { air: '96 226 164', deep: '24 128 92', a: '5 18 14', main: '#3FB785', light: '#C8F7DE', accent: '#5CC8A5' },
    red: { air: '255 120 100', deep: '176 40 42', a: '24 7 8', main: '#DC5446', light: '#FFD0C6', accent: '#F0796B' }, pink: { air: '255 140 200', deep: '178 48 118', a: '24 7 18', main: '#DE62A2', light: '#FFD3EA', accent: '#E88BB4' },
    teal: { air: '84 220 232', deep: '18 120 140', a: '4 16 20', main: '#33A9BC', light: '#C6F4FA', accent: '#5CCBDA' }, silver: { air: '196 212 236', deep: '92 110 142', a: '14 17 23', main: '#93A3BC', light: '#F0F4FB', accent: '#A9B8CE' }
  };
  const spot = (r, G, spread = 1.12) => { const k = r() ** .8, ang = (r() - .5) * spread, dep = 9 + k * k * 185, R = G.R - dep; return { x: G.cx + Math.sin(ang) * R, y: G.cy - Math.cos(ang) * R, k, flat: clamp(dep / 130, .16, .74) }; };
  // полосы облаков газового гиганта и большое пятно бури
  function gas(g, G, w, h, S, C, lit) {
    const r = seeded(21); g.lineCap = 'butt';
    for (let d = 2, i = 0; d < 260; i++) { const t = 2 + d * .075 + r() * 5; g.beginPath(); g.arc(G.cx, G.cy, G.R - d - t / 2, -Math.PI * .85, -Math.PI * .15); g.strokeStyle = `rgb(${i % 3 === 1 ? C.air : i % 3 ? '255 236 214' : C.deep}/${((i % 3 ? .06 : .22) * (.45 + r() * .75) * lit).toFixed(3)})`; g.lineWidth = t; g.stroke(); g.lineWidth = t * 1.7; g.globalAlpha = .4; g.stroke(); g.globalAlpha = 1; d += t * (.62 + r() * .4); }
    const a = .2, d = 74, x = G.cx + Math.sin(a) * (G.R - d), y = G.cy - Math.cos(a) * (G.R - d); g.save(); g.translate(x, y); g.rotate(a); g.scale(1, .34);
    for (let i = 7; i > 0; i--) { g.beginPath(); g.ellipse(0, 0, i * 9, i * 9, 0, 0, TAU); g.fillStyle = `rgb(${i % 2 ? C.air : '255 226 200'}/${(.05 + .035 * (7 - i)) * lit})`; g.fill(); } g.restore();
  }
  function rings(g, G, C, lit) {
    for (let i = 0; i < 46; i++) { const k = i / 45, gap = k > .56 && k < .64 ? .15 : 1, a = (.09 + .36 * Math.sin(Math.PI * k) * (.5 + .5 * Math.sin(i * 2.7))) * gap * lit; g.beginPath(); g.ellipse(G.cx, G.cy, G.R * (1.16 + k * .16), G.R * (1.028 + k * .058), -.085, Math.PI, TAU); g.strokeStyle = `rgb(${i % 5 ? C.air : '255 244 230'}/${a.toFixed(3)})`; g.lineWidth = 1.5; g.stroke(); }
  }
  function crack(g, r, x, y, len, flat, wide, color, a) { let ang = r() * TAU; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < len; q += 7) { ang += (r() - .5) * 1.1; x += Math.cos(ang) * 7; y += Math.sin(ang) * 7 * flat; g.lineTo(x, y); } g.strokeStyle = `rgb(${color}/${a.toFixed(3)})`; g.lineWidth = wide; g.lineJoin = 'round'; g.stroke(); }
  function ice(g, G, w, h, S, C, lit) {
    const b = g.createLinearGradient(0, G.top, 0, h); b.addColorStop(0, `rgb(206 230 255/${.34 * lit})`); b.addColorStop(1, `rgb(120 160 210/${.09 * lit})`); g.fillStyle = b; g.fillRect(0, 0, w, h); const r = seeded(33);
    for (let i = 0; i < 46; i++) { const p = spot(r, G), z = 20 + r() * 90; g.save(); g.translate(p.x, p.y); g.scale(1, p.flat * .6); const q = g.createRadialGradient(0, 0, 0, 0, 0, z); q.addColorStop(0, `rgb(238 247 255/${.13 * lit * r()})`); q.addColorStop(1, 'rgb(238 247 255/0)'); g.fillStyle = q; g.fillRect(-z, -z, z * 2, z * 2); g.restore(); }
    for (let i = 0; i < 95; i++) { const p = spot(r, G), l = (30 + r() * 170) * (.4 + p.k), a = (.12 + r() * .3) * lit; crack(g, r, p.x, p.y, l, p.flat, .7 + p.k * 1.2, '214 240 255', a * .7); }
    for (let i = 0; i < 260; i++) { const p = spot(r, G), z = .5 + r() * 1.1; g.fillStyle = `rgb(255 255 255/${(r() * .8 * lit).toFixed(3)})`; g.fillRect(p.x, p.y, z, z); }
  }
  function lava(g, G, w, h) {
    const r = seeded(48); g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 40; i++) { const p = spot(r, G), z = (14 + r() * 60) * (.5 + p.k); g.save(); g.translate(p.x, p.y); g.scale(1, p.flat); const q = g.createRadialGradient(0, 0, 0, 0, 0, z); q.addColorStop(0, `rgb(255 ${90 + r() * 60 | 0} 24/${(.1 + r() * .3).toFixed(3)})`); q.addColorStop(1, 'rgb(255 70 10/0)'); g.fillStyle = q; g.fillRect(-z, -z, z * 2, z * 2); g.restore(); }
    for (let i = 0; i < 80; i++) { const p = spot(r, G), l = (30 + r() * 190) * (.35 + p.k), s = [r, 0], a = .25 + r() * .6, st = r() * 1e9 | 0; crack(g, seeded(st), p.x, p.y, l, p.flat, 3.6 * (.4 + p.k), '255 70 10', a * .3); crack(g, seeded(st), p.x, p.y, l, p.flat, .7 + p.k * 1.1, '255 196 104', a); void s; }
    g.globalCompositeOperation = 'source-over';
  }
  function moon(g, G, w, h, S, C, lit) {
    const b = g.createLinearGradient(0, G.top, 0, h); b.addColorStop(0, `rgb(186 192 204/${.3 * lit})`); b.addColorStop(1, `rgb(90 96 110/${.1 * lit})`); g.fillStyle = b; g.fillRect(0, 0, w, h); const r = seeded(57), side = S.x > .5 ? 1 : -1;
    for (let i = 0; i < 26; i++) { const p = spot(r, G), z = 40 + r() * 130; g.save(); g.translate(p.x, p.y); g.scale(1, p.flat * .7); const q = g.createRadialGradient(0, 0, 0, 0, 0, z); q.addColorStop(0, `rgb(20 22 30/${.26 * r()})`); q.addColorStop(1, 'rgb(20 22 30/0)'); g.fillStyle = q; g.fillRect(-z, -z, z * 2, z * 2); g.restore(); }
    const list = []; for (let i = 0; i < 260; i++) { const p = { ...spot(r, G), z: 1.5 + r() ** 4.6 * 40 }; p.z *= .45 + p.k * .8; if (p.z < 4 || !list.some(o => o.z >= 4 && Math.hypot(o.x - p.x, (o.y - p.y) / p.flat) < (o.z + p.z) * 1.12)) list.push(p); }
    for (const p of list.sort((a, b) => a.y - b.y)) {
      const z = p.z; g.save(); g.translate(p.x, p.y); g.scale(1, p.flat);
      if (z > 4) { const halo = g.createRadialGradient(0, 0, z * .9, 0, 0, z * 1.55); halo.addColorStop(0, `rgb(214 220 234/${.1 * lit})`); halo.addColorStop(1, 'rgb(214 220 234/0)'); g.fillStyle = halo; g.beginPath(); g.arc(0, 0, z * 1.55, 0, TAU); g.fill(); }
      g.beginPath(); g.arc(0, 0, z, 0, TAU); g.fillStyle = `rgb(5 6 10/${.34 + .16 * lit})`; g.fill();
      if (z > 3) { g.clip(); const wall = g.createRadialGradient(z * .5 * side, -z * .3, z * .75, z * .5 * side, -z * .3, z * 1.62); wall.addColorStop(0, 'rgb(226 231 244/0)'); wall.addColorStop(1, `rgb(226 231 244/${.34 * lit})`); g.fillStyle = wall; g.fillRect(-z, -z, z * 2, z * 2); }
      g.restore();
    }
  }
  // Маленький шарик для кнопок и настроек
  function ball(cv, size, th) {
    const D = Math.min(devicePixelRatio || 1, 2), C = PAL[th.color] || PAL.blue, g = cv.getContext('2d'), R = size * (th.kind === 'gas' ? .34 : .43), c = size / 2, r = seeded(5); cv.width = cv.height = size * D; cv.style.width = cv.style.height = size + 'px'; g.scale(D, D);
    const ring = back => { g.save(); g.translate(c, c); g.rotate(-.42); g.beginPath(); g.ellipse(0, 0, R * 1.42, R * .4, 0, back ? Math.PI : 0, back ? TAU : Math.PI); g.strokeStyle = `rgb(${C.air}/.9)`; g.lineWidth = Math.max(1.2, size * .055); g.stroke(); g.restore(); }; if (th.kind === 'gas') ring(true);
    g.save(); g.beginPath(); g.arc(c, c, R, 0, TAU); g.clip(); g.fillStyle = th.kind === 'lava' ? '#2A1210' : th.kind === 'moon' ? `color-mix(in srgb, #A7AFBE 72%, ${C.main})` : th.kind === 'ice' ? `color-mix(in srgb, #DCEBFA 62%, ${C.main})` : C.main; g.fillRect(0, 0, size, size);
    if (th.kind === 'gas') for (let i = 0; i < 6; i++) { g.save(); g.translate(c, c); g.rotate(-.42); g.fillStyle = i % 2 ? `rgb(${C.deep}/.55)` : 'rgb(255 240 220/.28)'; g.fillRect(-R * 1.2, -R + i * R * .36, R * 2.4, R * .2); g.restore(); }
    if (th.kind === 'moon') for (const [x, y, z] of [[-.3, -.2, .24], [.35, .1, .17], [-.05, .45, .2], [.15, -.5, .13], [-.55, .35, .11]]) { g.fillStyle = 'rgb(40 44 56/.42)'; g.beginPath(); g.arc(c + x * R, c + y * R, z * R, 0, TAU); g.fill(); }
    if (th.kind === 'lava') for (let i = 0; i < 7; i++) crack(g, r, c + (r() - .5) * R * 1.6, c + (r() - .5) * R * 1.6, R * 1.5, 1, Math.max(.9, size * .045), '255 140 50', .95);
    if (th.kind === 'ice') for (let i = 0; i < 6; i++) crack(g, r, c + (r() - .5) * R * 1.6, c + (r() - .5) * R * 1.6, R * 1.6, 1, Math.max(.6, size * .025), C.deep, .6);
    if (th.kind === 'earth') { for (const [x, y, a, b] of [[-.35, -.3, .42, .26], [.4, .12, .3, .4], [-.2, .55, .36, .18]]) { g.fillStyle = 'rgb(255 255 255/.26)'; g.beginPath(); g.ellipse(c + x * R, c + y * R, a * R, b * R, .5, 0, TAU); g.fill(); } }
    const l = g.createRadialGradient(c - R * .45, c - R * .5, 0, c, c, R * 1.25); l.addColorStop(0, 'rgb(255 255 255/.42)'); l.addColorStop(.4, 'rgb(255 255 255/0)'); l.addColorStop(.62, 'rgb(4 6 16/.12)'); l.addColorStop(1, 'rgb(4 6 16/.82)'); g.fillStyle = l; g.fillRect(0, 0, size, size); g.restore(); if (th.kind === 'gas') ring(false);
    return cv;
  }
  function draw(cv, w, h, tor, cx, th = { color: 'blue', kind: 'earth' }) {
    const D = Math.min(devicePixelRatio || 1, 2), G = geom(w, h, cx), S = sun(Horizon.now ? new Date(Horizon.now) : new Date()), sx = S.x * w; cv.width = w * D; cv.height = h * D;
    const g = cv.getContext('2d'); g.scale(D, D);
    const dusk = Math.exp(-(((S.e - .03) / .3) ** 2)), day = clamp((S.e + .02) / .5), night = clamp(-S.e * 2.6 + .12), pal = PAL[th.color] || PAL.blue, kind = th.kind || 'earth', C = tor ? { air: '150 108 255', deep: '92 58 190', warm: '236 120 214', hot: '255 214 250', a: '13 8 32' } : { ...pal, warm: '255 104 32', hot: '255 206 140' }, lit = .42 + .5 * day + .2 * dusk;
    if (kind === 'gas') rings(g, G, C, .55 + .45 * day);
    // сначала сама планета, она закрывает звёзды за собой
    g.save(); g.beginPath(); g.arc(G.cx, G.cy, G.R, 0, TAU); g.clip();
    const b = g.createLinearGradient(0, G.top, 0, h); b.addColorStop(0, `rgb(${C.a})`); b.addColorStop(.5, `color-mix(in srgb, rgb(${C.a}) 55%, #020308)`); b.addColorStop(1, '#020308'); g.fillStyle = b; g.fillRect(0, 0, w, h);
    // дневная сторона чуть видна
    const l = g.createRadialGradient(sx, G.y(sx), 0, sx, G.y(sx), w * .6); l.addColorStop(0, `rgb(${C.air}/${.05 + .2 * day + .08 * dusk})`); l.addColorStop(1, `rgb(${C.deep}/0)`); g.fillStyle = l; g.fillRect(0, 0, w, h);
    ({ gas: () => gas(g, G, w, h, S, C, lit + .25), ice: () => ice(g, G, w, h, S, C, lit), lava: () => lava(g, G, w, h), moon: () => moon(g, G, w, h, S, C, lit + .1), earth: () => cities(g, G, w, h, S, night) }[kind] || (() => {}))(); g.restore();
    const air = kind === 'moon' ? .35 : 1; // у луны почти нет воздуха
    // потом воздух: широкое слабое свечение, ровная кромка, тёплый сумрак у солнца
    glow(g, G, w, h, D, C.deep, 190, air * .3 + .34 * day + .1 * dusk, sx, w * 1.15);
    glow(g, G, w, h, D, C.air, 46, air * .42 + .5 * day + .05 * dusk, sx, w * 1.25, .5);
    glow(g, G, w, h, D, C.air, 9, .55, 0, 0, .8);
    glow(g, G, w, h, D, C.warm, 120, .8 * dusk, sx, w * .55, .25, 'source-over');
    glow(g, G, w, h, D, C.warm, 34, dusk, sx, w * .46, .6, 'source-over');
    glow(g, G, w, h, D, C.hot, 11, dusk, sx, w * .4, .9, 'source-over');
    glow(g, G, w, h, D, tor ? C.hot : '214 232 255', 9, .8 * day * (1 - dusk), sx, w * .4, .9);
    // мелкое зерно, чтобы тёмные переходы не шли полосами
    const y0 = Math.max(0, Math.floor((G.top - 200) * D)), im = g.getImageData(0, y0, cv.width, cv.height - y0), p = im.data, r = seeded(3);
    for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { const n = (r() - .5) * 3.2; p[i] += n; p[i + 1] += n; p[i + 2] += n; } g.putImageData(im, 0, y0);
  }
  return { geom, draw, sun, ball, PAL };
})();
