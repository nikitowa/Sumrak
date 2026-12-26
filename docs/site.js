// Сайт Sumrak. Космос рисуют те же файлы, что и в браузере: space.js и horizon.js
const REPO = 'nikitowa/Sumrak', GIVE = ''; // GIVE: ссылка на страницу поддержки. Пустая: кнопки нет
const $ = id => document.getElementById(id), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };

// ---------- Язык ----------
const all = [...document.querySelectorAll('[data-t]')]; for (const e of all) WORDS.en[e.dataset.t] ??= e.innerHTML; WORDS.en.shotAlt = $('shot').alt;
let lang = 'en'; const w = (k, v = {}) => (WORDS[lang][k] ?? WORDS.en[k] ?? '').replace(/\{(\w)\}/g, (_, x) => v[x] ?? '');
function speak(l, keep) {
  lang = WORDS[l] ? l : 'en'; root.lang = { en: 'en', ru: 'ru', zh: 'zh-CN' }[lang]; document.title = w('title');
  for (const e of all) e.innerHTML = w(e.dataset.t);
  $('shot').src = `img/window-${lang}.webp`; $('shot').alt = w('shotAlt');
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  if (keep) try { localStorage.lang = lang; } catch {}
  hour(); version(); names();
}
const first = () => { const q = new URLSearchParams(location.search).get('lang'); if (WORDS[q]) return q; try { if (WORDS[localStorage.lang]) return localStorage.lang; } catch {} for (const x of navigator.languages || []) { const l = x.toLowerCase().slice(0, 2); if (WORDS[l]) return l; } return 'en'; };
$('langs').onclick = e => e.target.dataset.lang && speak(e.target.dataset.lang, true);

// ---------- Час у того, кто смотрит ----------
function hour() { const d = new Date(), e = Horizon.sun(d).e, t = d.toLocaleTimeString({ en: 'en-GB', ru: 'ru', zh: 'zh-CN' }[lang], { hour: '2-digit', minute: '2-digit' }); $('hour').textContent = w(e > .22 ? 'hourDay' : e > -.3 ? 'hourDusk' : 'hourNight', { t }); }

// ---------- Планеты ----------
const sky = $('sky'), sections = [...document.querySelectorAll('main section')], stops = sections.filter(s => !('same' in s.dataset));
const theme = s => ({ color: s.dataset.color, kind: s.dataset.kind }), key = t => t.color + t.kind;
let here = sections[0], shown = '', flying = false;
sky.append(Space.canvas());
function draw(t) { const c = el('canvas', { className: 'planet' }); sky.append(c); Horizon.draw(c, innerWidth, innerHeight, false, undefined, t); return c; }
let planet = draw(theme(here)); shown = key(theme(here));
const tint = t => root.style.setProperty('--accent', Horizon.PAL[t.color].accent);
// Перелёт как в браузере: старая уходит за край, звёзды тянутся, навстречу поднимается новая
async function fly(dir) {
  if (flying) return; const t = theme(here), k = key(t); if (k === shown) return tint(t);
  shown = k; tint(t);
  if (calm) { planet.remove(); planet = draw(t); return; }
  flying = true; const old = planet, D = 900, go = (e, a, o) => e.animate(a, { fill: 'both', ...o }).finished.catch(() => {});
  Space.warp(dir, D * 1.05);
  const out = go(old, [{ transform: 'none' }, { transform: `translate(${-dir * 26}%,44%) rotate(${-dir * 9}deg)` }], { duration: D * .5, easing: 'cubic-bezier(.55,.02,.85,.45)' });
  await new Promise(r => setTimeout(r, D * .36)); planet = draw(t);
  const into = go(planet, [{ transform: `translate(${dir * 26}%,46%) rotate(${dir * 9}deg)` }, { transform: 'none' }], { duration: D * .6, easing: 'cubic-bezier(.12,.62,.2,1)' });
  await out; old.width = old.height = 0; old.remove(); await into; planet.getAnimations().forEach(a => a.cancel());
  flying = false; if (key(theme(here)) !== shown) fly(dir);
}
const orbs = new Map(stops.map(s => { const a = el('a', { href: '#' + s.id }); $('orbs').append(a); return [s, a]; }));
const paintOrbs = () => { for (const [s, a] of orbs) a.replaceChildren(Horizon.ball(document.createElement('canvas'), 30, theme(s))); };
function arrive(s) {
  if (s === here) return; const dir = sections.indexOf(s) > sections.indexOf(here) ? 1 : -1; here = s; mark(); fly(dir); if (s.id === 'memory') doze();
}
function mark() { const stop = 'same' in here.dataset ? sections[0] : here; for (const [s, a] of orbs) { a.classList.toggle('on', s === stop); s === stop ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); } for (const a of document.querySelectorAll('.tab')) a.classList.toggle('on', a.getAttribute('href') === '#' + stop.id); }
const seen = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) arrive(e.target); }, { rootMargin: '-50% 0px -49.900% 0px' }); sections.forEach(s => seen.observe(s));
let later = 0, size = [innerWidth, innerHeight]; addEventListener('resize', () => { clearTimeout(later); later = setTimeout(() => { // телефон прячет адресную строку: ради этого не перерисовываем
  if (innerWidth === size[0] && Math.abs(innerHeight - size[1]) < 140) return; size = [innerWidth, innerHeight]; if (!flying) Horizon.draw(planet, innerWidth, innerHeight, false, undefined, theme(here)); }, 200); });

