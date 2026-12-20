// Moovix admin panel: a single page served at /admin. Everything goes through the admin_* functions in the
// database, which check that the signed-in account has the admin role; this page only draws what they return.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const SUPABASE_URL = 'https://ujagyubnbtjftkrflbei.supabase.co';
const SUPABASE_ANON = 'sb_publishable_AQuR2ifdQ9v4YfTZx-xzfA_EJGQ4vDD';
const sb = createClient(SUPABASE_URL, SUPABASE_ANON, { auth: { persistSession: true, storageKey: 'moovix-admin', detectSessionInUrl: false } });

const LANGS = ['en', 'ru', 'es', 'pt', 'de', 'fr', 'it', 'tr'];
const LANG_NAMES = { all: 'Все языки', en: 'English', ru: 'Русский', es: 'Español', pt: 'Português', de: 'Deutsch', fr: 'Français', it: 'Italiano', tr: 'Türkçe' };
const MODES = {
  classic: 'Классика', poster: 'Постер', actors: 'Актёры', plot: 'Сюжет', director: 'Режиссёр', character: 'Персонаж', keywords: 'Ключевые слова',
  episode: 'Эпизод', pair: 'Пара', franchise: 'Франшиза', quote: 'Цитата', year: 'Год выпуска', chrono: 'Хронология', earlier: 'Что раньше',
  cast: 'Каст', puzzle: 'Пазл', survival: 'Выживание', timeattack: 'На время', practice: 'Тренировка', daily: 'Задание дня', weekly: 'Турнир недели', logo: 'Логотип (старый)',
};
const BLOCKS = {
  tasks: ['Ежедневные задания', 'Блок с заданиями дня'],
  party: ['Игра с друзьями', 'Баннер комнат'],
  daily: ['Задание дня', 'Карточка ежедневной игры'],
  weekly: ['Турнир недели', 'Карточка с темой недели'],
  search: ['Поиск', 'Строка поиска фильмов'],
  top: ['Топ', 'Подборка популярного'],
  shortcuts: ['Ярлыки', 'Друзья, лента, дневник, вкус и т. д.'],
  quick: ['Быстрая игра', 'Кнопки быстрого старта'],
  modes: ['Режимы', 'Сетка режимов на главной'],
  recent: ['Недавнее', 'Последние сыгранные'],
  news: ['Новости', 'Карусель новостей'],
};
const GENRES = {
  action: 'Боевик', adventure: 'Приключения', animation: 'Анимация', comedy: 'Комедия', crime: 'Криминал', documentary: 'Документальный', drama: 'Драма',
  family: 'Семейный', fantasy: 'Фэнтези', history: 'История', horror: 'Ужасы', music: 'Музыка', mystery: 'Детектив', romance: 'Мелодрама',
  scifi: 'Фантастика', thriller: 'Триллер', war: 'Военный', western: 'Вестерн',
};
const CONTENT = { movie: 'Фильмы', tv: 'Сериалы', animation: 'Анимация', all: 'Всё' };
const REASONS = { spam: 'Спам или реклама', abuse: 'Оскорбления', spoiler: 'Спойлеры' };
const ERRORS = { SELF: 'С собственным аккаунтом так нельзя.', FORBIDDEN: 'Нет прав администратора.', EMPTY: 'Заполни заголовок.', BAD_KEY: 'Неизвестная настройка.' };
const PAGE = 30;

// ---------- tiny DOM helpers ----------
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
  return el;
}
const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
  news: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8z"/>',
  sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  ban: '<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  pin: '<line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  game: '<line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="15" cy="13" r="1"/><circle cx="18" cy="11" r="1"/><rect x="2" y="6" width="20" height="12" rx="4"/>',
  activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  userPlus: '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
  megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
};
function icon(name) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('class', 'i');
  s.innerHTML = ICONS[name] || '';
  return s;
}
const fmtNum = (n) => new Intl.NumberFormat('ru-RU').format(n ?? 0);
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const fmtTime = (d) => (d ? new Date(d).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—');
const posterUrl = (p) => (!p ? null : p.startsWith('http') ? p : `https://image.tmdb.org/t/p/w92${p}`);
function avatar(url, name) {
  return h('div', { class: 'ava' }, url ? h('img', { src: url, alt: '' }) : (name || '?').slice(0, 1).toUpperCase());
}
function pill(text, tone = '') {
  return h('span', { class: `pill ${tone}` }, text);
}
function toast(text, bad = false) {
  const t = h('div', { class: `toast${bad ? ' bad' : ''}` }, text);
  document.getElementById('toast-root').append(t);
  setTimeout(() => t.remove(), 3200);
}
function errorText(e) {
  const m = (e && (e.message || e.error_description || e.error)) || String(e);
  for (const k of Object.keys(ERRORS)) if (m.includes(k)) return ERRORS[k];
  return m;
}
async function rpc(name, args) {
  const { data, error } = await sb.rpc(name, args);
  if (error) throw error;
  return data;
}
/** Runs an action with a toast for the result, then redraws the page. */
async function act(fn, okText) {
  try {
    await fn();
    if (okText) toast(okText);
    render();
  } catch (e) {
    toast(errorText(e), true);
  }
}

// ---------- modal ----------
function modal(title, body, buttons) {
  const root = document.getElementById('modal-root');
  const close = () => root.replaceChildren();
  const overlay = h('div', { class: 'overlay', onmousedown: (e) => e.target === overlay && close() },
    h('div', { class: 'modal' }, h('h2', {}, title), body, h('div', { class: 'foot-btns' }, buttons(close))));
  root.replaceChildren(overlay);
  return close;
}
function confirmBox(title, text, yes, danger = true) {
  return new Promise((resolve) => {
    modal(title, h('p', { class: 'muted', style: { margin: 0 } }, text), (close) => [
      h('button', { class: 'btn ghost', onclick: () => { close(); resolve(false); } }, 'Отмена'),
      h('button', { class: `btn ${danger ? 'danger' : ''}`, onclick: () => { close(); resolve(true); } }, yes),
    ]);
  });
}
function field(label, input) {
  return h('div', { class: 'field' }, h('label', {}, label), input);
}
function switchEl(on, onToggle, label, sub) {
  const sw = h('span', { class: `switch${on ? ' on' : ''}` });
  return h('label', { class: 'toggle', onclick: (e) => { e.preventDefault(); sw.classList.toggle('on'); onToggle(sw.classList.contains('on')); } },
    h('span', { class: 't' }, label, sub ? h('small', {}, sub) : null), sw);
}
/** Text in several languages: chips for the languages, one input for the language picked. */
function langFields(map, { multiline = false, placeholder = '' } = {}) {
  let cur = 'ru';
  const wrap = h('div', { class: 'field' });
  const draw = () => {
    const input = multiline
      ? h('textarea', { class: 'input', placeholder, oninput: (e) => { map[cur] = e.target.value; tabs.querySelector(`[data-l="${cur}"]`).classList.toggle('filled', Boolean(e.target.value.trim())); } })
      : h('input', { class: 'input', placeholder, oninput: (e) => { map[cur] = e.target.value; tabs.querySelector(`[data-l="${cur}"]`).classList.toggle('filled', Boolean(e.target.value.trim())); } });
    input.value = map[cur] || '';
    const tabs = h('div', { class: 'lang-tabs' }, LANGS.map((l) =>
      h('button', { type: 'button', 'data-l': l, class: `chip${l === cur ? ' on' : ''}${map[l]?.trim() ? ' filled' : ''}`, onclick: () => { cur = l; draw(); } }, l.toUpperCase())));
    wrap.replaceChildren(tabs, input);
  };
  draw();
  return wrap;
}
const cleanMap = (m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, (v || '').trim()]).filter(([, v]) => v));

