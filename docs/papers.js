// Документы: выбор языка общий с главной страницей
const root = document.documentElement, LANGS = { en: 'en', ru: 'ru', zh: 'zh-CN' };
document.getElementById('sky').append(Space.canvas());
function speak(l, keep) {
  root.lang = LANGS[l]; document.title = document.querySelector(`article:lang(${l})`).dataset.title + '. Sumrak';
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === l));
  if (keep) try { localStorage.lang = l; } catch {}
}
const first = () => { const q = new URLSearchParams(location.search).get('lang'); if (LANGS[q]) return q; try { if (LANGS[localStorage.lang]) return localStorage.lang; } catch {} for (const x of navigator.languages || []) { const l = x.toLowerCase().slice(0, 2); if (LANGS[l]) return l; } return 'en'; };
document.getElementById('langs').onclick = e => e.target.dataset.lang && speak(e.target.dataset.lang, true);
speak(first());
// Стереть всё, что сайт запомнил в этом браузере
for (const b of document.querySelectorAll('[data-wipe]')) b.onclick = () => { try { localStorage.clear(); sessionStorage.clear(); } catch {} for (const x of document.querySelectorAll('[data-wipe]')) { x.textContent = x.dataset.done; x.setAttribute('aria-disabled', 'true'); } };
