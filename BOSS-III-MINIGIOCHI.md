# Boss III — Minigiochi retrò (scaletta di sviluppo)

Piano passo-passo per i quattro malus animati del **Boss III**, con animazioni pixel art e
effetti sonori retrò. Lo stato è tutto in `script.js` (`miniBoss`), disegnato sul canvas del
tavolo e aggiornato a fine `updatePhysics`.

## Scaletta

| # | Boss / Malus | Stato | Cosa fa | Effetto sul gioco |
|---|--------------|:-----:|---------|-------------------|
| 1 | **SPACE INVADERS** | ✅ Fatto | Navicella aliena veloce che pattuglia verticalmente il bordo sinistro e spara spesso | Colpo = **−250 Punti** + pallina respinta |
| 2 | **PAC-MAN** | ✅ Fatto | Gira per tutto il tavolo (circuito a 10 waypoint) mangiando le sfere bianche | Le sfere mangiate restano fuori gioco più a lungo |
| 3 | **TETRIS** | ✅ Fatto | Tetramini colorati che cadono dall'alto | **Ogni blocco** del tetramino spinge la pallina ma trapassa gli oggetti del tavolo |
| 4 | **BUBBLE BOBBLE** | ✅ Fatto | Braccio meccanico dall'alto al centro del tavolo | Afferra la pallina e la spara in un punto a caso |

Tutti e quattro sono già selezionabili dal pool dei malus casuali e testabili dall'Admin.

## Regole di estrazione dei malus
- Ci sono **15 malus** disponibili: `BOSS_CURSES` (5) + `BOSS_GIMMICKS` (10, di cui 4 minigiochi ★).
- Ogni run ha al massimo 8 Boss III (6 a Difficile): bastano per non ripetere nessun malus.
- **Nessun malus esce due volte nella stessa partita** (`pickGimmickId` esclude quelli già usciti).
- Estrazione **uniforme** tra i malus rimanenti; a ogni nuova run la cache si svuota e tutti tornano con le stesse probabilità.
- **DIFFICILE**: dalla **V Ante in poi** (5 e 6) il Boss ha **due malus** insieme e ricompensa **+7 PT & +2 Sigilli**; se sono due minigiochi (es. TETRIS + PAC-MAN) girano contemporaneamente (`miniBoss` + `miniBossExtra`).

## Dove sta il codice

- Definizioni malus: `BOSS_GIMMICKS` (`miniGame: true`).
- Stato/creazione: `initBossMinigame(enc)` (chiamata da `startEncounter` e `resumeSavedRun`).
- Logica per frame: `updateBossMinigame(dt)` (fine di `updatePhysics`).
- Rendering: `drawBossMinigame(ctx)` (dentro `drawTable`, sopra tavolo e pallina).
- Suoni: `RetroAudio.playInvaderShot/Hit`, `playPacChomp`, `playTetrisDrop`, `playBubbleGrab`.
- Override di test: `adminGimmickOverride` + `getEncounterGimmick()`.

## Tuning rapido

| Minigioco | Costanti principali |
|-----------|---------------------|
| Space Invaders | velocità navicella `82`, cadenza sparo `0.7–1.15s`, proiettile `305 px/s`, danno `250` |
| Pac-Man | circuito di 10 waypoint per tutto il tavolo, velocità `74 px/s`, raggio bocca `30`, cooldown sfere mangiate `6s` |
| Tetris | cadenza blocchi `1.15–1.7s`, caduta `34–52 px/s`, cella `16px`, spinta pallina `150` (collisione su TUTTE le celle) |
| Bubble Bobble | attesa `4.2s` (poi `5.5–7.5s`), braccio `900 px/s`, presa `0.45s`, sparo casuale |

## Come testarli in Admin

1. Nel menu principale fai **5 click sul logo PINBALL** → si apre la Modalità Admin.
2. Nel riquadro *SALTA AL BOSS* c'è **MALUS BOSS III (TEST)**: scegli il malus (`★` = minigioco) e premi **TEST ▶**.
3. Il gioco salta al Boss III dell'Ante corrente con quel malus forzato (`AUTOMATICO` = estrazione normale, `NESSUN MALUS` = disattivato).
4. Per verificarli senza giocare davvero, in console si può fare:
   ```js
   adminGimmickOverride = 'PACMAN';   // oppure SPACE_INVADERS / TETRIS / BUBBLE_BOBBLE
   gimmickPickCache.clear();
   adminJumpToBoss(gameState.ante, 3);
   ```

## Idee per il futuro (non ancora fatte)

- **Space Invaders**: formazione di invasori a griglia che si sposta a scatti e accelera.
- **Pac-Man**: fantasmi che inseguono Pac-Man e una "power pellet" che lo rende innocuo per pochi secondi.
- **Tetris**: righe complete che esplodono e puliscono il tavolo, con combo.
- **Bubble Bobble**: bolle che intrappolano la pallina per qualche istante prima dello sparo.
- Audio: traccia musica dedicata per ogni minigioco, attivata/scambiata con `audio.setBossMusicMode`.
