# 📖 Documentazione — PINBALL Roguelike (CRT 1989)

Guida completa al codice: cosa fa ogni file, dove stanno le cose importanti, e **come modificare / aggiungere** traduzioni, abilità, boss, difficoltà e altro.

> ⚠️ I numeri di riga indicati sono **indicativi** (cambiano quando modifichi il file). Cerca sempre per **nome di funzione / costante** (es. `SKILL_DEFINITIONS`, `getCurrentEncounter`): sono nomi stabili e unici.

---

## 1. Struttura dei file

| File | Ruolo |
|------|-------|
| `index.html` | Tutto l'HTML statico: canvas del tavolo, HUD, e **tutte le modali** (riepilogo, albero abilità, menu, pausa, game over, impostazioni, admin, intro boss finale, tutorial). |
| `styles.css` | Stili custom oltre a Tailwind (animazioni, palette industriale dei gradini boss, batteria obiettivo, sprite, ecc.). |
| `i18n.js` | Sistema di traduzione IT/EN. Dizionario + funzioni `tr()`, `tp()`, `i18n.apply()`. Caricato **prima** di `script.js`. |
| `leaderboard.js` | Classifica globale condivisa (client Supabase REST). Espone `window.PinballLeaderboard` (`mount(container, ctx, {readOnly})`, `submit`, `fetchTop`). Nel menu principale è montata in **sola lettura** in `#pb-global-leaderboard`; a fine run (Game Over / Vittoria) in modalità con form in `#lb-panel-gameover` / `#lb-panel-victory`. Setup in `LEADERBOARD-SETUP.md`. |
| `script.js` | Tutta la logica di gioco (~8500 righe): fisica, punteggio, abilità, boss, audio, HUD, modali, input, i18n runtime. |

**Ordine di caricamento in `index.html`:**
```html
<script src="i18n.js"></script>         <!-- PRIMA: definisce tr, tp, i18n -->
<script src="leaderboard.js"></script>  <!-- classifica globale (usa tr se presente) -->
<script src="script.js"></script>       <!-- DOPO: usa tr/tp come global -->
```
Le librerie esterne: Tailwind via CDN (`https://cdn.tailwindcss.com`). Nessun build system: apri `index.html` e basta.

---

## 2. `index.html` — modali e ID principali

Le modali sono `div` con classe `hidden` che vengono mostrate togliendo `hidden`. Gli ID più utili:

| Modale / elemento | ID contenitore | Note |
|---|---|---|
| HUD boss (scheda boss) | `#boss-card` | contiene `#boss-name`, `#boss-tier-label`, `#boss-ante-roman`, `#boss-target`, `#boss-reward-badge`, `#boss-badge`, `#boss-roman-numeral`, `#boss-sprite-canvas`, `#step-m1/m2/m3` |
| HUD punteggio | `#hud-chips`, `#hud-total-score`, `#mult-*` | punteggio punti, totale, moltiplicatore |
| Barra obiettivo | `#objective-battery` | batteria che si riempie |
| Riepilogo round | `#modal-round-summary` | `#summary-boss-title`, `#summary-target`, `#summary-score`, `#summary-reward-text`, `#btn-open-skill-tree` |
| Albero abilità | `#modal-skill-tree` | `#skill-tree-nodes`, `#tree-zoom-stage`, `#tooltip-title`, `#tooltip-cost-badge`, `#tooltip-desc`, `#btn-confirm-skills`, `#btn-next-round` |
| Menu / Game Over | `#modal-overlay` | `#main-menu-view`, `#gameover-view`, `#btn-start-run`, `#btn-continue-run`, `#btn-retry-run`, `#btn-back-main-menu` |
| Pausa | `#modal-pause` | `#btn-resume-game`, `#btn-restore-last-shot`, `#btn-pause-settings` |
| Congratulazioni Ante | `#modal-ante-victory` | `#ante-victory-title`, `#ante-victory-subtitle`, `#btn-endless-continue` |
| Impostazioni audio/video | `#modal-audio-settings` | slider volumi, `#btn-lang-it` / `#btn-lang-en` (selettore lingua, dentro `[data-i18n-skip]`) |
| Controlli (tastiera/gamepad/touch) | `#modal-controls` | aperto dal pulsante `#btn-menu-controls` (accanto a VOLUMI); contiene `#gamepad-status`, liste comandi e `#btn-close-controls` |
| Dettaglio malus | `#modal-curse-detail` | `#curse-modal-title`, `#curse-modal-desc` |
| Intro Boss Finale | `#modal-final-boss-intro` | `#fbi-boss-name`, `#fbi-curse-name`, `#fbi-curse-desc`, `#fbi-target-score`, `#btn-start-final-boss` |
| Tutorial | `#tutorial-overlay` | `#tutorial-title`, `#tutorial-body`, `#tutorial-step-badge`, `#btn-tutorial-next`, `#btn-tutorial-skip` |
| Tutorial Costellazione | `#skill-tutorial-overlay` | `#skill-tutorial-card`, `#skill-tutorial-title`, `#skill-tutorial-body`, `#skill-tutorial-mask-holes`, `#skill-tutorial-rings`, `#btn-skill-tutorial-next`, `#btn-skill-tutorial-skip` |
| Admin (segreto) | `#modal-admin` | 5 click sul logo nel menu → apri admin |

**Canvas del gioco:** `<canvas id="pinball-canvas">`. Larghezza/altezza logica gestita in JS (`TABLE_W`, `TABLE_H`, vedi §8).

---

## 3. `i18n.js` — Traduzioni (LEGGI CON ATTENZIONE §11)

