// Витрина инструментов. Внутри Sumrak у страницы есть мостик window.sumrak: он знает, что стоит, и ставит по кнопке.
// В других браузерах это просто каталог
const $ = id => document.getElementById(id), root = document.documentElement, LANGS = { en: 'en', ru: 'ru', zh: 'zh-CN' };
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids.filter(Boolean)); return e; };
const T = {
  en: { title: 'Tools', lead: 'Helpers made for Sumrak. One button installs a tool, and it works right away.', how: 'Tools install from inside Sumrak: open the “Tools” menu to the right of the address, and the store is at the bottom.', get: 'Download Sumrak', add: 'Install', on: 'Installed', off: 'Remove', wake: 'Turn on', up: 'Update', wait: 'Installing…', sure: 'Remove for good', keep: 'Keep', warn: 'Its settings and everything you saved in it go away too.', fail: 'That didn\'t work. Check your internet and try again.', moreName: 'Extensions', more: 'Extensions from the Chrome and Edge stores work too. Open an extension\'s page, and an “Install” button appears under the address bar.', idea: 'Missing a tool?', ideaLink: 'Tell us which one' },
  ru: { title: 'Инструменты', lead: 'Помощники, сделанные для Sumrak. Ставятся одной кнопкой и сразу работают.', how: 'Ставить инструменты можно из самого Sumrak: открой там меню «Инструменты» справа от адреса, магазин лежит внизу.', get: 'Скачать Sumrak', add: 'Поставить', on: 'Стоит', off: 'Убрать', wake: 'Включить', up: 'Обновить', wait: 'Ставлю…', sure: 'Точно убрать', keep: 'Оставить', warn: 'Вместе с ним исчезнут его настройки и всё, что ты в нём сохранил.', fail: 'Не получилось. Проверь интернет и попробуй ещё раз.', moreName: 'Расширения', more: 'Подходят и расширения из магазинов Chrome и Edge. Открой страницу расширения, и под адресной строкой появится кнопка «Установить».', idea: 'Не хватает инструмента?', ideaLink: 'Напиши какого' },
  zh: { title: '工具', lead: '为 Sumrak 制作的小助手，一键安装，立即可用。', how: '工具需要在 Sumrak 内安装：打开地址栏右侧的“工具”菜单，商店就在底部。', get: '下载 Sumrak', add: '安装', on: '已安装', off: '移除', wake: '启用', up: '更新', wait: '正在安装…', sure: '确认移除', keep: '保留', warn: '它的设置和你保存在其中的内容也会一并删除。', fail: '没有成功。请检查网络后重试。', moreName: '扩展', more: 'Chrome 和 Edge 商店的扩展也能用。打开扩展页面，地址栏下方会出现“安装”按钮。', idea: '缺少某个工具？', ideaLink: '告诉我们' }
};
// То, что приезжает вместе с браузером
const OWN = [
  { id: 'eq', icon: 'M6 4v5M6 13v7M12 4v9M12 17v3M18 4v3M18 11v9M4 11h4M10 15h4M16 9h4', ru: ['Звук', 'Эквалайзер, громкость каждой вкладки до 200% и таймер сна'], en: ['Sound', 'An equalizer, volume for each tab up to 200% and a sleep timer'], zh: ['声音', '均衡器、每个标签页最高 200% 的独立音量和睡眠定时器'] },
  { id: 'ai', icon: 'M11 4l1.800 5.200L18 11l-5.200 1.800L11 18l-1.800-5.200L4 11l5.200-1.800zM18.500 15.500l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z', ru: ['ИИ', 'Чат справа от сайта. Бесплатно и без регистрации, но можно войти и в свой аккаунт'], en: ['AI', 'A chat to the right of the site. Free, no sign-up, or use your own account'], zh: ['AI', '网站右侧的聊天，免费、无需注册，也可以登录自己的账号'] },
  { id: 'translate', icon: 'M4 6h9M8.500 4v2M11 6c-.8 3.500-3.300 6.300-6.500 7.800M6 9c1 2.200 2.900 3.900 5.200 4.800M12 20l4-9.500L20 20M13.400 17h5.200', ru: ['Переводчик', 'Переводит страницу целиком прямо на твоём компьютере, текст никуда не уходит'], en: ['Translator', 'Translates the whole page right on your computer, the text goes nowhere'], zh: ['翻译', '在你的电脑上翻译整个页面，文字不会外传'] },
  { id: 'notes', icon: 'M5 4h14v10l-5 6H5zM19 14h-5v6M8 8.500h8M8 12h5', ru: ['Заметки', 'Выделения маркером и листочки прямо поверх сайта'], en: ['Notes', 'Highlights and sticky notes right on top of a site'], zh: ['笔记', '直接在网站上高亮标记、贴便签'] },
  { id: 'snooze', icon: 'M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9v4.500l3 1.500M4 5l3-2.500M20 5l-3-2.500', ru: ['Отложить', 'Вкладка исчезает и сама возвращается, когда скажешь'], en: ['Snooze', 'A tab disappears and comes back by itself when you say so'], zh: ['稍后', '标签页先消失，到你设定的时间再自动回来'] },
  { id: 'sponsor', icon: 'M5 6l7 6-7 6zM12 6l7 6-7 6zM20 5v14', ru: ['Без вставок', 'Перематывает на YouTube рекламу, которую автор ролика говорит сам'], en: ['Skip sponsors', 'Skips the ads that YouTube authors read out themselves'], zh: ['跳过口播', '在 YouTube 上跳过视频作者自己念的广告'] }
];
const LOOK = [['violet', 'gas'], ['amber', 'moon'], ['teal', 'ice'], ['green', 'earth'], ['blue', 'earth'], ['red', 'lava'], ['pink', 'gas'], ['silver', 'moon']];
const NS = 'http://www.w3.org/2000/svg', app = window.sumrak || null; let lang = 'en', have = new Map(), items = OWN, busy = '', asked = '', failed = '';
document.getElementById('sky').append(Space.canvas());

