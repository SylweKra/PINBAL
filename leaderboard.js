/* leaderboard.js — Classifica globale condivisa (backend Supabase, API REST)
 * ---------------------------------------------------------------------------
 * Il sito resta STATICO su Render: il browser chiama direttamente Supabase via
 * HTTPS. Non serve alcun server Node.
 *
 * COME CONFIGURARE (una volta sola):
 *   1. Crea un progetto gratuito su https://supabase.com
 *   2. Apri "Project Settings" → "API":
 *        - "Project URL"      -> incollalo in SUPABASE_URL
 *        - "anon public" key  -> incollala in SUPABASE_ANON_KEY
 *   3. Nel "SQL Editor" esegui lo script della tabella (vedi LEADERBOARD-SETUP.md)
 *
 * La anon key è PUBBLICA e va bene esporla: la tabella è protetta da RLS
 * (solo SELECT + INSERT consentiti agli anonimi, nessuna modifica/cancellazione).
 * ------------------------------------------------------------------------- */
(function (global) {
  'use strict';

  /* =====================================================================
     CONFIGURAZIONE — MODIFICA SOLO QUESTE DUE RIGHE
     ===================================================================== */
  const SUPABASE_URL = 'https://sariwrbtyuwespohtimj.supabase.co/rest/v1/leaderboard';
  const SUPABASE_ANON_KEY = 'sb_publishable_BtY3mz8zRl0ObZ9xsGnnqw_CKRamtvZ';

  const TABLE = 'leaderboard';
  const NAME_STORAGE_KEY = 'pinball_lb_name_v1';
  const MAX_NAME = 16;
  const TOP_LIMIT = 25;

  /* ----------------------------- helper ---------------------------------- */

  function isConfigured() {
    return !!SUPABASE_URL && !!SUPABASE_ANON_KEY &&
      !/IL-TUO-PROGETTO/.test(SUPABASE_URL) &&
      !/INCOLLA-QUI/.test(SUPABASE_ANON_KEY);
  }

  function apiHeaders(extra) {
    return Object.assign({
      apikey: SUPABASE_ANON_KEY,
      Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
      'Content-Type': 'application/json'
    }, extra || {});
  }

  function baseUrl() {
    return SUPABASE_URL.replace(/\/+$/, '');
  }

  // Rimuove caratteri pericolosi/HTML e limita la lunghezza del nome.
  function sanitizeName(raw) {
    return String(raw == null ? '' : raw)
      .replace(/[<>&"'`]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, MAX_NAME);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function tr(s, ...args) {
    if (global.tr) return global.tr(s, ...args);
    return String(s).replace(/\{(\d+)\}/g, function (m, i) {
      return args[Number(i)] === undefined ? m : String(args[Number(i)]);
    });
  }

  function diffLabel(d) {
    const map = { easy: 'FACILE', medium: 'MEDIA', hard: 'DIFFICILE' };
    const it = map[d] || '';
    return it ? tr(it) : '';
  }

  function getSavedName() {
    try { return localStorage.getItem(NAME_STORAGE_KEY) || ''; } catch (e) { return ''; }
  }
  function saveName(name) {
    try { localStorage.setItem(NAME_STORAGE_KEY, name); } catch (e) {}
  }

  /* ------------------------------ API ------------------------------------ */

  // Ritorna { ok, rows, error }
  async function fetchTop(limit) {
    if (!isConfigured()) return { ok: false, error: 'not-configured', rows: [] };
    const url = baseUrl() + '/rest/v1/' + TABLE +
      '?select=name,score,ante,difficulty,created_at' +
      '&order=score.desc&limit=' + (limit || TOP_LIMIT);
    try {
      const res = await fetch(url, { headers: apiHeaders() });
      if (!res.ok) return { ok: false, error: 'http-' + res.status, rows: [] };
      const rows = await res.json();
      return { ok: true, rows: Array.isArray(rows) ? rows : [] };
    } catch (e) {
      return { ok: false, error: 'network', rows: [] };
    }
  }

  // Ritorna { ok, error? }
  async function submit(entry) {
    if (!isConfigured()) return { ok: false, error: 'not-configured' };
    const name = sanitizeName(entry && entry.name);
    const score = Math.max(0, Math.floor(Number(entry && entry.score) || 0));
    if (name.length < 2) return { ok: false, error: 'name' };
    if (score <= 0) return { ok: false, error: 'score' };

    const body = {
      name: name,
      score: score,
      ante: Math.max(0, Math.floor(Number(entry.ante) || 0)),
      difficulty: String(entry.difficulty || '').slice(0, 12),
      spheres: Math.max(0, Math.floor(Number(entry.spheres) || 0)),
      money: Math.max(0, Math.floor(Number(entry.money) || 0)),
      crowns: Math.max(0, Math.floor(Number(entry.crowns) || 0))
    };

    try {
      const res = await fetch(baseUrl() + '/rest/v1/' + TABLE, {
        method: 'POST',
        headers: apiHeaders({ Prefer: 'return=minimal' }),
        body: JSON.stringify(body)
      });
      if (!res.ok) return { ok: false, error: 'http-' + res.status };
      saveName(name);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: 'network' };
    }
  }

  /* --------------------------- UI (montaggio) ---------------------------- */

  // Monta il pannello "CLASSIFICA GLOBALE" dentro `container`.
  // ctx = { score, ante, difficulty, spheres, money, crowns }
  function mount(container, ctx) {
    if (!container) return;
    ctx = ctx || {};
    const score = Math.max(0, Math.floor(Number(ctx.score) || 0));

    container.classList.remove('hidden');
    container.innerHTML = '';

    const wrap = document.createElement('div');
    wrap.className = 'w-full';

    const head = document.createElement('div');
    head.className = 'flex items-center justify-between gap-2 pb-2 border-b border-[#24201b]';
    head.innerHTML =
      '<span class="font-yellow-legible text-sm sm:text-base text-[#fde047]">' + esc(tr('CLASSIFICA GLOBALE')) + '</span>' +
      '<span class="font-pixel text-[11px] text-[#8ab8de]" data-lb-count></span>';

    const myScore = document.createElement('div');
    myScore.className = 'mt-2 font-pixel text-xs sm:text-sm text-[#968e82]';
    myScore.textContent = tr('IL TUO RECORD: {0} PT', score.toLocaleString('it-IT'));

    const form = document.createElement('div');
    form.className = 'mt-2 flex gap-2';

    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = MAX_NAME;
    input.value = getSavedName();
    input.placeholder = tr('IL TUO NOME');
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.className = 'flex-1 min-w-0 bg-[#0b0a09] border border-[#2e2a24] px-2.5 py-2 font-pixel text-xs sm:text-sm text-[#e0d8cc] placeholder-[#5d5750] focus:outline-none focus:border-[#fde047]';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-grit px-3 py-2 font-arcade font-bold text-xs tracking-wider whitespace-nowrap';
    btn.textContent = tr('PUBBLICA');

    form.appendChild(input);
    form.appendChild(btn);

    const status = document.createElement('div');
    status.className = 'mt-1.5 font-pixel text-[11px] text-[#968e82] min-h-[1em]';

    const list = document.createElement('div');
    list.className = 'mt-2 flex flex-col gap-1 max-h-56 overflow-y-auto pr-1';

    wrap.appendChild(head);
    wrap.appendChild(myScore);
    wrap.appendChild(form);
    wrap.appendChild(status);
    wrap.appendChild(list);
    container.appendChild(wrap);

    async function loadList() {
      if (!isConfigured()) {
        status.textContent = tr('Classifica non ancora configurata.');
        btn.disabled = true;
        list.innerHTML = '';
        return;
      }
      list.innerHTML = '<div class="font-pixel text-[11px] text-[#5d5750] py-1">' + esc(tr('Caricamento classifica…')) + '</div>';
      const res = await fetchTop(TOP_LIMIT);

      if (!res.ok) {
        list.innerHTML = '';
        const d = document.createElement('div');
        d.className = 'font-pixel text-[11px] text-[#c96969] py-1';
        d.textContent = tr('Errore di connessione.');
        list.appendChild(d);
        return;
      }

      const countEl = head.querySelector('[data-lb-count]');
      if (countEl) countEl.textContent = 'TOP ' + res.rows.length;

      if (!res.rows.length) {
        list.innerHTML = '';
        const d = document.createElement('div');
        d.className = 'font-pixel text-[11px] text-[#5d5750] py-1';
        d.textContent = tr('Nessun record ancora. Sii il primo!');
        list.appendChild(d);
        return;
      }

      list.innerHTML = res.rows.map(function (row, i) {
        const name = esc(sanitizeName(row.name) || '—');
        const sc = Math.max(0, Math.floor(Number(row.score) || 0));
        const dl = diffLabel(row.difficulty);
        return '<div class="flex items-center gap-2 bg-[#100f0d] px-2 py-1 border border-[#221f1a]">' +
          '<span class="font-pixel text-[11px] text-[#857d70] w-7 shrink-0">#' + (i + 1) + '</span>' +
          '<span class="font-pixel text-xs text-[#e0d8cc] flex-1 truncate">' + name + '</span>' +
          (dl ? '<span class="font-pixel text-[10px] text-[#8ab8de] shrink-0">' + esc(dl) + '</span>' : '') +
          '<span class="font-yellow-legible text-xs text-[#fde047] shrink-0">' + sc.toLocaleString('it-IT') + ' PT</span>' +
          '</div>';
      }).join('');
    }

    async function doSubmit() {
      const name = sanitizeName(input.value);
      if (name.length < 2) {
        status.textContent = tr('Inserisci un nome (2-16 caratteri).');
        return;
      }
      btn.disabled = true;
      status.textContent = tr('Invio in corso…');
      const r = await submit({
        name: name,
        score: score,
        ante: ctx.ante,
        difficulty: ctx.difficulty,
        spheres: ctx.spheres,
        money: ctx.money,
        crowns: ctx.crowns
      });
      if (r.ok) {
        input.readOnly = true;
        status.textContent = tr('Record pubblicato! Grazie {0}.', name);
        await loadList();
      } else {
        btn.disabled = false;
        if (r.error === 'not-configured') status.textContent = tr('Classifica non ancora configurata.');
        else if (r.error === 'name') status.textContent = tr('Inserisci un nome (2-16 caratteri).');
        else status.textContent = tr('Errore di connessione. Riprova.');
      }
    }

    btn.addEventListener('click', doSubmit);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        doSubmit();
      }
    });

    loadList();
  }

  global.PinballLeaderboard = {
    isConfigured: isConfigured,
    fetchTop: fetchTop,
    submit: submit,
    mount: mount,
    sanitizeName: sanitizeName,
    getSavedName: getSavedName
  };
})(window);