Il dizionario `EN` è un oggetto **chiave = stringa italiana ESATTA → valore = stringa inglese**. Lingua salvata in `localStorage` chiave `pinball_lang_v1`.

**Funzioni esposte come global (usabili in `script.js`):**

| Funzione | Cosa fa |
|---|---|
| `tr(template, ...args)` | Cerca `template` (stringa italiana) nel dizionario. Se esiste restituisce l'inglese, altrimenti restituisce `template`. Sostituisce i segnaposto `{0}`, `{1}`, … con `args`. **Gli args NON vengono tradotti automaticamente** (vedi insidia §11). |
| `tp(it, en)` | Banalmente: se lingua attiva è `en` ritorna `en`, altrimenti `it`. Usata per testi "a due varianti" (es. descrizioni abilità). |
| `i18n.apply(root?)` | Percorre il DOM e traduce i **nodi di testo** con match **esatto** (dopo `trim()`), più gli attributi `title`/`placeholder`/`aria-label`. Salta `script,style,canvas,svg,#boss-sprite-canvas,[data-i18n-skip]`. |
| `i18n.setLang('it'|'en')` | Cambia lingua, salva, ri-applica. |
| `i18n.lang()` | Lingua corrente (`'it'`/`'en'`). |

**In `script.js`** c'è `refreshI18n(immediate=false)`:
- `refreshI18n()` → pianifica `i18n.apply()` con debounce 80 ms (per l'HUD).
- `refreshI18n(true)` → applica subito (per le modali, dopo aver cambiato testi dinamici).

---

## 4. `script.js` — Mappa delle sezioni (in ordine)

Cerca queste intestazioni-`=====` o i nomi per orientarti:

| Zona (≈riga) | Contenuto chiave |
|---|---|
| `RetroAudio` / `const audio` (~1–671) | Tutto l'audio Web Audio API (musica, effetti). |
| Fullscreen (~714) | `FULLSCREEN_PREF_KEY`, `requestAutoFullscreen`, `updateFullscreenButtonUI`. |
| Stato di gioco / difficoltà / salvataggi (~748) | `DIFFICULTY_CONFIG`, `loadDifficultyProgress`, `renderDifficultySelectorUI`, `saveRunToStorage`, `loadSavedRunFromStorage`, `resumeSavedRun`, `captureLastShotSnapshot`, `restoreLastShotFromPause`. |
| `gameState` (~1106) | Oggetto dello stato della partita (vedi §5). |
| Costanti di regole (~1186) | `OVERHEAT_MULT_THRESHOLD` (=50), `PERFECT_TIMING_TABLE`, `PERFECT_LAUNCH_TABLE`, `toRoman`, Personal Best, `recordRunEnd`, `GREEN_ORB_POWERS`, `SKILL_PROCS`/`tryTriggerSkill`. |
| `SKILL_DEFINITIONS` (~1433) | **Definizione di tutte le abilità** (vedi §12). |
| Boss / modificatori (~2094) | `ENCOUNTER_NAMES`, `BOSS_CURSES`, `BOSS_GIMMICKS`, `GAMBLER_*`, `describeGimmick`, `getActiveBossModifier`, `pickGimmickId`, sprite boss (vedi §13). |
| Sprite boss (~2339) | `BOSS_SPRITE_LOOKS`, `renderBossSprite`, `drawBossSprite`, `triggerBossAnger`. |
| Tavolo / fisica (~2752) | `TABLE_W/H`, `flippers`, `buildBumpers`, `buildSlingshots`, `buildRamps`, `buildSpinners`, `buildLaserBarriers`, `tunnel`, ostacoli (`walls`/`restitution`) (vedi §8). |
| Collectibles (~3101) | `initCollectibles` (posizioni sfere bianche/dorate/verdi). |
| Punteggio (~3425–3660) | `addMult`, `addMultFraction`, `addChips`, `getLiveRoundTotal`, `applyDynamicNumberScale`, overheating. |
| `updateHUD` (~3748) | Aggiorna TUTTI i numeri/testi dell'HUD (incluse le chiamate `tr(...)`). |
| Albero abilità (~4172–5122) | `getEffectiveSkillLevel`, `getPendingTotals`, `generateRandomizedVictoryTree`, `isSkillVisible`, `updateTreeTooltip`, `toggleSelectSkill`, `confirmPendingSkills`, `refundOrDeselectSkill`, `renderSkillTree`, `openSkillTree`. |
| Avvio scontro (~5122) | `startEncounter`, `startNewRun`, `triggerRoundVictorySlowMo`, `openRoundSummary`, `openAnteVictoryModal`, `triggerGameOver`, `dismissFinalBossIntro`, `skipCurrentBossWithCash`. |
| Tutorial (~5262) | `getTutorialSteps`, `renderTutorialStep`, `positionTutorialOverlay`. |
| Tutorial Costellazione (~5480) | `buildSkillTutorialSteps`, `maybeShowSkillTutorial`, `positionSkillTutorialHighlights`, `advanceSkillTutorial`, `dismissSkillTutorial`: oscura la pagina abilità e illumina i nodi acquistabili. `extraBall` scatta ai primi 2 PT (pallina in più) in QUALSIASI difficoltà, `seal` al primo Sigillo ◆. Flag one-shot in `localStorage` `pinball_skill_tutorial_v2`. |
| Effetti visivi (~5606) | `showBanner`, `spawnParticles`, `spawnShockwave`, `spawnFloatingText`. |
| Fisica runtime (~5775–6200) | `updateExtraBalls`, `updatePhysics` (gravità, collisioni, flipper). |
| `gameLoop` (~7575) | Loop principale: `updatePhysics` → particelle → `drawTable` → `drawBossSprite` → `requestAnimationFrame`. |
| Input & binding (~7800+) | Listener pulsanti, tastiera, selettore lingua, admin, `updatePhysics`/`setFlipperState`. **Gamepad**: `pollGamepad()` (chiamata ogni frame da `gameLoop`), `GAMEPAD_BUTTONS`, `gamepadConfirm`, `moveGamepadMenuFocus`; la modale comandi è `#modal-controls` (`openControlsModal`/`closeControlsModal`). | |

---

## 5. `gameState` — lo stato della partita

Definito una volta (~riga 1106) e resettato da `startNewRun`. Campi principali:

```js
gameState = {
  phase: 'TITLE',        // TITLE | PLAYING | BOSS_INTRO | SKILL_TREE | ANTE_VICTORY | GAMEOVER | TUTORIAL ...
  difficulty: 'easy',    // easy | medium | hard
  ante: 1, manche: 1,    // posizione attuale (Ante, boss I/II/III)
  bankedScore: 0,        // punteggio già incassato
  chips: 0, mult: 1,     // punti "in gioco" del tiro corrente  (punteggio = banked + chips*mult)
  upgradePoints: 0,      // PT Vittoria (valuta abilità)
  crowns: 0,             // Sigilli ◆ (valuta abilità)
  money: 0,              // Soldi $ (valuta abilità)
  ballsRemaining: 1, maxBallsPerRound: 1,
  activeCurse: null,     // maledizione del Boss Finale attiva
  activeCurse2: null,    // seconda maledizione (Difficile, ultima Ante)
  disabledSkillId: null, // abilità disattivata dal Ladro di Talenti
  gamblerRemoved: [],    // oggetti rubati dal Ludopatico (es. ['bumper','tunnel'])
  activeGreenPower: null,
  skillCooldowns: {},
  skills: { /* livello per ogni abilità, es. rampUnlock: 0 */ }
}
```
`saveRunToStorage()` / `loadSavedRunFromStorage()` salvano/caricano una parte di questo oggetto + `runVictoryTree`.

---

## 6. Flusso di gioco

`TITLE` → (Nuova partita) → `TUTORIAL` (solo nuovi) → `startEncounter` (boss I) → `PLAYING` → obiettivo raggiunto → `openRoundSummary` → `openSkillTree` → boss successivo… → dopo l'ultimo boss dell'Ante → `openAnteVictoryModal` (CONGRATULAZIONI / modalità infinita) → … `GAMEOVER` quando finiscono le palline.

- Avanzare Ante/Boss: `gameState.ante` / `gameState.manche` (1..3). `getCurrentEncounter()` calcola nome, obiettivo, tipo in base a questi.
- Drain: quando la pallina cade, `bankCurrentShotScore()` incassa `chips × mult` in `bankedScore`, poi parte un nuovo tiro.

---

## 7. Sistema di punteggio

- **Punti del tiro** = `gameState.chips` (si accumulano con `addChips(amount, x, y, ...)`).
- **Moltiplicatore** = `gameState.mult` (cresce con `addMult(amount,...)` / `addMultFraction(...)`).
- **Totale live** = `getLiveRoundTotal()` = `bankedScore + chips * mult`.
- Colpire le sfere/funghi/rampe chiama `addChips`. Il moltiplicatore sale con combo/bumper ecc.
- **Surriscaldamento:** a `mult >= getOverheatThreshold()` (= **100** base, 50 col 1° livello di `overheatCore`) la pallina "si fonde" (con `overheatCore` diventa una detonazione bonus). L'abilità **`freezeBall` (CONGELAMENTO)** disabilita del tutto fusione/avviso/calore (`getOverheatThreshold()` → `Infinity`), quindi il Molt può superare 100x.

Per cambiare i valori base dei colpi: i punti assegnati sono sparsi nei gestori di collisione in `updatePhysics` (~5948) e nel bonus abilità. Cerca `addChips(` per vedere ogni sorgente di punti.

---

## 8. Tavolo e fisica (come cambiare il layout)

Coordinate del tavolo in pixel logici:
```js
const TABLE_W = 446;  const TABLE_H = 680;   // dimensioni logiche
```
(Il canvas viene scalato in base alla finestra.)

- **Flipper (palette)** — array `flippers` (~2824): `px/py` = perno, `length`, `restAngle`/`activeAngle` (angoli riposo/attivo). Per muoverle/ridisegnarle agisci qui + nella funzione di disegno/collisione.
- **Gravità** — in `updatePhysics` (~6040): `const gravity = hasActiveCurse('HEAVY_GRAVITY') ? 760 : 560;` (`hasActiveCurse` controlla `activeCurse` e `activeCurse2`).
- **Bumper (funghi)** — `buildBumpers()`: posizioni/raggi/label. `extraBumpers` aggiunge 2 funghi.
- **Fionde** — `buildSlingshots()` (esistono solo con `slingshotUnlock`).
- **Rampe** — `buildRamps()` (livello 1 = grande a sinistra, 2 = corta a destra; solo con `rampUnlock`).
- **Ingranaggi** — `buildSpinners()` (con `spinnerGears`).
- **Tunnel** — oggetto `tunnel` (~2940): `inX/inY`, `outX/outY`, `radius`.
- **Barriere laser** — `buildLaserBarriers()` (compaiono dall'Ante IV).
- **Pareti / corridoi drain** — array di muri con `restitution` (~3070–3085): più `restitution` = più rimbalzo.
- **Sfere (collectibles)** — `initCollectibles()`: `pelletCoords` (bianche), `goldCoords` (dorate), `greenCoords` (verdi).

> Il boss finale "si arrabbia/urla" quando fai un buon tiro: `triggerBossAnger()` viene chiamato da `addChips`/`addMult` quando l'incremento è alto (soglie lì vicino).

---

## 9. Difficoltà

`DIFFICULTY_CONFIG` (~755): tre voci `easy`, `medium`, `hard`, ognuna con:
```js
{ id, label, scoreMult, maxAnte, onlyFinalBosses, bonusStartBalls, desc }
```
- `scoreMult` moltiplica l'obiettivo (0.5 = obiettivi dimezzati).
- `onlyFinalBosses` = solo Boss Finali (difficoltà "hard").
- `bonusStartBalls` = palline iniziali extra.
- **Sblocco MEDIA**: basta concludere **una qualsiasi run in FACILE** (`recordRunEnd` sblocca `medium`, salva e imposta il flag `pinball_medium_unlock_tut_v1`). Al ritorno al menu parte il tutorial `#skill-tutorial-overlay` che evidenzia il pulsante MEDIA; i tutorial della Costellazione usano `pinball_skill_tutorial_v2` (versionato: un bump del numero li ripresenta a tutti).
- **Sblocco DIFFICILE**: completando un'Ante in MEDIA (`openAnteVictoryModal`).
- **DOPPIO MALUS (DIFFICILE)**: nella **Difficile**, **dalla V Ante in poi** (Ante 5 e 6, con `onlyFinalBosses`) ogni Boss applica **due malus contemporaneamente** (`getEncounterGimmicks` → `enc.gimmicks`, `enc.gimmick2`). Entrambi sono scelti senza ripetizioni nella run (chiavi cache `"ante:3"` e `"ante:3#2"`). I boss con doppio malus danno **+7 PT Vittoria e +2 Sigilli ◆** (`enc.rewardCrowns`).
- **Mercato Nero**: `isBlackMarketAvailable()` lo abilita **solo in MEDIA e DIFFICILE** (in FACILE il pulsante `#btn-open-black-market` resta visibile ma bloccato). Il tutorial di sblocco (`maybeShowMenuUnlockTutorial`) spiega anche il Mercato Nero e marca `pinball_bm_intro_seen_v1` per evitare il popup ripetuto a inizio run.
- **Tutorial Mercato Nero in due tappe** (flag `pinball_bm_tutorial_v2`): all'apertura dell'albero abilità in MEDIA/DIFFICILE il tutorial evidenzia il pulsante `MERCATO NERO` (`buildSkillTutorialSteps`, step `blackMarket`); quando poi si apre il mercato, `maybeShowBlackMarketPanelTutorial` (chiamata dal timer di `openBlackMarket`) evidenzia acquisto Sigillo, offerte abilità e portafoglio.

---

## 10. Obiettivi dei boss (punteggi richiesti)

In `getCurrentEncounter()` (~2626):
- `ENCOUNTER_NAMES` = nomi dei boss per pool (1..4).
- **Tabella obiettivi** `baseTable` (array di 24 valori, 3 per Ante) → `rawTarget`. Oltre la tabella cresce con `Math.pow(1.45, extraSteps)`.
- `hardBossTable` = obiettivi per la modalità "solo boss finali".
- Arrotondamento a 100/1000 in base alla grandezza.
- `gimmick.targetMult` (es. IL CICCIONE ×1.35, IL PIGRO ×0.75) e `adminTargetOverride` possono modificare l'obiettivo.

Per cambiare la difficoltà della curva: modifica `baseTable` / `hardBossTable` / gli esponenti `1.45`/`1.55`.

---

## 11. 🌍 Aggiungere una TRADUZIONE (guida passo-passo)

Ci sono **3 modi** a seconda del tipo di testo:

### A) Testo statico nell'HTML o stringa fissa nel codice
Basta aggiungere una voce al dizionario `EN` in `i18n.js`:
```js
'IL MIO TESTO ITALIANO': 'MY ENGLISH TEXT',
```
- Se il testo è nell'HTML come nodo di testo (dentro un elemento che NON è script/style/canvas/svg), verrà tradotto automaticamente da `i18n.apply()`.
- **REGOLA D'ORO (match ESATTO):** la chiave deve combaciare con il nodo di testo **trim()-ato**, simboli inclusi. Esempi reali:
  - `'▶ NUOVA PARTITA'` (NON basta `'NUOVA PARTITA'` perché c'è `▶ ` davanti).
  - `'↺ ANNULLA SELEZIONE'`, `'· BOSS FINALE III'`, `'SOLDI / SIGILLI:'` (col due punti).
  - Se un testo è spezzato da uno `<span>` in mezzo, non viene tradotto come frase unica: o gli dai una chiave che combacia col singolo nodo, o metti il testo in un elemento dedicato.

### B) Testo dinamico (con numeri dentro) scritto via JS
Usa `tr()` con segnaposto:
```js
el.textContent = tr('REWARD: +{0} PTS', enc.rewardPts);
```
Aggiungi in `i18n.js`: `'REWARD: +{0} PTS': 'REWARD: +{0} PTS',` (o la traduzione inglese).

⚠️ **Insidia argomenti:** `tr()` sostituisce gli argomenti **grezzi**, non li traduce. Se un argomento è un nome italiano (es. nome boss, titolo abilità), traducilo prima:
```js
// SBAGLIATO: il nome resta italiano
tr('BOSS {0}: {1}', enc.roman, enc.name);
// GIUSTO:
tr('BOSS {0}: {1}', enc.roman, tr(enc.name));
```

### C) Testo "a due varianti" inline (es. descrizioni abilità)
Usa `tp(italiano, inglese)`:
```js
desc: () => tp(`Ogni sfera vale ${pts} Punti.`, `Each sphere is worth ${pts} Points.`)
```

### D) Nuova lingua completa
Oggi esistono `it` (predefinita, senza dizionario) e `en`. Per aggiungere una terza lingua (es. `fr`):
1. In `i18n.js` crea `const FR = { 'TESTO IT': 'TEXTE FR', ... }` e aggiungilo a `DICTS` (`{ it:null, en:EN, fr:FR }`).
2. `state.lang` viene gestito da `loadLang`/`setLang` (accetta qualsiasi chiave presente in `DICTS`).
3. Aggiungi un pulsante in `#modal-audio-settings` (accanto a IT/EN) con `data-lang="fr"`; le funzioni `updateLanguageButtonsUI` e il gestore del selettore gestiscono già `[data-lang]`.
4. Per i testi via `tp(it, en)` andranno aggiunte le varianti (oggi `tp` gestisce solo it/en → generalizzala se vuoi una terza lingua).

### Quando si ri-traduce
- Dopo aver impostato testi dinamici in una modale: chiama `refreshI18n(true)` (come fa `openSkillTree`, `triggerGameOver`, ecc.).
- Per l'HUD basta `refreshI18n()` (debounce).
- **Non** affidare i testi dinamici dell'HUD solo al debounce: scrivi direttamente `tr(...)` all'assegnazione (altrimenti l'italiano "lampeggia" per 80 ms). È esattamente il bug che è stato corretto sul nome del boss.

---

## 12. ⭐ Aggiungere una ABILITÀ (guida passo-passo)

Le abilità partono da `SKILL_DEFINITIONS` (~1433). Ogni abilità è una voce così:

```js
mySkillId: {
  id: 'mySkillId',
  title: 'NOME ITALIANO',            // tradotto via dizionario EN (aggiungi la voce!)
  maxLevel: 3,
  currency: 'victory',               // 'victory' (PT) | 'money' ($) | 'crown' (◆) | 'crownMoney' (◆ + $)
  costs: [1, 2, 3],                  // costo per ogni livello (lunghezza = maxLevel)
  // Solo per currency 'crownMoney' (es. CONGELAMENTO):
  // sealCost: 2, moneyCost: 100,
  accent: '#38bdf8',                 // colore nodo/tooltip
  glow: 'rgba(56,189,248,0.48)',     // alone
  icon: `<svg ...>...</svg>`,        // icona SVG inline
  desc: (lvl, isMax) => {            // lvl = livello EFFETTIVO (confermato+in coda)
    const lv = isMax ? lvl : lvl + 1; // mostra il valore del PROSSIMO livello
    return tp(`Descrizione IT con ${x} Punti.`, `Description EN with ${x} Points.`);
  }
}
```

### Passi per aggiungerla DAVVERO in gioco

1. **Definizione**: aggiungi la voce in `SKILL_DEFINITIONS`.
2. **Stato iniziale**: aggiungi `mySkillId: 0` dentro `gameState.skills` (~1130).
3. **Traduzione titolo**: aggiungi `'NOME ITALIANO': 'ENGLISH NAME',` al dizionario `EN` (il titolo è mostrato con `tr(def.title)`).
4. **Effetto di gioco**: leggi `gameState.skills.mySkillId` dove serve. Esempi:
   - punti/moltiplicatore → in `addChips` / `addMult` o nei gestori di collisione in `updatePhysics`;
   - bonus sul tavolo → `initCollectibles()` / `buildBumpers()` / `buildRamps()` ecc.;
   - proc casuali → sistema `SKILL_PROCS` + `tryTriggerSkill` (~1397/1413).
5. **Riapplicare l'effetto quando viene comprata/venduta**: in `confirmPendingSkills()` e `refundOrDeselectSkill()` (~4497) c'è uno `switch` di `if (skillId === ...)` che ricostruisce il tavolo/collectibles per le abilità "strutturali". Se la tua abilità cambia oggetti del tavolo, aggiungi un ramo qui (`rebuildTableObstacles()` / `buildBumpers()` / `initCollectibles()` / `buildLaserBarriers()`).

### Dove appare nell'albero
`renderSkillTree()` (~4947) posiziona i nodi tramite liste di "tier":

- **Ramo PT Vittoria (sinistra):** generato da `generateRandomizedVictoryTree()`. Il pool `allVictoryPool` (~4281) elenca tutte le abilità vittoria. Il layout (quanti nodi per livello + i genitori) è **randomizzato ad ogni run**. → Per far comparire una nuova abilità vittoria nell'albero, **aggiungila a `allVictoryPool`**.
- **Ramo Sigilli (destra):** array `sealTiers` dentro `renderSkillTree` (gruppi hardcoded per livello).
- **Ramo Soldi (basso):** array `cashTiers` dentro `renderSkillTree`.

### Navigazione con freccette / gamepad
- Nell'albero abilità e nel Mercato Nero le **frecce (o D-Pad)** spostano la selezione tra i nodi/slot (navigazione geometrica: `moveNavFocus`), con evidenziazione visibile `.nav-focus` (bordo azzurro) e tooltip aggiornato.
- **INVIO/SPAZIO (o A)** attiva l'elemento selezionato: seleziona l'abilità in coda o compra lo slot del mercato.
- Il Mercato Nero include anche gli **slot vuoti** (`data-bm-slot="empty"`): selezionabili, mostrano "SLOT VUOTO".

### Visibilità / prerequisiti
`isSkillVisible(skillId)` (~4350) decide se un nodo è mostrato:
- Abilità Vittoria: visibile se almeno un "genitore" in `runVictoryTree.parents` è posseduto, oppure se è `extraBalls` (radice), oppure se hai già ≥1 livello.
- Abilità Sigilli: regole dedicate (serve un sigillo posseduto; alcuni richiedono `greenOrbsUnlock`/`royalMultiplier`/ecc.).
- Abilità Soldi: regole dedicate (serve `money >= 8` o un'abilità soldi posseduta; poi dipendenze specifiche).
- **`freezeBall` (CONGELAMENTO)**: visibile solo se il miglior punteggio (PB o run corrente) ha raggiunto **10.000.000** (`hasReachedFreezeUnlockScore`); costa **2 ◆ + $100** (`currency: 'crownMoney'`, `getSkillPrice`/`canAffordSkill`). Comprare il congelamento **rimuove `overheatCore`** e rimborsa i PT spesi (le due abilità sono in conflitto).
- `slingshotOverdrive`/`rampMastery`/`spinnerTuning`/`perfectMomentum` compaiono solo se possiedi rispettivamente `slingshotUnlock`/`rampUnlock`/`spinnerGears`/`perfectTiming`.
→ Se la tua abilità ha prerequisiti, aggiungi le regole anche qui.

### Riepilogo rapidissimo (checklist nuova abilità)
- [ ] voce in `SKILL_DEFINITIONS`
- [ ] `mySkillId: 0` in `gameState.skills`
- [ ] titolo nel dizionario `EN`
- [ ] aggiunta a `allVictoryPool` (o `sealTiers`/`cashTiers`)
- [ ] regola in `isSkillVisible` (se serve)
- [ ] effetto nei punti giusti di `updatePhysics`/`addChips`/`initCollectibles`/…
- [ ] se ricostruisce il tavolo: ramo in `confirmPendingSkills` + `refundOrDeselectSkill`

---

## 13. 👹 Boss e modificatori

### Nomi dei boss
`ENCOUNTER_NAMES` (~2094): 4 pool × 3 boss (I, II, III). L'Ante N usa il pool `((N-1) % 4) + 1`.
> Si possono anche modificare a runtime dal pannello **Admin** (salvati in localStorage `ADMIN_NAMES_KEY`).

### Modificatori del Boss III
- `BOSS_CURSES` = maledizioni (più usate dal Boss Finale): tunnel maledetto, funghi arrugginiti, gravità pesante, tassa rimbalzo, sfere fantasma.
- `BOSS_GIMMICKS` = gimmick dei boss minori: `BALL_THIEF`, `GLUTTON` (obiettivo +35%), `TALENT_THIEF`, `LAZY_BOSS` (obiettivo −25%), `ET_INVERTED` (gravità rovesciata), `GAMBLER` (ruba oggetti).
- Alcuni gimmick hanno `bossName` (E.T., IL CICCIONE): allora il **nome del boss** prende quello del gimmick (in `getCurrentEncounter`).
- `BOSS_SPECIAL_POOL` = unione di curses + gimmicks.

### Quale modificatore esce
`pickGimmickId(ante)` + `getEncounterGimmick(ante, manche)`:
- Solo il boss III (`m === 3`) è "speciale".
- **Nessuna ripetizione nella stessa run**: si escludono tutti i malus già usciti negli Ante precedenti (`gimmickPickCache`). Con 15 malus e al massimo 8 Boss III (6 a Difficile) bastano sempre.
- A ogni nuovo scontro l'estrazione è **uniforme** tra i malus non ancora usciti.
- In una **nuova partita** `gimmickPickCache.clear()` (in `startNewRun`) riporta le probabilità pari per tutti.
- Il risultato è **memoizzato** in `gimmickPickCache` con chiave `"ante:3"` per restare stabile per tutto lo scontro e sopravvive al salvataggio/ripresa della run (`gimmickPicks`).
- In **Difficile**, **dalla V Ante in poi** viene estratto anche un secondo malus (`"ante:3#2"`): `getCurrentEncounter` restituisce `enc.gimmicks` (array), `enc.gimmick` = primo, `enc.gimmick2` = secondo. Gli effetti si sommano (es. obiettivi con più `targetMult`, più palline rubate, due minigiochi, due maledizioni di gioco tramite `hasActiveCurse`). Questi boss danno **+7 PT e +2 Sigilli**.
- L'override Admin (`adminGimmickOverride`) bypassa l'estrazione per i test e forza un solo malus.
- Per aggiungere/rimuovere malus: modifica `BOSS_GIMMICKS` / `BOSS_CURSES`.

### Ludopatico (GAMBLER) — ruba solo ciò che esiste
- `getExistingGamblerKinds()` (~2190) ritorna SOLO gli oggetti presenti sul tavolo: `bumper` e `tunnel` sempre; `ramp` solo se `rampUnlock >= 1`; `slingshot` solo se `slingshotUnlock > 0`.
- `pickGamblerRemovals()` sceglie fino a 2 oggetti tra quelli esistenti (mai le palette né la molla).
- L'effetto "rimozione" è applicato nei `build*()` tramite `isRemovedByGambler(kind)` (es. `buildRamps` ritorna vuoto se `'ramp'` è stato rubato; `buildBumpers` taglia a 2 funghi se `'bumper'`; il tunnel si disattiva in `updatePhysics`).
- La descrizione mostrata usa `describeGimmick()` che elenca `gameState.gamblerRemoved` (quindi coerente con ciò che è stato rubato).

### Minigiochi retrò del Boss III (Space Invaders, Pac-Man, Tetris, Bubble Bobble)
Malus "animati" con sprite pixel art e SFX dedicati. Stato in `miniBoss` (`initBossMinigame(enc)` da `startEncounter`/`resumeSavedRun`), aggiornati a fine `updatePhysics` (`updateBossMinigame`) e disegnati in `drawTable` (`drawBossMinigame`, sopra il tavolo/la pallina):
- `SPACE_INVADERS`: navicella veloce che pattuglia verticalmente il bordo sinistro e spara spesso (cadenza ~0,7–1,15s) verso la pallina; colpo = **−250 Punti** e respinta.
- `PACMAN`: gira per tutto il tavolo su un circuito di waypoint (non solo in orizzontale) e mangia le sfere bianche vicine (cooldown lungo), con suono "chomp".
- `TETRIS`: tetramini colorati che cadono; **ogni cella** del blocco spinge la pallina, ma **non** collidono con gli oggetti del tavolo.
- `BUBBLE_BOBBLE`: braccio dall'alto che insegue e afferra la pallina, poi la spara in un punto casuale.
- SFX: `playInvaderShot/Hit`, `playPacChomp`, `playTetrisDrop`, `playBubbleGrab` (classe `RetroAudio`).
- Test rapido: Admin → **MALUS BOSS III (TEST)** → seleziona il malus (★ = minigioco) → **TEST ▶** (forza l'override e salta al Boss III dell'Ante corrente). Roadmap e tuning in `BOSS-III-MINIGIOCHI.md`.

### Sprite del Boss Finale
`BOSS_SPRITE_LOOKS` (~2339) + `renderBossSprite` + `getBossSpriteLook` (mappa gimmick → volto; E.T. = alien, GLUTTON = glutton). Si "arrabbia"/urla con `triggerBossAnger()` (chiamato sui buoni tiri). Disegnato ogni frame in `drawBossSprite`.

---

## 14. Salvataggi e `localStorage`

| Chiave | Contenuto |
|---|---|
| `pinball_roguelike_pb_v1` | Personal Best + storico run + statistiche **Collezione** (`PB_STORAGE_KEY`): `collection.runsPlayed`, `totalSpheres`, `totalMoney`, `totalCrowns`, `furthestAnte/Manche`, `bossesDefeated` (nome→volte), `bestScoreByDiff`. |
| `pinball_roguelike_diff_v1` | Difficoltà selezionata + sblocchi (`DIFF_STORAGE_KEY`). |
| `pinball_roguelike_active_run_v1` | Run in corso salvata (`SAVE_RUN_STORAGE_KEY`) → pulsante "CONTINUA PARTITA". |
| `pinball_medium_unlock_tut_v1` | Tutorial "MEDIA sbloccata" in sospeso (`MEDIUM_UNLOCK_TUT_KEY`), mostrato al ritorno al menu. |
| `pinball_bm_intro_seen_v1` | Popup introduttivo Mercato Nero già visto. |
| `pinball_bm_tutorial_v2` | Tappe del tutorial Mercato Nero già viste (`button`, `panel`). |
| `pinball_skill_tutorial_v2` | Suggerimenti una-tantum della Costellazione (`extraBall`, `seal`, `mediumUnlock`, `blackMarket`, `bmPanel`). |
| `pinball_roguelike_autofullscreen_v1` | Preferenza fullscreen automatico. |
| `pinball_lang_v1` | Lingua (`i18n.js`). |
| `ADMIN_NAMES_KEY` | Nomi boss personalizzati da admin. |

Funzioni: `loadPersonalBestData`/`savePersonalBestData`, `loadDifficultyProgress`/`saveDifficultyProgress`, `saveRunToStorage`/`loadSavedRunFromStorage`/`clearSavedRun`.

---

## 15. Audio (`RetroAudio`)

Classe `RetroAudio` (~riga 20) basata su Web Audio API. Espone metodi come `playMechanicalClick`, `playCoin`, `playUpgrade`, `playHeavyBassHit`, `playFinalBossGuitarRiff`, `playBossWin`, `setBossMusicMode`, `init`, e gestisce `masterVolume`/`musicVolume`/`sfxVolume`. La musica è generata proceduralmente (`startMusic`/`bgmStep`). Per cambiare suoni: agisci sui metodi della classe.

---

## 16. Pannello Admin (segreto)

Si apre con **5 click sul logo PINBALL** nel menu (`#modal-admin`). Permette: saltare a boss/antica, rinominare il boss corrente, forzare obiettivo, **testare un malus specifico del Boss III** (`#admin-gimmick` + `#btn-admin-apply-gimmick`, override runtime `adminGimmickOverride`), aggiungere risorse (PT/◆/$), azzerare highscore/progressi, sbloccare/azzerare abilità. Handler in fondo a `script.js` (~7900–8100). Include un dump di debug con `perfectTimingTable` ecc.

---

## 17. Insidie e buone pratiche (IMPORTANTE)

1. **`i18n.apply()` fa match ESATTO sul nodo di testo.** Simboli/emoji/spazi cambiano la chiave. Testi spezzati da tag interni non si traducono come frase unica.
2. **`tr()` non traduce gli argomenti.** Traduci i nomi dinamici prima: `tr('...{0}...', tr(name))`.
3. **Testi dinamici dell'HUD:** assegna con `tr()` direttamente, non contare sul debounce di `refreshI18n()`.
4. **Gambler:** ruba solo oggetti esistenti; **mai** palette né molla. Se aggiungi un nuovo "oggetto rubabile", aggiungilo sia a `getExistingGamblerKinds()` (con la condizione di esistenza) sia a un `build*()` con `isRemovedByGambler(...)`.
5. **Albero abilità randomizzato:** le abilità Vittoria compaiono solo se sono in `allVictoryPool`; salva/ripristina `runVictoryTree` (già gestito in `saveRunToStorage`).
6. **Sprite boss:** il canvas dello sprite ha `#boss-sprite-canvas` ed è **escluso** dalla traduzione (`apply` lo salta).
7. **Numeri formattati in italiano** con `toLocaleString('it-IT')` (virgole migliaia): se aggiungi una lingua, valuta se formattare diversamente.
8. Dopo modifiche consistenti, apri la console del browser per errori e prova una run completa.

---

## 18. Checklist "cose frequenti"

- **Cambiare testo di un pulsante/menu:** trova l'HTML in `index.html`, aggiungi voce `'TESTO IT': 'TEXT EN'` in `i18n.js` (match esatto, simboli inclusi).
- **Cambiare un messaggio dinamico:** trova il `textContent = ...` / `showBanner(...)` in `script.js`, avvolgi con `tr(...)` e aggiungi la chiave.
- **Aggiungere una abilità:** §12.
- **Cambiare i boss/nomi:** §13 (`ENCOUNTER_NAMES`) o via Admin.
- **Cambiare obiettivi / difficoltà:** §10 (`baseTable`, `hardBossTable`) e §9 (`DIFFICULTY_CONFIG`).
- **Cambiare fisica/palette/gravità:** §8 (`flippers`, `gravity` in `updatePhysics`, `restitution` dei muri).
- **Cambiare i punti per colpo:** cerca `addChips(` in `updatePhysics`/gestori collisioni.
- **Aggiungere una lingua:** §11 sezione D.

---

## 19. 🎮 Controlli e Gamepad (console)

- Modale comandi nel menu: pulsante **`#btn-menu-controls`** ("CONTROLLI", accanto a VOLUMI) → **`#modal-controls`** (`openControlsModal` / `closeControlsModal`). Mostra anche lo stato del controller (`#gamepad-status`).
- Polling: **`pollGamepad()`** viene chiamata a ogni frame da `gameLoop`. Mappa in **`GAMEPAD_BUTTONS`** (standard mapping): `A=0`, `LB/RB=4/5`, `LT/RT=6/7`, `START=9`, `D-Pad=12..15`.
  - Palette: LT/LB o D-Pad ← per la sinistra, RT/RB o D-Pad → per la destra (`setFlipperState`).
  - Molla/TEMPO PERFETTO: **A** (premere = `lastTimingPressAt` + `startPlungerCharge`, rilasciare = `releasePlunger`).
  - Pausa: **START** (`togglePauseMenu`).
  - Menu: D-Pad ↑/↓ sposta il focus tra i pulsanti visibili (`moveGamepadMenuFocus`, classe `.gp-focus`), **A** conferma (`gamepadConfirm`, usa prima il pulsante evidenziato poi `findAdvanceButton`).
- Eventi `gamepadconnected`/`gamepaddisconnected` aggiornano lo stato e mostrano un banner.
- I comandi sono elencati anche nel tutorial iniziale (step **5. COMANDI GAMEPAD**) e nella modale Controlli.
- **Navigazione abilità/Mercato Nero**: frecce (o D-Pad) spostano la selezione (`navScope` = `'skill'` o `'bm'`, `moveNavFocus`, `initNavFocus`, `.nav-focus`); INVIO/SPAZIO o A attivano (`activateNavFocus`). Nel mercato anche gli slot vuoti sono selezionabili, cosi` come il pulsante `#bm-back` (INDIETRO): **B** o **ESC** chiudono direttamente il mercato. `moveNavFocus` fa wrap quando non c'e` nulla in quella direzione (da sotto si arriva a INDIETRO, che sta in alto a sinistra).
- **Pulsanti HUD in partita** (`ABILITÀ` / `VOLUMI` / `AUDIO: ON`): **BACK**, **Y**, **D-Pad ↑** o **levetta sinistra in alto** (260 ms) attivano la modalità HUD (`hudFocusEl`, `moveHudFocus`, `getHudFocusables` → `#btn-open-tree-hud`, `#btn-open-settings-hud`, `#btn-toggle-sound`, `#btn-skip-boss` + varianti mobile). D-Pad ←/→ o levetta scelgono, **A** attiva, D-Pad ↓/B oppure levetta giù escono; uscita automatica dopo 5 s di inattività. In questa modalità le palette restano ferme.
- **Navigazione con levetta**: `readStickDirection(axisX, axisY)` (deadzone 0.55, ripetizione 190 ms) muove focus nei menu (`moveGamepadMenuFocus`), nell'albero/mercato (`moveNavFocus`) e nei pulsanti HUD; utile perché alcuni pad hanno il D-Pad scomodo.
- **Mercato Nero sopra l'albero**: `navMode` e il keydown handler danno priorità al mercato (`blackMarketOpen ? 'bm' : skillTreeOpen ? 'skill' : null`), altrimenti le frecce muovevano l'albero sottostante.
- **Pannello VOLUMI** (`#modal-audio-settings`): D-Pad ↑/↓ sposta il cursore tra i 3 slider e i pulsanti (`getAudioFocusables`/`moveAudioFocus`, `.gp-focus`), D-Pad ←/→ oppure **levetta sinistra (asse X, deadzone 0.35, ripetizione 100ms)** regolano il volume (−5/+5, `adjustAudioFocus` → evento `input` → `syncAudioSliders`). **A** attiva il pulsante selezionato, **B/START** chiude.
- Per aggiungere un tasto: estendi `GAMEPAD_BUTTONS` e gestiscilo in `pollGamepad`; aggiungi la riga corrispondente in `#modal-controls` e nel tutorial.

---

Buon lavoro! 🕹️
