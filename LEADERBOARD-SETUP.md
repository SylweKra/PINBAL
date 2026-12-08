# 🏆 Classifica Globale Condivisa — Setup (Supabase)

Questa guida spiega come attivare la **classifica globale**: i giocatori pubblicano
il proprio nome + record a fine run e **tutti** lo vedono, anche dal sito statico su Render.

> Il sito resta **statico**: il browser chiama Supabase via HTTPS. Non serve alcun server Node.

---

## 1. Crea il progetto Supabase (gratuito)

1. Vai su <https://supabase.com> → **Start your project** → crea un account/progetto.
2. Attendi la creazione del database (circa 1 minuto).

---

## 2. Crea la tabella `leaderboard`

Nel progetto Supabase apri **SQL Editor** → **New query**, incolla ed esegui:

```sql
-- Tabella della classifica globale
create table if not exists public.leaderboard (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 16),
  score bigint not null check (score >= 0),
  ante integer,
  difficulty text,
  spheres integer,
  money integer,
  crowns integer,
  created_at timestamptz not null default now()
);

-- Indice per ordinare velocemente per punteggio
create index if not exists leaderboard_score_idx on public.leaderboard (score desc);

-- Sicurezza a livello di riga (RLS): obbligatoria
alter table public.leaderboard enable row level security;

-- Chiunque (anonimo) può LEGGERE la classifica
drop policy if exists "public read leaderboard" on public.leaderboard;
create policy "public read leaderboard"
  on public.leaderboard for select
  using (true);

-- Chiunque (anonimo) può INSERIRE un record (con validazione base)
drop policy if exists "public insert leaderboard" on public.leaderboard;
create policy "public insert leaderboard"
  on public.leaderboard for insert
  with check (
    char_length(name) between 1 and 16
    and score >= 0
  );
```

> ⚠️ Non creiamo policy di `update`/`delete`: così gli anonimi possono solo
> **leggere** e **aggiungere** righe, mai modificarle o cancellarle.

---

## 3. Copia URL e chiave

Apri **Project Settings → API** e copia:

| Campo Supabase | Dove va |
|---|---|
| **Project URL** (es. `https://abcd1234.supabase.co`) | `SUPABASE_URL` |
| **anon public** key | `SUPABASE_ANON_KEY` |

Apri `leaderboard.js` e sostituisci le due righe in cima:

```js
const SUPABASE_URL = 'https://IL-TUO-PROGETTO.supabase.co';
const SUPABASE_ANON_KEY = 'INCOLLA-QUI-LA-ANON-KEY';
```

> ✅ La **anon key** è pubblica per progetto: è sicura da mettere nel codice del sito,
> perché la tabella è protetta da RLS. **NON** usare mai la `service_role` key nel client.

---

## 4. Pubblica su Render

1. Fai **commit** e **push** dei file modificati (`leaderboard.js`, `index.html`,
   `i18n.js`, `script.js`) sul repository collegato a Render.
2. Il sito statico si **ridispiega da solo** (auto-deploy).

---

## 5. Verifica

1. Apri il gioco online e fai una run fino al **Game Over** (o completa la campagna).
2. Nel pannello **CLASSIFICA GLOBALE** scrivi il tuo nome → **PUBBLICA**.
3. Il record compare in cima alla lista e lo vedono tutti i giocatori.

---

## Antispam (opzionale)

Per ridurre lo spam si possono aggiungere regole lato Supabase, ad esempio:

- limitare i punteggi assurdi con un `check (score < 100000000)` nella policy;
- un trigger che consente al massimo N inserimenti per minuto per IP/ora
  (richiede una funzione SQL dedicata);
- un Edge Function con CAPTCHA.

Per un gioco amatoriale le policy attuali sono sufficienti.

---

## Come funziona nel codice

| File | Ruolo |
|---|---|
| `leaderboard.js` | Client Supabase (fetch REST) + rendering del pannello. Espone `window.PinballLeaderboard`. |
| `index.html` | Contenitori `#lb-panel-gameover` (Game Over) e `#lb-panel-victory` (vittoria). Script caricato tra `i18n.js` e `script.js`. |
| `script.js` | Su `triggerGameOver()` e `openAnteVictoryModal()` chiama `PinballLeaderboard.mount(...)` con il punteggio finale. |
| `i18n.js` | Nuove chiavi IT→EN per il pannello. |

Se Supabase **non** è configurato, il pannello mostra
*"Classifica non ancora configurata."* e il gioco funziona comunque normalmente.
