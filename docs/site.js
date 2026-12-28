// Сайт Sumrak. Звёзды рисует тот же файл, что и в браузере: space.js, планеты лежат в planets.js
const REPO = 'nikitowa/Sumrak', GIVE = ''; // GIVE: ссылка на страницу поддержки. Пустая: кнопки нет
const $ = id => document.getElementById(id), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };

// ---------- Язык ----------
const all = [...document.querySelectorAll('[data-t]')]; for (const e of all) WORDS.en[e.dataset.t] ??= e.innerHTML; WORDS.en.shotAlt = $('shot').alt;
let lang = 'en'; const w = (k, v = {}) => (WORDS[lang][k] ?? WORDS.en[k] ?? '').replace(/\{(\w)\}/g, (_, x) => v[x] ?? '');
function speak(l, keep) {
  lang = WORDS[l] ? l : 'en'; root.lang = { en: 'en', ru: 'ru', zh: 'zh-CN' }[lang]; document.title = w('title');
  for (const e of all) e.innerHTML = w(e.dataset.t);
  $('shot').src = `img/window-${lang}.webp?v=2`; $('shot').alt = w('shotAlt');
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  if (keep) try { localStorage.lang = lang; } catch {}
  hour(); version(); names(); views(); count();
}
const first = () => { const q = new URLSearchParams(location.search).get('lang'); if (WORDS[q]) return q; try { if (WORDS[localStorage.lang]) return localStorage.lang; } catch {} for (const x of navigator.languages || []) { const l = x.toLowerCase().slice(0, 2); if (WORDS[l]) return l; } return 'en'; };
$('langs').onclick = e => e.target.dataset.lang && speak(e.target.dataset.lang, true);

// ---------- Час у того, кто смотрит ----------
function hour() { const d = new Date(), e = Planets.sun(d).e, t = d.toLocaleTimeString({ en: 'en-GB', ru: 'ru', zh: 'zh-CN' }[lang], { hour: '2-digit', minute: '2-digit' }); $('hour').textContent = w(e > .22 ? 'hourDay' : e > -.3 ? 'hourDusk' : 'hourNight', { t }); }

// ---------- Планеты ----------
const sky = $('sky'), sections = [...document.querySelectorAll('main section')], stops = sections.filter(s => !('same' in s.dataset));
const theme = s => ({ color: s.dataset.color, kind: s.dataset.kind }), key = t => Planets.file(t);
let here = sections[0], shown = '', flying = false;
sky.append(Space.canvas());
function draw(t) { const c = Planets.big(t); sky.append(c); return c; }
// соседние планеты подгружаем заранее, чтобы перелёт не ждал сеть
const near = () => { const i = stops.indexOf(here); for (const s of [stops[i + 1], stops[i - 1]]) if (s) new Image().src = Planets.file(theme(s)); };
let planet = draw(theme(here)); shown = key(theme(here));
const tint = t => root.style.setProperty('--accent', Planets.COLORS[t.color]);
// Перелёт как в браузере: старая уходит за край, звёзды тянутся, навстречу поднимается новая
async function fly(dir) {
  if (flying) return; const t = theme(here), k = key(t); if (k === shown) return tint(t);
  shown = k; tint(t);
  if (calm) { planet.remove(); planet = draw(t); return; }
  flying = true; const old = planet, D = 900, go = (e, a, o) => e.animate(a, { fill: 'both', ...o }).finished.catch(() => {});
  Space.warp(dir, D * 1.05);
  const out = go(old, [{ transform: 'none' }, { transform: `translate(${-dir * 26}%,44%) rotate(${-dir * 9}deg)` }], { duration: D * .5, easing: 'cubic-bezier(.55,.02,.85,.45)' });
  await new Promise(r => setTimeout(r, D * .36)); planet = Planets.big(t); await Promise.race([planet.decode().catch(() => {}), new Promise(r => setTimeout(r, 2500))]); sky.append(planet);
  const into = go(planet, [{ transform: `translate(${dir * 26}%,46%) rotate(${dir * 9}deg)` }, { transform: 'none' }], { duration: D * .6, easing: 'cubic-bezier(.12,.62,.2,1)' });
  await out; old.remove(); await into; planet.getAnimations().forEach(a => a.cancel()); near();
  flying = false; if (key(theme(here)) !== shown) fly(dir);
}
const orbs = new Map(stops.map(s => { const a = el('a', { href: '#' + s.id, className: s.classList.contains('soon') ? 'soon' : '' }); $('orbs').append(a); return [s, a]; }));
const paintOrbs = () => { for (const [s, a] of orbs) a.replaceChildren(Planets.ball(theme(s), 32)); };
function arrive(s) {
  if (s === here) return; const dir = sections.indexOf(s) > sections.indexOf(here) ? 1 : -1; here = s; mark(); fly(dir); if (s.id === 'memory') doze();
}
function mark() { const stop = 'same' in here.dataset ? sections[0] : here; for (const [s, a] of orbs) { a.classList.toggle('on', s === stop); s === stop ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); } for (const a of document.querySelectorAll('.tab')) a.classList.toggle('on', a.getAttribute('href') === '#' + stop.id); }
const seen = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) arrive(e.target); }, { rootMargin: '-50% 0px -49.900% 0px' }); sections.forEach(s => seen.observe(s));