// ---------- state ----------
const state = { me: null, email: '', openReports: 0, q: {} };
const routes = {
  dashboard: { title: 'Обзор', icon: 'grid', draw: drawDashboard },
  users: { title: 'Пользователи', icon: 'users', draw: drawUsers },
  reviews: { title: 'Отзывы', icon: 'star', draw: drawReviews },
  comments: { title: 'Комментарии', icon: 'chat', draw: drawComments },
  reports: { title: 'Жалобы', icon: 'flag', draw: drawReports },
  news: { title: 'Новости', icon: 'news', draw: drawNews },
  push: { title: 'Уведомления', icon: 'megaphone', draw: drawPush },
  app: { title: 'Приложение', icon: 'sliders', draw: drawApp },
  themes: { title: 'Темы недели', icon: 'calendar', draw: drawThemes },
};
const route = () => {
  const r = location.hash.replace(/^#\/?/, '').split('?')[0];
  return routes[r] ? r : 'dashboard';
};
const qs = (name) => (state.q[route()] ??= { offset: 0, q: '', filter: name });
const closeModal = () => document.getElementById('modal-root').replaceChildren();
window.addEventListener('hashchange', () => { closeModal(); render(); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

// ---------- sign in ----------
function drawSignIn(note) {
  let email = '';
  let sent = false;
  const err = h('div', { class: 'err' }, note || '');
  const box = h('div', { class: 'card' });
  const step = () => {
    const btn = h('button', { class: 'btn', type: 'submit' }, sent ? 'Войти' : 'Получить код');
    const input = sent
      ? h('input', { class: 'input', inputmode: 'numeric', autocomplete: 'one-time-code', placeholder: 'Код из письма', required: true })
      : h('input', { class: 'input', type: 'email', autocomplete: 'email', placeholder: 'Почта аккаунта Moovix', required: true, value: email });
    box.replaceChildren(
      h('div', { class: 'logo' }, h('img', { src: '/icon.png', alt: '' }), 'Moovix', h('small', {}, 'Admin')),
      h('h1', {}, sent ? 'Введи код' : 'Вход в панель'),
      h('p', {}, sent ? `Мы отправили код на ${email}.` : 'Войди аккаунтом Moovix с ролью администратора. Код придёт на почту.'),
      h('form', {
        class: 'field', style: { gap: '12px' },
        onsubmit: async (e) => {
          e.preventDefault();
          btn.disabled = true;
          err.textContent = '';
          try {
            if (!sent) {
              email = input.value.trim();
              const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
              if (error) throw error;
              sent = true;
              step();
            } else {
              const { error } = await sb.auth.verifyOtp({ email, token: input.value.trim(), type: 'email' });
              if (error) throw error;
              boot();
            }
          } catch (e2) {
            err.textContent = /signups not allowed|not found/i.test(e2.message || '') ? 'Такого аккаунта нет.' : errorText(e2);
            btn.disabled = false;
          }
        },
      }, input, btn),
      sent ? h('a', { href: '#', onclick: (e) => { e.preventDefault(); sent = false; step(); } }, 'Другая почта') : '',
      err,
    );
    input.focus();
  };
  step();
  document.getElementById('app').replaceChildren(h('div', { class: 'signin' }, box));
}

async function boot() {
  const { data } = await sb.auth.getSession();
  if (!data.session) return drawSignIn();
  state.email = data.session.user.email || '';
  try {
    state.me = await rpc('admin_me');
  } catch {
    state.me = null;
  }
  if (!state.me) {
    await sb.auth.signOut();
    return drawSignIn(`У аккаунта ${state.email || ''} нет прав администратора.`);
  }
  render();
}

// ---------- shell ----------
async function render() {
  const r = route();
  const main = h('main', { class: 'main' }, h('div', { class: 'card' }, h('div', { class: 'spinner' })));
  try {
    const { count } = await sb.from('reports').select('id', { count: 'exact', head: true }).is('resolved_at', null);
    state.openReports = count ?? state.openReports;
  } catch { /* the badge is optional */ }
  const search = h('input', { placeholder: 'Найти игрока: ник, почта или id', onkeydown: (e) => {
    if (e.key !== 'Enter') return;
    state.q.users = { offset: 0, q: e.target.value.trim(), filter: 'all' };
    if (route() === 'users') render(); else location.hash = '#/users';
  } });
  const shell = h('div', { class: 'shell' },
    h('header', { class: 'top' },
      h('a', { class: 'logo', href: '#/dashboard', style: { color: 'inherit' } }, h('img', { src: '/icon.png', alt: '' }), 'Moovix', h('small', {}, 'Admin')),
      h('div', { class: 'spacer' }),
      h('label', { class: 'search' }, search, icon('search')),
      h('button', { class: 'round', title: 'Жалобы', onclick: () => (location.hash = '#/reports') }, icon('bell'), state.openReports ? h('span', { class: 'dot' }, state.openReports) : null),
      h('button', { class: 'round', title: 'Настройки приложения', onclick: () => (location.hash = '#/app') }, icon('sliders')),
      h('div', { class: 'me' }, avatar(state.me.avatar_url, state.me.nickname), h('div', {}, h('b', {}, state.me.nickname || state.email), h('span', {}, 'Администратор'))),
    ),
    h('nav', { class: 'side' },
      Object.entries(routes).map(([k, v], i) => [
        i === 5 || i === 7 ? h('div', { class: 'sep' }) : null,
        h('a', { class: `nav${k === r ? ' on' : ''}`, href: `#/${k}` }, icon(v.icon), v.title, k === 'reports' && state.openReports ? h('span', { class: 'badge' }, state.openReports) : null),
      ]),
      h('div', { class: 'sep' }),
      h('a', { class: 'nav', onclick: async () => { await sb.auth.signOut(); drawSignIn(); } }, icon('logout'), 'Выйти'),
    ),
    main,
    h('footer', { class: 'foot' }, h('b', {}, `© ${new Date().getFullYear()} Moovix`), h('a', { href: '/', style: { color: 'inherit' } }, 'Сайт'), h('a', { href: '/privacy.html', style: { color: 'inherit' } }, 'Конфиденциальность'), h('div', { class: 'spacer' }), h('span', {}, state.email)),
  );
  document.getElementById('app').replaceChildren(shell);
  try {
    main.replaceChildren(...[await routes[r].draw()].flat(Infinity).filter((x) => x != null && x !== false));
  } catch (e) {
    main.replaceChildren(h('div', { class: 'card' }, h('div', { class: 'empty' }, 'Не удалось загрузить: ', errorText(e))));
  }
}

function pageTitle(title, sub, ...right) {
  return h('div', { class: 'head', style: { marginBottom: 0 } }, h('div', { class: 'page-title' }, h('div', {}, h('h1', {}, title), sub ? h('p', {}, sub) : null)), h('div', { class: 'spacer' }), right);
}
function pager(q, total, count) {
  return h('div', { class: 'pager' },
    h('span', {}, total ? `${q.offset + 1}–${q.offset + count} из ${fmtNum(total)}` : ''),
    h('div', { class: 'row' },
      h('button', { class: 'btn ghost sm', disabled: q.offset === 0, onclick: () => { q.offset = Math.max(0, q.offset - PAGE); render(); } }, 'Назад'),
      h('button', { class: 'btn ghost sm', disabled: q.offset + count >= total, onclick: () => { q.offset += PAGE; render(); } }, 'Дальше')));
}
function chips(q, options) {
  return h('div', { class: 'chips' }, Object.entries(options).map(([k, v]) =>
    h('button', { class: `chip${q.filter === k ? ' on' : ''}`, onclick: () => { q.filter = k; q.offset = 0; render(); } }, v)));
}
function searchBox(q, placeholder) {
  return h('label', { class: 'searchbox' }, icon('search'), h('input', { placeholder, value: q.q, onkeydown: (e) => { if (e.key === 'Enter') { q.q = e.target.value.trim(); q.offset = 0; render(); } } }));
}
function table(head, rows, emptyText = 'Пусто') {
  if (!rows.length) return h('div', { class: 'empty' }, emptyText);
  return h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, head.map((x) => h('th', {}, x)))), h('tbody', {}, rows)));
}

