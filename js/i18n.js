// Lingua dell'interfaccia.
// Le frasi italiane fanno da chiave: in italiano non si traduce niente, per le altre lingue
// js/i18n-data.js ha I18N_DATA[frase italiana] = [en, es, fr, de, pt, ja, zh, ko, ru].
// Lingua predefinita: quella del dispositivo (navigator.languages) se c'è, altrimenti inglese.
// La scelta fatta nelle impostazioni (localStorage mr.lang) vince sempre.
'use strict';

const LANGS = [
  ['it', 'Italiano'], ['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'],
  ['pt', 'Português'], ['ja', '日本語'], ['zh', '中文（简体）'], ['ko', '한국어'], ['ru', 'Русский'],
];
const LANG_KEY = 'mr.lang';
const LANG_COLS = ['en', 'es', 'fr', 'de', 'pt', 'ja', 'zh', 'ko', 'ru'];
const LANG_PICK = (() => { try { return localStorage.getItem(LANG_KEY) || 'auto'; } catch { return 'auto'; } })();
function deviceLang() {
  const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
  for (const l of list) {
    const b = String(l || '').toLowerCase().split(/[-_]/)[0];
    if (LANGS.some(x => x[0] === b)) return b;
  }
  return 'en';
}
const LANG = LANGS.some(x => x[0] === LANG_PICK) ? LANG_PICK : deviceLang();
const LANG_I = LANG_COLS.indexOf(LANG);

// T('Pagina {n}', {n: 3}) -> la frase nella lingua scelta, con i valori al posto di {…}
function T(s, v) {
  let r = s;
  if (LANG_I >= 0) {
    const e = I18N_DATA[s];
    if (e && e[LANG_I]) r = e[LANG_I];
    else if (window.__i18nMiss) window.__i18nMiss.add(s);
  }
  return v ? r.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)) : r;
}

// traduce la pagina: testi, title/aria-label/placeholder, e gli elementi data-t (frasi con dentro grassetti o icone)
const i18nKey = s => s.replace(/\s+/g, ' ').trim();
function translateDom(root) {
  if (LANG_I < 0) return;
  root.querySelectorAll('[data-t]').forEach(e => { e.innerHTML = T(i18nKey(e.innerHTML)); });
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => n.parentElement && n.parentElement.closest('[data-t], script, style, svg') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  for (let n; (n = w.nextNode());) {
    const m = n.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!m[2]) continue;
    const t = T(i18nKey(m[2]));
    if (t !== i18nKey(m[2])) n.nodeValue = m[1] + t + m[3];
  }
  for (const a of ['title', 'aria-label', 'placeholder', 'data-empty', 'data-pull']) {
    root.querySelectorAll(`[${a}]`).forEach(e => { const v = e.getAttribute(a); if (v) e.setAttribute(a, T(i18nKey(v))); });
  }
}

document.documentElement.lang = LANG;
translateDom(document.body);