const word = i => i[lang] ? (Array.isArray(i[lang]) ? i[lang] : [i[lang].name || i.name, i[lang].about || i.about]) : [i.name, i.about];
function icon(d) { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', /^[\d\sa-z.,-]*$/i.test(d || '') ? d : ''); s.append(p); return s; }
function row(i, n) {
  const w = T[lang], me = have.get(i.id), size = innerWidth <= 520 ? 48 : 60, [color, kind] = LOOK[n % LOOK.length], [name, about] = word(i), put = el('div', { className: 'do' });
  const btn = (text, cls, run) => { const b = el('button', { type: 'button', className: cls, textContent: text, disabled: !!busy, onclick: run }); b.dataset.k = i.id + cls; b.setAttribute('aria-label', text + ': ' + name); return b; };
  if (app) {
    if (busy === i.id) put.append(el('button', { className: 'go', disabled: true, textContent: w.wait }));
    else if (asked === i.id) put.append(btn(w.sure, 'no', () => act('remove', i.id)), btn(w.keep, 'off', () => { asked = ''; draw(); }));
    else if (!me?.installed) put.append(btn(w.add, 'go', () => act('install', i.id)));
    else put.append(me.update ? btn(w.up, 'go', () => act('install', i.id)) : me.enabled ? el('span', { textContent: w.on }) : btn(w.wake, 'go', () => act('toggle', i.id)), btn(w.off, 'off', () => { asked = i.id; failed = ''; draw(); }));
  }
  return el('li', {}, el('div', { className: 'ball' }, Horizon.ball(document.createElement('canvas'), size, { color, kind }), icon(i.icon)), el('h3', { textContent: name }), el('p', { textContent: about }), app && put, (asked === i.id || failed === i.id) && el('p', { className: 'warn', textContent: asked === i.id ? w.warn : w.fail }));
}
function draw() { const k = document.activeElement?.dataset?.k; $('list').replaceChildren(...items.map(row)); if (k) (document.querySelector(`[data-k="${k}"]`) || [...document.querySelectorAll(`[data-k^="${k.replace(/(go|off|no)$/, '')}"]`)][0])?.focus(); }
function take(l) { have = new Map(l.tools.map(t => [t.id, t])); items = [...OWN.filter(i => have.has(i.id)), ...l.tools.filter(t => !OWN.some(i => i.id === t.id))]; }
async function act(what, id) {
  busy = id; asked = failed = ''; draw();
  const r = await app[what](id).catch(e => ({ error: String(e) })); busy = ''; if (r.ok) take(r.ok); if (r.error) failed = id; draw();
}
function speak(l, keep) {
  lang = T[l] ? l : 'en'; root.lang = LANGS[lang]; const w = T[lang]; document.title = w.title + '. Sumrak';
  for (const [id, k] of [['name', 'title'], ['lead', 'lead'], ['howText', 'how'], ['load', 'get'], ['moreName', 'moreName'], ['more', 'more'], ['idea', 'idea'], ['ideaLink', 'ideaLink']]) $(id).textContent = w[k];
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  if (keep) try { localStorage.lang = lang; } catch {} draw();
}
const first = () => { const q = new URLSearchParams(location.search).get('lang'); if (LANGS[q]) return q; try { if (LANGS[localStorage.lang]) return localStorage.lang; } catch {} for (const x of navigator.languages || []) { const l = x.toLowerCase().slice(0, 2); if (LANGS[l]) return l; } return 'en'; };
$('langs').onclick = e => e.target.dataset.lang && speak(e.target.dataset.lang, true);
$('how').hidden = !!app;
(async () => {
  if (app) { const r = await app.list().catch(() => null); if (r?.ok) take(r.ok); }
  else try { const c = await (await fetch('tools/catalog.json')).json(); items = [...OWN, ...c.items.filter(i => !OWN.some(x => x.id === i.id))]; draw(); } catch {}
  speak(first());
})();
// вернулись в панель, а инструмент тем временем убрали через настройки
if (app) addEventListener('focus', async () => { if (busy || asked) return; const r = await app.list().catch(() => null); if (r?.ok) { take(r.ok); draw(); } });