// ---------- dashboard ----------
function lineChart(days) {
  const W = 760, H = 260, L = 36, B = 28, T = 12;
  const series = [
    { key: 'games', color: '#2563EB', name: 'Игры', fill: true },
    { key: 'players', color: '#8AB4FF', name: 'Игроки', dash: '5 5' },
    { key: 'signups', color: '#34C759', name: 'Новые' },
  ];
  const max = Math.max(4, ...days.flatMap((d) => series.map((s) => d[s.key])));
  const step = Math.ceil(max / 4);
  const top = step * 4;
  const x = (i) => L + (i * (W - L - 8)) / Math.max(days.length - 1, 1);
  const y = (v) => T + (H - T - B) * (1 - v / top);
  let svg = `<defs><linearGradient id="gfill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2563EB" stop-opacity="0.45"/><stop offset="1" stop-color="#2563EB" stop-opacity="0"/></linearGradient></defs>`;
  for (let k = 0; k <= 4; k++) {
    const v = step * k;
    svg += `<line x1="${L}" x2="${W - 8}" y1="${y(v)}" y2="${y(v)}" stroke="#3a3a3d" stroke-width="1"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
  }
  days.forEach((d, i) => {
    if (i % 2 === 0 || i === days.length - 1) svg += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${new Date(d.day).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}</text>`;
  });
  for (const s of series) {
    const pts = days.map((d, i) => `${x(i).toFixed(1)},${y(d[s.key]).toFixed(1)}`);
    if (s.fill) svg += `<path d="M${pts.join(' L')} L${x(days.length - 1)},${y(0)} L${x(0)},${y(0)} Z" fill="url(#gfill)"/>`;
    svg += `<polyline points="${pts.join(' ')}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''}/>`;
  }
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  el.setAttribute('viewBox', `0 0 ${W} ${H}`);
  el.setAttribute('class', 'chart');
  el.innerHTML = svg;
  const legend = h('div', { class: 'legend' }, series.map((s) => h('span', {}, h('i', { style: { background: s.color } }), s.name)));
  return { el, legend };
}
const ACT = {
  signup: ['userPlus', (a) => `${a.detail === 'registered' ? 'зарегистрировался' : 'зашёл гостем'}`],
  review: ['star', (a) => `оставил отзыв: ${a.detail}`],
  report: ['flag', (a) => `пожаловался: ${a.detail}`],
  admin: ['shield', (a) => `админ: ${a.detail}`],
};
async function drawDashboard() {
  const [o, activity] = await Promise.all([rpc('admin_overview'), rpc('admin_activity', { p_limit: 30 })]);
  const tile = (title, value, ic, sub, href) => h('a', { class: 'card stat', href, style: { color: 'inherit' } }, h('h3', {}, title), h('div', { class: 'v' }, fmtNum(value)), h('div', { class: 'ic' }, icon(ic)), h('div', { class: 'sub' }, sub));
  const chart = lineChart(o.days || []);
  const modesMax = Math.max(1, ...(o.modes || []).map((m) => m.games));
  let lastDay = '';
  const timeline = (activity || []).map((a) => {
    const day = new Date(a.at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    const head = day !== lastDay ? h('div', { class: 'tl-day' }, day) : null;
    lastDay = day;
    const [ic, text] = ACT[a.kind] || ['activity', (x) => x.detail];
    return [head, h('div', { class: 'tl' }, h('div', { class: 'dot' }, icon(ic)), h('div', {}, h('b', {}, a.title || '—'), h('div', { class: 'muted small' }, text(a))), h('span', { class: 'when' }, new Date(a.at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })))];
  });
  return [
    pageTitle('Обзор', 'Что происходит в Moovix'),
    h('div', { class: 'grid g4' },
      tile('Игроки', o.users, 'users', [h('span', { class: 'trend' }, `+${fmtNum(o.new_week)}`), 'за неделю · с аккаунтом ', fmtNum(o.registered)], '#/users'),
      tile('Активны сегодня', o.active_today, 'activity', [`за неделю ${fmtNum(o.active_week)}`], '#/dashboard'),
      tile('Игр сегодня', o.games_today, 'game', [`за неделю ${fmtNum(o.games_week)}`], '#/dashboard'),
      tile('Открытые жалобы', o.open_reports, 'flag', [`заблокировано ${fmtNum(o.banned)}`], '#/reports'),
    ),
    h('div', { class: 'grid g3' },
      h('div', { class: 'card span2' }, h('div', { class: 'head' }, h('h2', {}, 'Активность за 14 дней'), h('div', { class: 'spacer' }), chart.legend), chart.el),
      h('div', { class: 'card' }, h('div', { class: 'head' }, h('h2', {}, 'Режимы за 30 дней')),
        (o.modes || []).length
          ? h('div', { class: 'bars' }, o.modes.slice(0, 10).map((m) => h('div', { class: 'bar' }, h('span', {}, MODES[m.mode] || m.mode), h('div', { class: 'track' }, h('div', { class: 'fill', style: { width: `${(100 * m.games) / modesMax}%` } })), h('b', {}, fmtNum(m.games)))))
          : h('div', { class: 'empty' }, 'Игр пока нет')),
    ),
    h('div', { class: 'grid g3' },
      h('div', { class: 'card' }, h('div', { class: 'head' }, h('h2', {}, 'Контент')),
        h('div', { class: 'bars' },
          h('a', { class: 'bar', href: '#/reviews', style: { color: 'inherit' } }, h('span', {}, 'Отзывы'), h('span'), h('b', {}, fmtNum(o.reviews))),
          h('a', { class: 'bar', href: '#/comments', style: { color: 'inherit' } }, h('span', {}, 'Комментарии'), h('span'), h('b', {}, fmtNum(o.comments))),
          h('a', { class: 'bar', href: '#/reports', style: { color: 'inherit' } }, h('span', {}, 'Жалобы'), h('span'), h('b', {}, fmtNum(o.open_reports))),
          h('a', { class: 'bar', href: '#/users', style: { color: 'inherit' } }, h('span', {}, 'Баны'), h('span'), h('b', {}, fmtNum(o.banned))))),
      h('div', { class: 'card span2' }, h('div', { class: 'head' }, h('h2', {}, 'Последние события')), timeline.length ? h('div', { class: 'timeline' }, timeline) : h('div', { class: 'empty' }, 'Пока тихо')),
    ),
  ];
}