// ---------- Раскрась планету ----------
const mine = $('planets'), KINDS = { earth: 'cities', gas: 'rings', ice: 'ice', lava: 'lava', moon: 'moon' };
function repaint() { shown = key(theme(mine)); if (!flying) { const n = Planets.big(theme(mine)), old = planet; planet = n; n.decode().catch(() => {}).then(() => { if (planet === n) { sky.append(n); if (!calm) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); setTimeout(() => old.remove(), 260); } else old.remove(); }); } else shown = ''; tint(theme(mine)); paintOrbs(); picks(); }
const swatches = Object.keys(Planets.COLORS).map(c => { const b = el('button', { type: 'button', onclick: () => { mine.dataset.color = c; repaint(); } }); b.style.setProperty('--c', Planets.COLORS[c]); $('colors').append(b); return [c, b]; });
const kinds = Object.keys(KINDS).map(k => { const b = el('button', { type: 'button', onclick: () => { mine.dataset.kind = k; repaint(); } }); $('kinds').append(b); return [k, b]; });
function picks() { for (const [c, b] of swatches) { b.setAttribute('aria-pressed', String(mine.dataset.color === c)); b.setAttribute('aria-label', b.title = w(c)); } for (const [k, b] of kinds) { b.setAttribute('aria-pressed', String(mine.dataset.kind === k)); b.replaceChildren(Planets.ball({ color: mine.dataset.color, kind: k }, 40), w(KINDS[k])); } }
const names = () => { picks(); for (const [s, a] of orbs) a.setAttribute('aria-label', a.title = s.id === 'top' ? 'Sumrak' : s.querySelector('h2').textContent); };

