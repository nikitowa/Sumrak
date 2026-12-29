// Планеты: 5 видов на 8 цветов. Нарисованы заранее той же рисовалкой, что и планеты в настройках браузера
const Planets = (() => {
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  // где солнце: 0 слева у края, 1 справа у края, e — высота
  function sun(d) {
    const day = (d - new Date(d.getFullYear(), 0, 0)) / 864e5, tilt = -.4091 * Math.cos(TAU / 365 * (day + 10)), half = Math.acos(clamp(-Math.tan(tilt), -1, 1)) * 12 / Math.PI;
    const dst = d.getTimezoneOffset() < new Date(d.getFullYear(), 0, 1).getTimezoneOffset() ? 1 : 0, noon = 12.25 + dst, t = d.getHours() + d.getMinutes() / 60, up = noon - half, len = half * 2;
    if (t >= up && t <= up + len) { const u = (t - up) / len; return { x: .06 + .88 * u, e: Math.sin(Math.PI * u) }; }
    const v = ((t - up - len + 24) % 24) / (24 - len); return { x: .94 - .88 * v, e: -Math.sin(Math.PI * v) };
  }
  const COLORS = { blue: '#6DB3F2', violet: '#B08AF6', amber: '#F2B544', green: '#5CC8A5', red: '#F0796B', pink: '#E88BB4', teal: '#5CCBDA', silver: '#A9B8CE' };
  const img = (src, cls) => { const i = new Image(); i.src = src; i.alt = ''; i.className = cls; i.draggable = false; return i; };
  // у синей Земли есть день и ночь: берём ту, что сейчас за окном
  const file = t => { const e = t.kind === 'earth' && t.color === 'blue' ? sun(new Date()).e : 0; return `img/planets/${t.kind}-${t.color}${e > .22 ? '-day' : e < -.3 ? '-night' : ''}.webp?v=3`; };
  return { sun, COLORS, file, big: t => img(file(t), 'planet ' + t.kind), ball: (t, size) => { const i = img(`img/planets/${t.kind}-${t.color}-s.webp?v=3`, 'orb'); i.width = i.height = size; return i; } };
})();