// ---------- users ----------
function userStatus(u) {
  const banned = u.banned_until && new Date(u.banned_until) > new Date();
  return [
    banned ? pill(new Date(u.banned_until).getFullYear() > 9000 ? 'Бан навсегда' : `Бан до ${fmtDate(u.banned_until)}`, 'bad') : u.registered ? pill('Активен', 'ok') : pill('Гость', 'gray'),
    u.role === 'admin' ? pill('Админ') : null,
    u.hidden ? pill('Скрыт', 'warn') : null,
  ];
}
function banDialog(u) {
  let days = 7;
  const reason = h('textarea', { class: 'input', placeholder: 'Причина (видна в журнале)', style: { minHeight: '80px' } });
  const dayChips = h('div', { class: 'chips' });
  const drawChips = () => dayChips.replaceChildren(...[[1, '1 день'], [3, '3 дня'], [7, 'Неделя'], [30, 'Месяц'], [0, 'Навсегда']].map(([d, l]) => h('button', { class: `chip${days === d ? ' on' : ''}`, onclick: () => { days = d; drawChips(); } }, l)));
  drawChips();
  modal(`Заблокировать ${u.nickname || 'игрока'}`, h('div', { class: 'field', style: { gap: '14px' } },
    h('p', { class: 'muted', style: { margin: 0 } }, 'Игрок не сможет писать отзывы и комментарии, а из рейтингов он пропадёт. Играть сможет.'),
    field('Срок', dayChips), field('Причина', reason)), (close) => [
    h('button', { class: 'btn ghost', onclick: close }, 'Отмена'),
    h('button', { class: 'btn danger', onclick: () => { close(); act(() => rpc('admin_ban', { p_user: u.id, p_days: days, p_reason: reason.value.trim() }), 'Заблокирован'); } }, 'Заблокировать'),
  ]);
}
function editUser(u) {
  const nick = h('input', { class: 'input', value: u.nickname || '', maxlength: 24 });
  const coins = h('input', { class: 'input', type: 'number', value: 0, step: 10 });
  let resetAvatar = false;
  modal(`Игрок ${u.nickname || ''}`, h('div', { class: 'field', style: { gap: '14px' } },
    h('div', { class: 'who' }, avatar(u.avatar_url, u.nickname), h('div', {}, h('b', {}, u.nickname || '—'), h('div', { class: 'muted small' }, u.email || 'без почты'), h('div', { class: 'muted small' }, u.id))),
    h('div', { class: 'row' }, ...userStatus(u)),
    h('div', { class: 'row' }, field('Ник', nick), field(`Монеты: добавить или списать (сейчас ${fmtNum(u.coins)})`, coins)),
    switchEl(false, (v) => (resetAvatar = v), 'Сбросить аватар', 'Если картинка неприемлемая'),
    switchEl(u.role === 'admin', (v) => act(() => rpc('admin_set_role', { p_user: u.id, p_role: v ? 'admin' : 'user' }), v ? 'Теперь администратор' : 'Роль снята'), 'Администратор', 'Доступ к этой панели'),
  ), (close) => [
    h('button', { class: 'btn ghost', onclick: close }, 'Отмена'),
    h('button', { class: 'btn', onclick: () => {
      close();
      act(() => rpc('admin_edit_user', { p_user: u.id, p_nickname: nick.value.trim() !== (u.nickname || '') ? nick.value.trim() : null, p_reset_avatar: resetAvatar, p_coins: Number(coins.value) || 0 }), 'Сохранено');
    } }, 'Сохранить'),
  ]);
}
async function drawUsers() {
  const q = qs('all');
  const rows = await rpc('admin_users', { p_q: q.q, p_filter: q.filter, p_offset: q.offset, p_limit: PAGE });
  const total = rows[0]?.total ?? 0;
  return [
    pageTitle('Пользователи', 'Поиск, баны, роли и правка профиля'),
    h('div', { class: 'card' },
      h('div', { class: 'head' }, chips(q, { all: 'Все', registered: 'С аккаунтом', guests: 'Гости', banned: 'Заблокированные', hidden: 'Скрытые', admins: 'Админы' }), h('div', { class: 'spacer' }), searchBox(q, 'Ник, почта или id')),
      table(['Игрок', 'С нами с', 'Игры', 'Монеты', 'Отзывы', 'Статус', ''], rows.map((u) => {
        const banned = u.banned_until && new Date(u.banned_until) > new Date();
        return h('tr', {},
          h('td', {}, h('div', { class: 'who' }, avatar(u.avatar_url, u.nickname), h('div', {}, h('b', {}, u.nickname || '—'), h('div', { class: 'muted small' }, u.email || 'гость')))),
          h('td', {}, fmtDate(u.created_at)),
          h('td', {}, fmtNum(u.games), h('div', { class: 'muted small' }, u.last_game ? `последняя ${fmtDate(u.last_game)}` : '')),
          h('td', {}, fmtNum(u.coins), h('div', { class: 'muted small' }, `всего ${fmtNum(u.earned)}`)),
          h('td', {}, fmtNum(u.reviews)),
          h('td', {}, h('div', { class: 'row', style: { gap: '4px' } }, userStatus(u)), u.ban_reason ? h('div', { class: 'muted small' }, u.ban_reason) : null),
          h('td', {}, h('div', { class: 'actions' },
            h('button', { class: 'btn ghost sm', onclick: () => editUser(u) }, icon('edit'), 'Изменить'),
            u.id === state.me.id ? null : banned
              ? h('button', { class: 'btn ghost sm', onclick: () => act(() => rpc('admin_unban', { p_user: u.id }), 'Разблокирован') }, 'Разбанить')
              : h('button', { class: 'btn danger sm', onclick: () => banDialog(u) }, icon('ban'), 'Бан'))));
      }), 'Никого не нашли'),
      pager(q, total, rows.length)),
  ];
}