// ---------- Прогулка по окнам браузера ----------
let view = 0; const picksV = VIEWS.map(([id, pic], i) => { const b = el('button', { type: 'button', id: 'v-' + id, onclick: () => show(i) }, el('img', { src: `img/p/${pic}.webp`, alt: '', width: 32, height: 32 }), el('span')); b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'view'); $('pick').append(b); return b; });
const shotOf = i => `img/s/${VIEWS[i][0]}-${lang}.webp?v=2`;
function views() {
  VIEWS.forEach((v, i) => { const b = picksV[i], on = i === view; b.lastChild.textContent = v[2][lang][0]; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
  const [name, text] = VIEWS[view][2][lang]; $('big').src = shotOf(view); $('big').alt = 'Sumrak: ' + name; $('tell').textContent = text; $('view').setAttribute('aria-labelledby', picksV[view].id); $('pick').setAttribute('aria-label', w('insideH'));
}
// Новое окно прилетает с той стороны, где лежит его планета
async function show(i, focus) {
  if (i === view) return; const dir = i > view ? 1 : -1, img = $('big'); view = i; const next = new Image(); next.src = shotOf(i);
  if (focus) picksV[i].focus(); picksV[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm ? 'auto' : 'smooth' });
  await next.decode().catch(() => {}); if (view !== i) return; views(); if (calm) return;
  img.getAnimations().forEach(a => a.cancel()); img.animate([{ transform: `translateY(${dir * 7}%) scale(.97)`, opacity: .25 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.12,.72,.2,1)' });
}
$('pick').onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show((view + d + VIEWS.length) % VIEWS.length, true); } };

// ---------- Спящие вкладки ----------
const beds = [...$('sleepers').children]; let bed = 0;
function doze() { clearTimeout(bed); const awake = beds.filter(b => !b.matches('.loud,.off,.now')); if (!awake.length) return; bed = setTimeout(() => { awake[0].classList.add('off'); doze(); }, calm ? 0 : 1100); }
beds.forEach(b => { b.onclick = () => { beds.forEach(x => x.classList.remove('now')); b.classList.remove('off'); b.classList.add('now'); doze(); }; }); beds[0].classList.add('now');

// ---------- Отсчёт до релиза: 29 декабря 2026, полночь по Бухаресту. Каждому показываем его время ----------
const RELEASE = Date.UTC(2026, 11, 28, 22), LOC = { en: 'en-GB', ru: 'ru', zh: 'zh-CN' }, clocks = [...document.querySelectorAll('.clock')];
function count() {
  if (root.dataset.state === 'out') return; const left = Math.max(0, Math.ceil((RELEASE - Date.now()) / 1000)), n = { d: Math.floor(left / 86400), h: Math.floor(left / 3600) % 24, m: Math.floor(left / 60) % 60, s: left % 60 }, form = new Intl.PluralRules(lang), u = WORDS[lang].units;
  if (!left) root.dataset.state = 'late';
  for (const c of clocks) for (const k in n) { c.querySelector(`[data-n=${k}]`).textContent = k === 'd' ? n[k] : String(n[k]).padStart(2, '0'); c.querySelector(`[data-u=${k}]`).textContent = u[k][form.select(n[k])] || u[k].other; }
  const t = new Date(RELEASE).toLocaleString(LOC[lang], { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); for (const e of document.querySelectorAll('.when')) e.textContent = left ? w('whenIs', { t }) : w('late');
}

// ---------- Скачать: кнопка появляется сама, когда на GitHub выходит версия 4 или новее ----------
let last = null; const pc = /Windows/.test(navigator.userAgent), fresh = x => parseInt(x?.v) >= 4 && x.url.startsWith(`https://github.com/${REPO}/`);
function version() { $('ver').textContent = !pc ? w('only') : last ? w('ver', { v: last.v, s: last.s }) : w('need'); }
async function look() {
  if (last) return; let x = null; try { x = JSON.parse(sessionStorage.last || 'null'); } catch {}
  if (!fresh(x)) try {
    const r = await (await fetch(`https://api.github.com/repos/${REPO}/releases/latest`)).json(), a = r.assets?.find(a => /^Sumrak-(Setup-)?\d.*\.exe$/i.test(a.name));
    if (a) { x = { v: r.tag_name.replace(/^v/, ''), s: Math.round(a.size / 1048576), url: a.browser_download_url }; if (fresh(x)) try { sessionStorage.last = JSON.stringify(x); } catch {} }
  } catch {}
  if (!fresh(x)) return; last = x; root.dataset.state = 'out'; if (pc) document.querySelectorAll('[data-get]').forEach(a => { a.href = last.url; }); version();
}
look(); setInterval(() => { if (Date.now() > RELEASE && !document.hidden) look(); }, 120000); setInterval(count, 1000);
if (GIVE) { $('give').href = GIVE; $('give').hidden = false; }

paintOrbs(); tint(theme(here)); mark(); speak(first()); setInterval(hour, 30000); addEventListener('load', () => setTimeout(near, 600));
