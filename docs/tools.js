// Витрина инструментов. Внутри Sumrak у страницы есть мостик window.sumrak: он знает, что стоит, и ставит по кнопке.
// В других браузерах это просто каталог
const $ = id => document.getElementById(id), root = document.documentElement, LANGS = { en: 'en', ru: 'ru', zh: 'zh-CN' };
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids.filter(Boolean)); return e; };
const T = {
  en: { title: 'Tools', lead: 'Helpers made for Sumrak. One button installs a tool, and it works right away.', how: 'Tools install from inside Sumrak: open the “Tools” menu to the right of the address, and the store is at the bottom.', get: 'Download Sumrak', extra: 'Add what you need', base: 'Already in the browser', addName: 'Well-known extensions', addLead: 'Made by other people. They come from the Firefox store with one button, and you can remove them in settings.', open: 'Open', add: 'Install', on: 'Installed', off: 'Remove', wake: 'Turn on', up: 'Update', wait: 'Installing…', sure: 'Remove for good', keep: 'Keep', warn: 'Its settings and everything you saved in it go away too.', fail: 'That didn\'t work. Check your internet and try again.', moreName: 'Other extensions', more: 'Others from the Firefox store work too. Open an extension\'s page there and press the install button.', idea: 'Missing a tool?', ideaLink: 'Tell us which one' },
  ru: { title: 'Инструменты', lead: 'Помощники, сделанные для Sumrak. Ставятся одной кнопкой и сразу работают.', how: 'Ставить инструменты можно из самого Sumrak: открой там меню «Инструменты» справа от адреса, магазин лежит внизу.', get: 'Скачать Sumrak', extra: 'Добавь, что нужно', base: 'Уже в браузере', addName: 'Известные расширения', addLead: 'Их сделали другие люди. Ставятся из магазина Firefox одной кнопкой, убрать можно в настройках.', open: 'Открыть', add: 'Поставить', on: 'Стоит', off: 'Убрать', wake: 'Включить', up: 'Обновить', wait: 'Ставлю…', sure: 'Точно убрать', keep: 'Оставить', warn: 'Вместе с ним исчезнут его настройки и всё, что ты в нём сохранил.', fail: 'Не получилось. Проверь интернет и попробуй ещё раз.', moreName: 'Другие расширения', more: 'Подходят и другие из магазина Firefox. Открой там страницу расширения и нажми кнопку установки.', idea: 'Не хватает инструмента?', ideaLink: 'Напиши какого' },
  zh: { title: '工具', lead: '为 Sumrak 制作的小助手，一键安装，立即可用。', how: '工具需要在 Sumrak 内安装：打开地址栏右侧的“工具”菜单，商店就在底部。', get: '下载 Sumrak', extra: '按需添加', base: '浏览器自带', addName: '知名扩展', addLead: '由其他开发者制作，来自 Firefox 商店，一键安装，可在设置中移除。', open: '打开', add: '安装', on: '已安装', off: '移除', wake: '启用', up: '更新', wait: '正在安装…', sure: '确认移除', keep: '保留', warn: '它的设置和你保存在其中的内容也会一并删除。', fail: '没有成功。请检查网络后重试。', moreName: '其他扩展', more: 'Firefox 商店里的其他扩展也能用。在那里打开扩展页面，点击安装按钮即可。', idea: '缺少某个工具？', ideaLink: '告诉我们' }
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
// Лежат в браузере, но сами не ставятся
const EXTRA = [
  { id: 'shot', icon: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z', ru: ['Снимок', 'Снимает то, что видно, выбранный кусок или всю страницу целиком'], en: ['Screenshot', 'Captures what is visible, a selected area or the whole page'], zh: ['截图', '截取可见部分、选定区域或整个页面'] },
  { id: 'dark', icon: 'M19.5 14A8 8 0 1 1 10 4.500a6.5 6.5 0 0 0 9.5 9.5z', ru: ['Тёмные сайты', 'Делает тёмными сайты, у которых нет своей тёмной темы'], en: ['Dark sites', 'Darkens sites that have no dark theme of their own'], zh: ['网站变暗', '让没有深色主题的网站变暗'] },
  { id: 'speed', icon: 'M4.5 17a8.5 8.5 0 1 1 15 0M12 13l4-4.5', ru: ['Скорость видео', 'Ускоряет и замедляет видео и подкасты, до 4x. Помнит скорость для каждого сайта'], en: ['Video speed', 'Speeds up and slows down videos and podcasts, up to 4x. Remembers the speed for each site'], zh: ['视频速度', '加快或放慢视频和播客，最高 4 倍，并为每个网站记住速度'] },
  { id: 'read', icon: 'M12 7c-2-1.6-4.7-2-8-2v13c3.3 0 6 .4 8 2 2-1.6 4.7-2 8-2V5c-3.3 0-6 .4-8 2zM12 7v13', ru: ['Чтение', 'Оставляет от страницы только статью: текст и картинки, без лишнего'], en: ['Reading', 'Leaves only the article: text and pictures, no clutter'], zh: ['阅读', '只保留文章的文字和图片，去掉杂物'] },
  { id: 'phone', icon: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5z', ru: ['На телефон', 'Показывает QR-код страницы: наведи камеру, и она откроется на телефоне'], en: ['To phone', 'Shows the page\'s QR code: point your camera and it opens on your phone'], zh: ['发到手机', '显示页面二维码：用相机扫描即可在手机上打开'] },
  { id: 'focus', icon: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM12 2v3M12 19v3M2 12h3M19 12h3', ru: ['Фокус', 'Закрывает на время сайты, которые отвлекают'], en: ['Focus', 'Closes distracting sites for a while'], zh: ['专注', '暂时屏蔽让你分心的网站'] }
];
// Чужие расширения. id старый, из магазина Chrome: по нему их узнают обе версии браузера, page это страница в магазине Firefox
const ADDONS = [
  { id: 'nngceckbapebfimnlniiiahkandclblb', page: 'bitwarden-password-manager', icon: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5zM12 14.5v2.5', ru: ['Bitwarden', 'Хранит пароли и сам их подставляет. Работает и на телефоне'], en: ['Bitwarden', 'Keeps your passwords and fills them in. Works on your phone too'], zh: ['Bitwarden', '保存并自动填写密码，手机上也能用'] },
  { id: 'ajopnjidmegmdimjlfnijceegpefgped', page: 'betterttv', icon: 'M4 5h16v11h-7l-4 4v-4H4zM9 9v3M15 9v3', ru: ['BetterTTV', 'Дополнительные смайлы и настройки чата на Twitch'], en: ['BetterTTV', 'Extra emotes and chat settings on Twitch'], zh: ['BetterTTV', '为 Twitch 增加表情和聊天设置'] },
  { id: 'dnhpnfgdlenaccegplpojghhmaamnnfp', page: 'augmented-steam', icon: 'M7 8h10a4 4 0 0 1 4 4v2a3 3 0 0 1-5.5 1.6h-7A3 3 0 0 1 3 14v-2a4 4 0 0 1 4-4zM8 10.500v3M6.5 12h3M16 11.500h.01M17.5 13h.01', ru: ['Augmented Steam', 'Показывает в Steam историю цен и где игра сейчас дешевле'], en: ['Augmented Steam', 'Shows price history in Steam and where a game is cheaper now'], zh: ['Augmented Steam', '在 Steam 中显示历史价格以及哪里更便宜'] }
];
const KNOWN = [...EXTRA, ...OWN];
const LOOK = [['violet', 'gas'], ['amber', 'moon'], ['teal', 'ice'], ['green', 'earth'], ['blue', 'earth'], ['red', 'lava'], ['pink', 'gas'], ['silver', 'moon']];
const NS = 'http://www.w3.org/2000/svg', app = window.sumrak || null, old = !!app && !/Firefox\//.test(navigator.userAgent); let lang = 'en', have = new Map(), addons = null, items = KNOWN, busy = '', asked = '', failed = '';
document.getElementById('sky').append(Space.canvas());

if (old) {
  Object.assign(T.en, { addLead: T.en.addLead.replace('Firefox', 'Chrome'), more: 'Others from the Chrome and Edge stores work too. Open an extension\'s page, and an “Install” button appears under the address bar.' });
  Object.assign(T.ru, { addLead: T.ru.addLead.replace('Firefox', 'Chrome'), more: 'Подходят и другие из магазинов Chrome и Edge. Открой страницу расширения, и под адресной строкой появится кнопка «Установить».' });
  Object.assign(T.zh, { addLead: T.zh.addLead.replace('Firefox', 'Chrome'), more: 'Chrome 和 Edge 商店的其他扩展也能用。打开扩展页面，地址栏下方会出现“安装”按钮。' });
}
for (const a of document.querySelectorAll('[data-store]')) a.hidden = (a.dataset.store === 'old') !== old;

const word = i => i[lang] ? (Array.isArray(i[lang]) ? i[lang] : [i[lang].name || i.name, i[lang].about || i.about]) : [i.name, i.about];
function icon(d) { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', /^[\d\sa-z.,-]*$/i.test(d || '') ? d : ''); s.append(p); return s; }
function row(i, n, ext) {
  const w = T[lang], me = ext ? addons?.get(i.id) : have.get(i.id), size = innerWidth <= 520 ? 48 : 60, [color, kind] = LOOK[n % LOOK.length], [name, about] = word(i), put = el('div', { className: 'do' });
  const btn = (text, cls, run) => { const b = el('button', { type: 'button', className: cls, textContent: text, disabled: !!busy, onclick: run }); b.dataset.k = i.id + cls; b.setAttribute('aria-label', text + ': ' + name); return b; };
  if (ext && !me) { const a = el('a', { className: 'go', textContent: w.open, href: old ? 'https://chromewebstore.google.com/detail/' + i.id : `https://addons.mozilla.org/firefox/addon/${i.page}/`, target: '_blank', rel: 'noopener' }); a.setAttribute('aria-label', w.open + ': ' + name); put.append(a); }
  else if (ext) put.append(busy === i.id ? el('button', { className: 'go', disabled: true, textContent: w.wait }) : me.installed ? el('span', { textContent: w.on }) : btn(w.add, 'go', () => act('addon', i.id)));
  else if (app) {
    if (busy === i.id) put.append(el('button', { className: 'go', disabled: true, textContent: w.wait }));
    else if (asked === i.id) put.append(btn(w.sure, 'no', () => act('remove', i.id)), btn(w.keep, 'off', () => { asked = ''; draw(); }));
    else if (!me?.installed) put.append(btn(w.add, 'go', () => act('install', i.id)));
    else put.append(me.update ? btn(w.up, 'go', () => act('install', i.id)) : me.enabled ? el('span', { textContent: w.on }) : btn(w.wake, 'go', () => act('toggle', i.id)), btn(w.off, 'off', () => { asked = i.id; failed = ''; draw(); }));
  }
  return el('li', {}, el('div', { className: 'ball' }, Horizon.ball(document.createElement('canvas'), size, { color, kind }), icon(i.icon)), el('h3', { textContent: name }), el('p', { textContent: about }), (app || ext) && put, (asked === i.id || failed === i.id) && el('p', { className: 'warn', textContent: asked === i.id ? w.warn : w.fail }));
}
const list = base => items.filter(i => OWN.includes(i) === base).map((i, n) => row(i, n));
function draw() { const k = document.activeElement?.dataset?.k; $('list').replaceChildren(...list(false)); $('baseList').replaceChildren(...list(true)); $('addList').replaceChildren(...ADDONS.map((i, n) => row(i, n + 4, true))); if (k) (document.querySelector(`[data-k="${k}"]`) || [...document.querySelectorAll(`[data-k^="${k.replace(/(go|off|no)$/, '')}"]`)][0])?.focus(); }
function take(l) { have = new Map(l.tools.map(t => [t.id, t])); addons = l.addons ? new Map(l.addons.map(a => [a.id, a])) : null; items = [...KNOWN.filter(i => have.has(i.id)), ...l.tools.filter(t => !KNOWN.some(i => i.id === t.id))]; }
async function act(what, id) {
  busy = id; asked = failed = ''; draw();
  const r = await app[what](id).catch(e => ({ error: String(e) })); busy = ''; if (r.ok) take(r.ok); if (r.error) failed = id; draw();
}
function speak(l, keep) {
  lang = T[l] ? l : 'en'; root.lang = LANGS[lang]; const w = T[lang]; document.title = w.title + '. Sumrak';
  for (const [id, k] of [['name', 'title'], ['lead', 'lead'], ['howText', 'how'], ['load', 'get'], ['extraName', 'extra'], ['baseName', 'base'], ['addName', 'addName'], ['addLead', 'addLead'], ['moreName', 'moreName'], ['more', 'more'], ['idea', 'idea'], ['ideaLink', 'ideaLink']]) $(id).textContent = w[k];
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  if (keep) try { localStorage.lang = lang; } catch {} draw();
}
const first = () => { const q = new URLSearchParams(location.search).get('lang'); if (LANGS[q]) return q; try { if (LANGS[localStorage.lang]) return localStorage.lang; } catch {} for (const x of navigator.languages || []) { const l = x.toLowerCase().slice(0, 2); if (LANGS[l]) return l; } return 'en'; };
$('langs').onclick = e => e.target.dataset.lang && speak(e.target.dataset.lang, true);
$('how').hidden = !!app;
(async () => {
  if (app) { const r = await app.list().catch(() => null); if (r?.ok) take(r.ok); }
  else try { const c = await (await fetch('tools/catalog.json')).json(); items = [...KNOWN, ...c.items.filter(i => !KNOWN.some(x => x.id === i.id))]; draw(); } catch {}
  speak(first());
})();
// вернулись в панель, а инструмент тем временем убрали через настройки
if (app) addEventListener('focus', async () => { if (busy || asked) return; const r = await app.list().catch(() => null); if (r?.ok) { take(r.ok); draw(); } });