// ---------- reviews and comments ----------
const statusPill = (s, reports) => [s === 'hidden' ? pill('Скрыт', 'warn') : pill('Виден', 'ok'), reports ? pill(`Жалоб: ${reports}`, 'bad') : null];
function moderateButtons(kind, row, authorId, authorName) {
  return h('div', { class: 'actions' },
    row.status === 'hidden'
      ? h('button', { class: 'btn ghost sm', onclick: () => act(() => rpc('admin_moderate', { p_kind: kind, p_id: row.id, p_action: 'show' }), 'Показан') }, icon('eye'), 'Показать')
      : h('button', { class: 'btn ghost sm', onclick: () => act(() => rpc('admin_moderate', { p_kind: kind, p_id: row.id, p_action: 'hide' }), 'Скрыт') }, icon('eyeOff'), 'Скрыть'),
    h('button', { class: 'btn danger sm icon', title: 'Удалить', onclick: async () => { if (await confirmBox('Удалить навсегда?', kind === 'review' ? 'Отзыв и все комментарии к нему будут удалены без возможности вернуть.' : 'Комментарий будет удалён без возможности вернуть.', 'Удалить')) act(() => rpc('admin_moderate', { p_kind: kind, p_id: row.id, p_action: 'delete' }), 'Удалено'); } }, icon('trash')),
    authorId && authorId !== state.me.id ? h('button', { class: 'btn danger sm icon', title: 'Заблокировать автора', onclick: () => banDialog({ id: authorId, nickname: authorName }) }, icon('ban')) : null);
}
async function drawReviews() {
  const q = qs('all');
  const rows = await rpc('admin_reviews', { p_status: q.filter, p_q: q.q, p_offset: q.offset, p_limit: PAGE });
  const total = rows[0]?.total ?? 0;
  return [
    pageTitle('Отзывы', 'Скрытые отзывы видит только автор'),
    h('div', { class: 'card' },
      h('div', { class: 'head' }, chips(q, { all: 'Все', reported: 'С жалобами', visible: 'Видимые', hidden: 'Скрытые' }), h('div', { class: 'spacer' }), searchBox(q, 'Текст, фильм или автор')),
      table(['Фильм', 'Автор', 'Отзыв', 'Реакции', 'Статус', ''], rows.map((r) => h('tr', {},
        h('td', {}, h('div', { class: 'who', style: { minWidth: '180px' } }, posterUrl(r.poster) ? h('img', { class: 'poster', src: posterUrl(r.poster), alt: '' }) : h('div', { class: 'poster' }), h('div', {}, h('b', {}, r.title), h('div', { class: 'muted small' }, r.kind === 'tv' ? 'Сериал' : 'Фильм', ' · ', fmtDate(r.created_at))))),
        h('td', {}, r.nickname),
        h('td', {}, h('div', {}, r.stars ? '★'.repeat(r.stars) : '', r.spoiler ? [' ', pill('Спойлеры', 'warn')] : null), h('div', { class: 'body-text clamp', title: r.body }, r.body)),
        h('td', {}, `♥ ${r.likes} · 💬 ${r.comments}`),
        h('td', {}, h('div', { class: 'row', style: { gap: '4px' } }, statusPill(r.status, r.reports))),
        h('td', {}, moderateButtons('review', r, r.user_id, r.nickname)))), 'Отзывов нет'),
      pager(q, total, rows.length)),
  ];
}
async function drawComments() {
  const q = qs('all');
  const rows = await rpc('admin_comments', { p_status: q.filter, p_q: q.q, p_offset: q.offset, p_limit: PAGE });
  const total = rows[0]?.total ?? 0;
  return [
    pageTitle('Комментарии', 'Комментарии к отзывам'),
    h('div', { class: 'card' },
      h('div', { class: 'head' }, chips(q, { all: 'Все', reported: 'С жалобами', visible: 'Видимые', hidden: 'Скрытые' }), h('div', { class: 'spacer' }), searchBox(q, 'Текст или автор')),
      table(['Автор', 'Комментарий', 'К отзыву на', 'Лайки', 'Статус', ''], rows.map((c) => h('tr', {},
        h('td', {}, h('b', {}, c.nickname), h('div', { class: 'muted small' }, fmtTime(c.created_at))),
        h('td', {}, h('div', { class: 'body-text clamp', title: c.body }, c.body)),
        h('td', {}, c.film),
        h('td', {}, `♥ ${c.likes}`),
        h('td', {}, h('div', { class: 'row', style: { gap: '4px' } }, statusPill(c.status, c.reports))),
        h('td', {}, moderateButtons('comment', c, c.user_id, c.nickname)))), 'Комментариев нет'),
      pager(q, total, rows.length)),
  ];
}