// ---------- Раскрась планету ----------
const mine = $('planets'), KINDS = { earth: 'cities', gas: 'rings', ice: 'ice', lava: 'lava', moon: 'moon' };
function repaint() { shown = key(theme(mine)); if (!flying) Horizon.draw(planet, innerWidth, innerHeight, false, undefined, theme(mine)); else shown = ''; tint(theme(mine)); paintOrbs(); picks(); }
const swatches = Object.keys(Horizon.PAL).map(c => { const b = el('button', { type: 'button', onclick: () => { mine.dataset.color = c; repaint(); } }); b.style.setProperty('--c', Horizon.PAL[c].accent); b.setAttribute('aria-label', c); $('colors').append(b); return [c, b]; });
const kinds = Object.keys(KINDS).map(k => { const b = el('button', { type: 'button', onclick: () => { mine.dataset.kind = k; repaint(); } }); $('kinds').append(b); return [k, b]; });
function picks() { for (const [c, b] of swatches) b.setAttribute('aria-pressed', String(mine.dataset.color === c)); for (const [k, b] of kinds) { b.setAttribute('aria-pressed', String(mine.dataset.kind === k)); b.replaceChildren(Horizon.ball(document.createElement('canvas'), 34, { color: mine.dataset.color, kind: k }), w(KINDS[k])); } }
const names = () => { picks(); for (const [s, a] of orbs) a.setAttribute('aria-label', a.title = s.id === 'top' ? 'Sumrak' : s.querySelector('h2').textContent); };

// ---------- Спящие вкладки ----------
const beds = [...$('sleepers').children]; let bed = 0;
function doze() { clearTimeout(bed); const awake = beds.filter(b => !b.matches('.loud,.off,.now')); if (!awake.length) return; bed = setTimeout(() => { awake[0].classList.add('off'); doze(); }, calm ? 0 : 1100); }
beds.forEach(b => { b.onclick = () => { beds.forEach(x => x.classList.remove('now')); b.classList.remove('off'); b.classList.add('now'); doze(); }; }); beds[0].classList.add('now');

// ---------- Скачать: сразу на свежий установщик. Не вышло узнать: ведём на страницу выпусков ----------
let last = null; const pc = /Windows/.test(navigator.userAgent);
function version() { $('ver').textContent = !pc ? w('only') : last ? w('ver', { v: last.v, s: last.s }) : w('need'); }
(async () => {
  try { last = JSON.parse(sessionStorage.last || 'null'); } catch {}
  if (!last) try {
    const r = await (await fetch(`https://api.github.com/repos/${REPO}/releases/latest`)).json(), a = r.assets?.find(a => /^Sumrak-Setup.*\.exe$/i.test(a.name));
    if (a) { last = { v: r.tag_name.replace(/^v/, ''), s: Math.round(a.size / 1048576), url: a.browser_download_url }; try { sessionStorage.last = JSON.stringify(last); } catch {} }
  } catch {}
  if (last && pc && last.url.startsWith(`https://github.com/${REPO}/`)) document.querySelectorAll('[data-get]').forEach(a => { a.href = last.url; }); version();
})();
if (GIVE) { $('give').href = GIVE; $('give').hidden = false; }

paintOrbs(); tint(theme(here)); mark(); speak(first()); setInterval(hour, 30000);