// ---------- reports ----------
async function drawReports() {
  const q = qs('open');
  const rows = await rpc('admin_reports', { p_open: q.filter === 'open', p_offset: q.offset, p_limit: PAGE });
  const total = rows[0]?.total ?? 0;
  const kindName = { review: 'Отзыв', comment: 'Комментарий', user: 'Игрок', profile: 'Игрок' };
  return [
    pageTitle('Жалобы', 'Скрытие или удаление закрывает все жалобы на это'),
    h('div', { class: 'card' },
      h('div', { class: 'head' }, chips(q, { open: 'Открытые', done: 'Закрытые' })),
      table(['Что', 'Содержимое', 'Автор', 'Причина', 'Пожаловался', ''], rows.map((x) => {
        const content = x.target_kind === 'review' || x.target_kind === 'comment';
        return h('tr', {},
          h('td', {}, pill(kindName[x.target_kind] || x.target_kind, 'gray'), h('div', { class: 'muted small' }, fmtTime(x.created_at))),
          h('td', {}, h('div', { class: 'body-text clamp' }, x.preview || h('span', { class: 'muted' }, 'уже удалено'))),
          h('td', {}, x.author || '—'),
          h('td', {}, REASONS[x.reason] || x.reason || '—'),
          h('td', {}, x.reporter || '—'),
          h('td', {}, x.resolved_at ? h('span', { class: 'muted small' }, `закрыта ${fmtTime(x.resolved_at)}`) : h('div', { class: 'actions' },
            content && x.preview ? h('button', { class: 'btn ghost sm', onclick: () => act(() => rpc('admin_moderate', { p_kind: x.target_kind, p_id: x.target_id, p_action: 'hide' }), 'Скрыто') }, icon('eyeOff'), 'Скрыть') : null,
            content && x.preview ? h('button', { class: 'btn danger sm icon', title: 'Удалить', onclick: async () => { if (await confirmBox('Удалить навсегда?', 'Это нельзя будет вернуть.', 'Удалить')) act(() => rpc('admin_moderate', { p_kind: x.target_kind, p_id: x.target_id, p_action: 'delete' }), 'Удалено'); } }, icon('trash')) : null,
            x.author_id && x.author_id !== state.me.id ? h('button', { class: 'btn danger sm icon', title: 'Заблокировать автора', onclick: () => banDialog({ id: x.author_id, nickname: x.author }) }, icon('ban')) : null,
            h('button', { class: 'btn ghost sm', onclick: () => act(() => rpc('admin_resolve_report', { p_id: x.id }), 'Жалоба отклонена') }, icon('check'), 'Отклонить'))));
      }), q.filter === 'open' ? 'Открытых жалоб нет 🎉' : 'Пусто'),
      pager(q, total, rows.length)),
  ];
}

// ---------- push ----------
async function sendPush({ title, body, url, users }) {
  const { data } = await sb.auth.getSession();
  const res = await fetch(`${SUPABASE_URL}/functions/v1/notify`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${data.session?.access_token}`, apikey: SUPABASE_ANON },
    body: JSON.stringify({ type: 'news', title, body, url, users }),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out.error || `HTTP ${res.status}`);
  return out;
}
function drawPush() {
  const title = {};
  const body = {};
  const url = h('input', { class: 'input', placeholder: '/modes, /feed, /article/team-… или https://…' });
  const users = h('input', { class: 'input', placeholder: 'Пусто: всем игрокам. Или id игроков через запятую' });
  const btn = h('button', { class: 'btn', onclick: async () => {
    const t = cleanMap(title);
    if (!t.en && !t.ru) return toast('Нужен заголовок хотя бы на английском или русском', true);
    const list = users.value.split(/[\s,]+/).filter(Boolean);
    const ok = await confirmBox('Отправить уведомление?', list.length ? `Получат игроков: ${list.length}.` : 'Уведомление получат все игроки, отменить отправку будет нельзя.', 'Отправить', false);
    if (!ok) return;
    btn.disabled = true;
    try {
      const r = await sendPush({ title: t, body: cleanMap(body), url: url.value.trim() || undefined, users: list.length ? list : undefined });
      toast(`Отправлено: ${fmtNum(r.users)} игрокам`);
    } catch (e) {
      toast(errorText(e), true);
    } finally {
      btn.disabled = false;
    }
  } }, icon('send'), 'Отправить');
  return [
    pageTitle('Уведомления', 'Пуш на телефон и запись во входящих приложения'),
    h('div', { class: 'grid g2' },
      h('div', { class: 'card field', style: { gap: '16px' } },
        h('p', { class: 'muted', style: { margin: 0 } }, 'Каждый игрок увидит текст на своём языке; если перевода нет, на английском.'),
        field('Заголовок', langFields(title, { placeholder: 'Новый режим уже в игре!' })),
        field('Текст', langFields(body, { multiline: true, placeholder: 'Пара строк о том, что нового' })),
        field('Куда ведёт нажатие', url),
        field('Кому', users),
        h('div', { class: 'row' }, btn)),
      h('div', { class: 'card' }, h('div', { class: 'head' }, h('h2', {}, 'Подсказки')),
        h('div', { class: 'bars muted' },
          h('div', {}, 'Новость из раздела «Новости» удобнее отправить галочкой «Отправить пуш» прямо при публикации: ссылка на статью подставится сама.'),
          h('div', {}, 'Пути внутри приложения: /modes — режимы, /feed — лента, /friends — друзья, /diary — дневник, /premieres — премьеры, /game/weekly — турнир недели.'),
          h('div', {}, 'Не отправляй больше одного общего уведомления в день: люди отключают пуши.')))),
  ];
}

// ---------- news ----------
function newsEditor(n) {
  const team = !n || n.team;
  const v = { lang: n?.lang || 'all', pinned: Boolean(n?.pinned), hidden: Boolean(n?.hidden), push: false };
  const title = h('input', { class: 'input', value: n?.title || '', maxlength: 200 });
  const summary = h('textarea', { class: 'input', style: { minHeight: '70px' } }); summary.value = n?.summary || '';
  const body = h('textarea', { class: 'input', style: { minHeight: '200px' } }); body.value = n?.body || '';
  const image = h('input', { class: 'input', value: n?.image || '', placeholder: 'https://… (картинка 16:9)' });
  const link = h('input', { class: 'input', value: n?.url || '', placeholder: 'Необязательно: ссылка на источник' });
  const lang = h('select', { class: 'input', onchange: (e) => (v.lang = e.target.value) }, Object.entries(LANG_NAMES).map(([k, l]) => h('option', { value: k, selected: k === v.lang }, l)));
  const when = h('input', { class: 'input', type: 'datetime-local' });
  const d = n?.published_at ? new Date(n.published_at) : new Date();
  when.value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  modal(n ? (team ? 'Публикация' : 'Новость из ленты') : 'Новая публикация', h('div', { class: 'field', style: { gap: '14px' } },
    team ? [
      h('div', { class: 'row' }, field('Язык', lang), field('Дата публикации', when)),
      field('Заголовок', title),
      field('Подзаголовок', summary),
      field('Текст', body),
      h('div', { class: 'row' }, field('Картинка', image), field('Ссылка', link)),
    ] : [h('b', {}, n.title), h('div', { class: 'muted' }, n.source, ' · ', fmtTime(n.published_at)), n.url ? h('a', { href: n.url, target: '_blank', rel: 'noopener' }, 'Открыть источник') : null],
    h('div', { class: 'toggles' },
      switchEl(v.pinned, (x) => (v.pinned = x), 'Закрепить', 'Будет первой в ленте'),
      switchEl(v.hidden, (x) => (v.hidden = x), 'Скрыть', 'Не показывать в приложении'),
      team && !n ? switchEl(false, (x) => (v.push = x), 'Отправить пуш', 'Всем игрокам, со ссылкой на статью') : null)), (close) => [
    h('button', { class: 'btn ghost', onclick: close }, 'Отмена'),
    h('button', { class: 'btn', onclick: async () => {
      if (team && !title.value.trim()) return toast('Заполни заголовок', true);
      close();
      await act(async () => {
        const id = await rpc('admin_save_news', {
          p_id: n?.id || '', p_lang: v.lang, p_title: team ? title.value : n.title, p_summary: team ? summary.value : null, p_body: team ? body.value : null,
          p_image: team ? image.value : null, p_url: team ? link.value : null, p_pinned: v.pinned, p_hidden: v.hidden,
          p_published_at: team && when.value ? new Date(when.value).toISOString() : null,
        });
        if (v.push && !v.hidden) {
          const key = v.lang === 'all' ? 'en' : v.lang;
          const r = await sendPush({ title: { [key]: title.value.trim() }, body: summary.value.trim() ? { [key]: summary.value.trim() } : {}, url: `/article/${id}` });
          toast(`Пуш отправлен: ${fmtNum(r.users)}`);
        }
      }, n ? 'Сохранено' : 'Опубликовано');
    } }, n ? 'Сохранить' : 'Опубликовать'),
  ]);
}
async function drawNews() {
  const q = qs('team');
  const rows = await rpc('admin_news', { p_source: q.filter, p_offset: q.offset, p_limit: PAGE });
  const total = rows[0]?.total ?? 0;
  return [
    pageTitle('Новости', 'Свои публикации и заголовки из лент', h('button', { class: 'btn', onclick: () => newsEditor(null) }, icon('plus'), 'Новая публикация')),
    h('div', { class: 'card' },
      h('div', { class: 'head' }, chips(q, { team: 'Наши', feeds: 'Из лент', all: 'Все' })),
      table(['Новость', 'Язык', 'Источник', 'Дата', 'Статус', ''], rows.map((n) => h('tr', {},
        h('td', {}, h('div', { class: 'who', style: { minWidth: '260px' } }, n.image ? h('img', { class: 'poster', src: n.image, alt: '', style: { width: '64px', height: '40px' } }) : null, h('div', {}, h('b', { class: 'clamp' }, n.title), n.summary ? h('div', { class: 'muted small clamp' }, n.summary) : null))),
        h('td', {}, LANG_NAMES[n.lang] || n.lang),
        h('td', {}, n.source),
        h('td', {}, fmtTime(n.published_at)),
        h('td', {}, h('div', { class: 'row', style: { gap: '4px' } }, n.hidden ? pill('Скрыта', 'warn') : pill('Видна', 'ok'), n.pinned ? pill('Закреп') : null)),
        h('td', {}, h('div', { class: 'actions' },
          h('button', { class: 'btn ghost sm', onclick: () => newsEditor(n) }, icon('edit'), n.team ? 'Изменить' : 'Настроить'),
          n.url ? h('a', { class: 'btn ghost sm icon', href: n.url, target: '_blank', rel: 'noopener', title: 'Открыть' }, icon('external')) : null,
          h('button', { class: 'btn danger sm icon', title: n.team ? 'Удалить' : 'Скрыть', onclick: async () => { if (await confirmBox(n.team ? 'Удалить публикацию?' : 'Скрыть новость?', n.team ? 'Публикация пропадёт из приложения навсегда.' : 'Новость из ленты будет скрыта.', n.team ? 'Удалить' : 'Скрыть')) act(() => rpc('admin_delete_news', { p_id: n.id }), 'Готово'); } }, icon('trash')))))), q.filter === 'team' ? 'Своих публикаций пока нет' : 'Пусто'),
      pager(q, total, rows.length)),
  ];
}

// ---------- app config ----------
async function drawApp() {
  const { data, error } = await sb.from('app_config').select('key, value');
  if (error) throw error;
  const cfg = Object.fromEntries((data || []).map((r) => [r.key, r.value]));
  const hiddenModes = new Set(Array.isArray(cfg.hidden_modes) ? cfg.hidden_modes : []);
  const hiddenBlocks = new Set(Array.isArray(cfg.hidden_blocks) ? cfg.hidden_blocks : []);
  const ann = cfg.announcement && cfg.announcement.text ? cfg.announcement : null;
  const annText = { ...(ann?.text || {}) };
  const annUrl = h('input', { class: 'input', value: ann?.url || '', placeholder: 'Необязательно: /modes или https://…' });
  let tone = ann?.tone || 'info';
  const toneChips = h('div', { class: 'chips' });
  const drawTone = () => toneChips.replaceChildren(...[['info', 'Синяя'], ['success', 'Зелёная'], ['warning', 'Жёлтая']].map(([k, l]) => h('button', { class: `chip${tone === k ? ' on' : ''}`, onclick: () => { tone = k; drawTone(); } }, l)));
  drawTone();
  const saveSet = (key, set) => rpc('admin_set_config', { p_key: key, p_value: [...set] }).then(() => toast('Сохранено, игроки увидят в течение 5 минут')).catch((e) => toast(errorText(e), true));
  const playable = Object.keys(MODES).filter((m) => m !== 'logo');
  return [
    pageTitle('Приложение', 'Что видят игроки. Изменения доходят до приложения в течение 5 минут'),
    h('div', { class: 'card' }, h('div', { class: 'head' }, h('h2', {}, 'Объявление на главной'), h('div', { class: 'spacer' }), ann ? pill('Показывается', 'ok') : pill('Выключено', 'gray')),
      h('div', { class: 'field', style: { gap: '14px' } },
        langFields(annText, { placeholder: 'Например: «Сегодня ночью технические работы»' }),
        h('div', { class: 'row' }, field('Ссылка', annUrl), field('Цвет', toneChips)),
        h('div', { class: 'row' },
          h('button', { class: 'btn', onclick: () => {
            const text = cleanMap(annText);
            if (!Object.keys(text).length) return toast('Нужен текст хотя бы на одном языке', true);
            act(() => rpc('admin_set_config', { p_key: 'announcement', p_value: { id: Date.now().toString(36), text, url: annUrl.value.trim() || null, tone } }), 'Объявление опубликовано');
          } }, icon('megaphone'), ann ? 'Обновить и показать снова' : 'Показать'),
          ann ? h('button', { class: 'btn ghost', onclick: () => act(() => rpc('admin_set_config', { p_key: 'announcement', p_value: {} }), 'Объявление снято') }, 'Убрать') : null),
        h('p', { class: 'muted small', style: { margin: 0 } }, 'Игрок может закрыть объявление; после «Обновить» оно появится снова у всех.'))),
    h('div', { class: 'card' }, h('div', { class: 'head' }, h('h2', {}, 'Блоки главного экрана'), h('div', { class: 'spacer' }), h('span', { class: 'muted' }, 'Выключенный блок скрыт у всех')),
      h('div', { class: 'toggles' }, Object.entries(BLOCKS).map(([k, [name, sub]]) => switchEl(!hiddenBlocks.has(k), (on) => { if (on) hiddenBlocks.delete(k); else hiddenBlocks.add(k); saveSet('hidden_blocks', hiddenBlocks); }, name, sub)))),
    h('div', { class: 'card' }, h('div', { class: 'head' }, h('h2', {}, 'Режимы игры'), h('div', { class: 'spacer' }), h('span', { class: 'muted' }, 'Выключенный режим пропадает из списков, а начать его нельзя')),
      h('div', { class: 'toggles' }, playable.map((k) => switchEl(!hiddenModes.has(k), (on) => { if (on) hiddenModes.delete(k); else hiddenModes.add(k); saveSet('hidden_modes', hiddenModes); }, MODES[k], k)))),
  ];
}

// ---------- weekly themes ----------
const mondayOf = (d) => {
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7));
  return x.toISOString().slice(0, 10);
};
function themeEditor(t) {
  const title = { ...(t?.title || {}) };
  const subtitle = { ...(t?.subtitle || {}) };
  const genres = new Set(t?.genres || []);
  let decade = t?.decade ?? null;
  let content = t?.content || 'movie';
  const week = h('input', { class: 'input', type: 'date', value: t?.week_start || mondayOf(new Date(Date.now() + 7 * 864e5)) });
  const image = h('input', { class: 'input', value: t?.image || '', placeholder: 'Необязательно: https://…' });
  const genreChips = h('div', { class: 'chips' });
  const drawGenres = () => genreChips.replaceChildren(...Object.entries(GENRES).map(([k, l]) => h('button', { class: `chip${genres.has(k) ? ' on' : ''}`, onclick: () => { if (genres.has(k)) genres.delete(k); else genres.add(k); drawGenres(); } }, l)));
  drawGenres();
  const decadeSel = h('select', { class: 'input', onchange: (e) => (decade = e.target.value ? Number(e.target.value) : null) },
    h('option', { value: '' }, 'Любое'), [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].map((d) => h('option', { value: d, selected: d === decade }, `${d}-е`)));
  const contentSel = h('select', { class: 'input', onchange: (e) => (content = e.target.value) }, Object.entries(CONTENT).map(([k, l]) => h('option', { value: k, selected: k === content }, l)));
  modal(t ? 'Тема недели' : 'Новая тема недели', h('div', { class: 'field', style: { gap: '14px' } },
    h('p', { class: 'muted', style: { margin: 0 } }, 'Неделя начинается в понедельник. Вопросы турнира этой недели будут из выбранных жанров, десятилетия и типа.'),
    h('div', { class: 'row' }, field('Неделя (любой её день)', week), field('Что показывать', contentSel), field('Десятилетие', decadeSel)),
    field('Название', langFields(title, { placeholder: 'Неделя ужасов' })),
    field('Подзаголовок', langFields(subtitle, { placeholder: 'Необязательно' })),
    field('Жанры', genreChips),
    field('Картинка', image)), (close) => [
    h('button', { class: 'btn ghost', onclick: close }, 'Отмена'),
    h('button', { class: 'btn', onclick: () => {
      const tt = cleanMap(title);
      if (!tt.en && !tt.ru) return toast('Нужно название на английском или русском', true);
      if (!week.value) return toast('Выбери неделю', true);
      close();
      act(async () => {
        if (t && t.week_start !== mondayOf(new Date(week.value))) await rpc('admin_delete_theme', { p_week: t.week_start });
        await rpc('admin_save_theme', { p_week: week.value, p_title: tt, p_subtitle: cleanMap(subtitle), p_genres: [...genres], p_decade: decade, p_content: content, p_image: image.value.trim() });
      }, 'Тема сохранена');
    } }, 'Сохранить'),
  ]);
}
async function drawThemes() {
  const { data, error } = await sb.from('week_themes').select('*').order('week_start', { ascending: false }).limit(60);
  if (error) throw error;
  const thisWeek = mondayOf(new Date());
  return [
    pageTitle('Темы недели', 'Если на неделю тема не задана, приложение выбирает её само из 13 готовых', h('button', { class: 'btn', onclick: () => themeEditor(null) }, icon('plus'), 'Новая тема')),
    h('div', { class: 'card' },
      table(['Неделя', 'Название', 'Жанры', 'Десятилетие', 'Тип', ''], (data || []).map((t) => h('tr', {},
        h('td', {}, fmtDate(t.week_start), ' ', t.week_start === thisWeek ? pill('Сейчас', 'ok') : t.week_start > thisWeek ? pill('Скоро') : pill('Прошла', 'gray')),
        h('td', {}, h('b', {}, t.title?.ru || t.title?.en || '—'), t.title?.en && t.title?.ru ? h('div', { class: 'muted small' }, t.title.en) : null),
        h('td', {}, (t.genres || []).map((g) => GENRES[g] || g).join(', ') || '—'),
        h('td', {}, t.decade ? `${t.decade}-е` : '—'),
        h('td', {}, CONTENT[t.content] || t.content),
        h('td', {}, h('div', { class: 'actions' },
          h('button', { class: 'btn ghost sm', onclick: () => themeEditor(t) }, icon('edit'), 'Изменить'),
          h('button', { class: 'btn danger sm icon', title: 'Удалить', onclick: async () => { if (await confirmBox('Удалить тему?', 'На эту неделю тема будет выбрана автоматически.', 'Удалить')) act(() => rpc('admin_delete_theme', { p_week: t.week_start }), 'Удалено'); } }, icon('trash')))))), 'Своих тем пока нет')),
  ];
}

sb.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') drawSignIn();
});
boot();
