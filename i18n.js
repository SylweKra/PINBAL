/* i18n.js — Italian / English dictionary (temporary complete version) */
(function(global) {
  'use strict';
  const STORAGE_KEY = 'pinball_lang_v1';
  const DEFAULT_LANG = 'it';

  const EN = {
    'NUOVA PARTITA': 'NEW GAME', '▶ NUOVA PARTITA': '▶ NEW GAME', 'CONTINUA PARTITA SALVATA': 'CONTINUE SAVED RUN',
    'DIFFICOLTÀ': 'DIFFICULTY', 'COMPLETA LE ANTE PER SBLOCCARE': 'FINISH ANTES TO UNLOCK',
    'FACILE': 'EASY', 'MEDIA': 'MEDIUM', 'DIFFICILE': 'HARD',
    'Obiettivi dimezzati (50%) · 8 Ante · Ideale per completare la prima scalata.': 'Halved targets (50%) · 8 Antes · For a first win.',
    'Obiettivi standard (100%) · 8 Ante · L\'esperienza Roguelike classica.': 'Standard targets (100%) · 8 Antes · Classic roguelike experience.',
    'Solo Boss Finali con Maledizioni · 6 Ante · Dalla V Ante DOPPIO MALUS (+7 PT & 2 ◆)! +1 Pallina Iniziale extra!': 'Final bosses only with curses · 6 Antes · DOUBLE MALUS from Ante V (+7 PTS & 2 ◆)! +1 starting ball!',
    'VOLUMI': 'VOLUME', 'ESCI': 'EXIT', 'PERSONAL BEST // MIGLIOR RUN': 'PERSONAL BEST // TOP RUN',
    'NESSUNA RUN': 'NO RUN YET', 'PUNTEGGIO MAX': 'BEST SCORE', 'SFERE PRESE': 'SPHERES TAKEN', 'SOLDI TOTALI': 'TOTAL CASH',
    'SIGILLI': 'SEALS', 'Storico recente: nessuna partita completata.': 'Recent history: no completed runs.',

    'OBIETTIVO:': 'TARGET:', 'PREMIO: +{0} PT VITTORIA': 'REWARD: +{0} VICTORY PTS',
    'PREMIO: +{0} PT & 1 SIGILLO ◆': 'REWARD: +{0} PTS & 1 SEAL ◆',
    'PREMIO: +{0} PT & {1} SIGILLI ◆': 'REWARD: +{0} PTS & {1} SEALS ◆',
    '+{0} PT VITTORIA{1} & +1 SIGILLO ◆!': '+{0} VICTORY PTS{1} & +1 SEAL ◆!',
    '+{0} PT VITTORIA{1} & +{2} SIGILLI ◆!': '+{0} VICTORY PTS{1} & +{2} SEALS ◆!',
    'PALLINE': 'BALLS', 'PALLE': 'BALLS', 'TOTALE': 'TOTAL', 'SOLDI': 'CASH', 'ANTE': 'ANTE', 'BOSS': 'BOSS', 'ABILITÀ': 'SKILLS',
    'Punteggio': 'Score', 'PUNTI': 'POINTS', 'MOLT': 'MULT', 'BASE': 'BASE',
    'MINIBOSS I': 'MINIBOSS I', 'MEDIUM BOSS II': 'MEDIUM BOSS II', 'BOSS FINALE III': 'FINAL BOSS III',
    'FINALE': 'FINAL', 'ANTE {0}': 'ANTE {0}', 'SALTA BOSS ($20)': 'SKIP BOSS ($20)',
    'SALTA BOSS ($20 - HAI ${0})': 'SKIP BOSS ($20 - YOU HAVE ${0})',

    'REGOLAZIONE SUONI & SCHERMO': 'SOUND & SCREEN SETTINGS', 'IMPOSTAZIONI AUDIO': 'AUDIO SETTINGS',
    'VOLUME GENERALE': 'MASTER VOLUME', 'VOLUME MUSICA': 'MUSIC VOLUME', 'VOLUME EFFETTI': 'SFX VOLUME',
    'SCHERMO INTERO': 'FULLSCREEN', 'Attiva/disattiva fullscreen automatico': 'Enable/disable automatic fullscreen',
    'SALVA E CHIUDI': 'SAVE AND CLOSE', 'LINGUA': 'LANGUAGE', 'Italiano / English': 'Italian / English',

    'ALBERO ABILITÀ': 'SKILL TREE', 'COSTELLAZIONE ABILITÀ': 'SKILL CONSTELLATION',
    'PT VICTORIA': 'VICTORY PTS', 'PT VITTORIA': 'VICTORY PTS', 'SIGILLI ◆': 'SEALS ◆', 'SOLDI $': 'CASH $',
    'NUCLEO': 'CORE', 'ANNULLA SELEZIONE': 'CLEAR SELECTION', 'CONFERMA ACQUISTI (0)': 'CONFIRM PURCHASES (0)',
    'POTENZIAMENTO MAX': 'MAX LEVEL', 'NUOVO': 'NEW', 'ATTIVO': 'ACTIVE', 'LV {0}': 'LV {0}',
    'ROTELLA: ZOOM': 'WHEEL: ZOOM', 'TRASCINA: MUOVI': 'DRAG: PAN',

    'CONGRATULAZIONI!': 'CONGRATULATIONS!', 'GAME OVER': 'GAME OVER',
    'PALLINE ESAURITE // SCONFITTA': 'OUT OF BALLS // DEFEAT', 'RIPROVA': 'TRY AGAIN',
    'TORNA AL MAIN MENU': 'BACK TO MAIN MENU', 'TORNA AL MENU': 'BACK TO MENU',

    'OBIETTIVO RAGGIUNTO!': 'TARGET REACHED!', 'TUNNEL MALEDETTO': 'CURSED TUNNEL',
    'FUNGHI ARRUGGINITI': 'RUSTED BUMPERS', 'GRAVITÀ PESANTE': 'HEAVY GRAVITY',
    'TASSA SUL RIMBALZO': 'BOUNCE TAX', 'SFERE FANTASMA': 'GHOST PELLETS',
    'LADRO DI PALLE': 'BALL THIEF', 'OBIETTIVO +35%': 'TARGET +35%',
    'LADRO DI TALENTI': 'TALENT THIEF', 'IL PIGRO': 'THE LAZY ONE',
    'GRAVITÀ ROVESCIATA': 'INVERTED GRAVITY', 'LUDOPATICO': 'GAMBLER',
    'IL CICCIONE': 'THE GLUTTON', 'E.T.': 'E.T.',

    'IL SENTINELLA': 'THE SENTINEL', 'LADRO DI ANIME': 'SOUL THIEF', 'LA GABBIA DI FERRO': 'THE IRON CAGE', 'IL BOIA DELLA SALA': 'THE ROOM EXECUTIONER',
    'NOME RISERVATO A UN PERSONAGGIO': 'NAME RESERVED FOR A CHARACTER',
    'IL CONTABILE CIECO': 'THE BLIND ACCOUNTANT', 'LA FORNACE RUGGINE': 'THE RUST FURNACE', 'IL MAESTRO DELLE CATENE': 'THE CHAIN MASTER',
    'L\'ESATTORE D\'OSSA': 'THE BONE TAX COLLECTOR', 'IL PENDOLO NERO': 'THE BLACK PENDULUM', 'IL CROUPIER DANNATO': 'THE DAMNED CROUPIER',
    'LA BESTIA D\'OTTONE': 'THE BRASS BEAST', 'IL SILENZIATORE': 'THE SILENCER', 'IL RE DELLO SCANTINATO': 'THE BASEMENT KING',

    'SFERE PAC-MAN DENSE': 'DENSE PAC-MAN SPHERES', 'ZECCA ARRUGGINITA': 'RUSTED MINT', 'PIOGGIA DI SFERE': 'SPHERE DOWNPOUR',
    'VENA AUREA': 'GOLDEN VEIN', 'FUNGHI MOLTIPLICATORI': 'MULTIPLIER BUMPERS',
    'NUCLEO INCANDESCENTE': 'INCANDESCENT CORE', 'FIONDE AD ALTA TENSIONE': 'HIGH-TENSION SLINGSHOTS',
    'PALLINE INIZIALI': 'STARTING BALLS', 'SINERGIA SFERE': 'SPHERE SYNERGY', 'CALAMITA AUREA': 'GOLDEN MAGNET',
    'RENDITA DEL TAVOLO': 'TABLE INTEREST', 'MAESTRIA DELLA RAMPA': 'RAMP MASTERY', 'ECO DEL TUNNEL': 'TUNNEL ECHO',
    'ALCHIMIA DORATA': 'GOLDEN ALCHEMY', 'FUNGHI SOVRACCARICHI': 'OVERCHARGED BUMPERS', 'FRENESIA DELLE PALETTE': 'FLIPPER FRENZY',
    'INGRANAGGI COMBO': 'COMBO GEARS', 'SCINTILLA A CATENA': 'CHAIN SPARK', 'SALVA PALLINA': 'BALL SAVER',
    'CONVERSIONE PALLINE': 'BALL CONVERSION', 'NUCLEO INFUOCATO': 'FIERY CORE', 'SFERE VERDI POTERI': 'GREEN POWER SPHERES',
    'SLANCIO DELLA MOLLA': 'PLUNGER LAUNCH', 'SLANCIO PERFETTO': 'PERFECT MOMENTUM', 'TEMPO PERFETTO': 'PERFECT TIMING',
    'DECRETO REALE': 'ROYAL DECREE', 'EVOLUZIONE POTERI VERDI': 'GREEN POWER EVOLUTION', 'MULTIPALLA VERDE': 'GREEN MULTIBALL',
    'PALLA FORTUNATA SUPREMA': 'SUPREME LUCKY BALL', 'TEMPESTA DI RIMBALZI': 'BOUNCE STORM', 'PALLA GIGANTE VERDE': 'GIANT GREEN BALL',
    'ORBITA COSMICA': 'COSMIC ORBIT', 'SOFFIO DEL DRAGO': 'DRAGON BREATH', 'RINASCITA DELLA FENICE': 'PHOENIX REBIRTH',
    'INGRANAGGI DA OUTLANE': 'OUTLANE GEARS', 'INGRANAGGI OLEATI': 'OILED GEARS', 'PALLA DI FERRO': 'IRON BALL',
    'FIONDE RIPRISTINATE': 'RESTORED SLINGSHOTS', 'RAMPE AGGIUNTIVE': 'EXTRA RAMPS', 'FUNGHI EXTRA SUL TAVOLO': 'EXTRA TABLE BUMPERS',
    'RESURREZIONE SPETTRALE': 'SPECTRAL RESURRECTION', 'CALIBRO PESANTE': 'HEAVY CALIBER', 'RISERVA AUREA': 'GOLDEN RESERVE', 'SABOTAGGIO LASER': 'LASER SABOTAGE',
    'CONGELAMENTO': 'FREEZE',
    'Congela il nucleo: la pallina <b>non si fonde più</b> a 100x Molt e il moltiplicatore può continuare a salire. Rimuove NUCLEO INCANDESCENTE. Sbloccabile dopo <b>10.000.000 Punti</b>.': 'Freezes the core: the ball <b>no longer melts</b> at 100x Mult and the multiplier can keep climbing. Removes INCANDESCENT CORE. Unlocked after <b>10,000,000 Points</b>.',
    'COSTO: {0} ◆ + ${1}': 'COST: {0} ◆ + ${1}',
    'CONGELAMENTO ATTIVO: NUCLEO INCANDESCENTE NON DISPONIBILE': 'FREEZE ACTIVE: INCANDESCENT CORE NOT AVAILABLE',
    'CONGELAMENTO ATTIVATO: NUCLEO INCANDESCENTE RIMOSSO (+{0} PT)': 'FREEZE ACTIVATED: INCANDESCENT CORE REMOVED (+{0} PTS)',

    'CONTINUA ({0} · ANTE {1} · BOSS {2})': 'CONTINUE ({0} · ANTE {1} · BOSS {2})',
    'ULTIMO COLPO INCASSATO: +{0} · TOTALE: {1}': 'LAST SHOT BANKED: +{0} · TOTAL: {1}',
    'CORRUZIONE PAGATA: BOSS SUPERATO CON $20': 'BRIBE PAID: BOSS CLEARED WITH $20',
    'SALTA IL BOSS': 'SKIP BOSS', 'PARTITA RIPRESA': 'RUN RESUMED', 'RIPRISTINATO ALL\'ULTIMO TIRO': 'RESTORED TO LAST SHOT',
    'MODALITÀ INFINITA ATTIVA!': 'ENDLESS MODE ACTIVE!', 'MULTIPALLA VERDE!': 'GREEN MULTIBALL!',
    'VELOCITÀ POTENZIATA!': 'SPEED BOOST!', 'NUCLEO MAGNETICO!': 'MAGNET CORE!', 'SOVRACCARICO +MOLT!': 'MULT SURGE!', 'PALLA FORTUNATA! 2X': 'LUCKY BALL! 2X',
    'VELOCITÀ POTENZIATA': 'SPEED BOOST', 'PALLA FORTUNATA': 'LUCKY BALL', 'NUCLEO MAGNETICO': 'MAGNET CORE', 'SOVRACCARICO MOLT': 'MULT SURGE',
    'PALLINA LANCIATA!': 'BALL LAUNCHED!',
    'SURRISCALDAMENTO: a {0}x Molt la pallina si fonde!': 'OVERHEAT: the ball melts at {0}x Mult!',

    'MALUS BOSS FINALE III': 'FINAL BOSS III MALUS', 'MODIFICATORE DEL BOSS': 'BOSS MODIFIER', 'HO CAPITO': 'GOT IT',
    'AFFRONTA IL BOSS FINALE': 'FACE THE FINAL BOSS', 'PUNTEGGIO DA BATTERE': 'SCORE TO BEAT', 'MALUS ATTIVO:': 'ACTIVE MALUS:',

    // === Descrizioni maledizioni (BOSS_CURSES) ===
    'Entrare nel tunnel sotterraneo dimezza i Punti attuali!': 'Entering the underground tunnel halves your current Points!',
    'I funghi respingenti danno solo metà dei Punti e nessun Molt!': 'Bumpers give only half the Points and no Mult!',
    'La pallina cade più velocemente verso il buco centrale!': 'The ball falls faster toward the center hole!',
    'Ogni colpo delle palette sottrae -15 Punti!': 'Every flipper hit deducts -15 Points!',
    'Le sfere bianche impiegano il doppio del tempo a riapparire!': 'White spheres take twice as long to respawn!',

    // === Descrizioni gimmick boss minori ===
    'Rubi una pallina: inizi lo scontro con una pallina in meno.': 'Steals a ball: you start the fight with one ball less.',
    'Boss ciccione: l\'obiettivo richiede il 35% di Punti in più!': 'Chubby boss: the target needs 35% more Points!',
    'Disattiva una delle tue abilità per tutto lo scontro.': 'Disables one of your skills for the whole fight.',
    'Poco motivato: l\'obiettivo richiede il 25% di Punti in meno.': 'Unmotivated: the target needs 25% less Points.',
    'Il tavolo si capovolge: la pallina cade verso l\'alto e si gioca a testa in giù per tutto lo scontro!': 'The table flips: the ball falls upward and you play upside-down for the whole fight!',
    'Ruba oggetti dal tavolo per tutto lo scontro (mai le palette).': 'Steals objects from the table all fight (never the flippers).',
    'SPACE INVADERS': 'SPACE INVADERS',
    'Una navicella aliena veloce pattuglia il tavolo e spara spesso: ogni colpo ti toglie 250 Punti e respinge la pallina!': 'A fast alien ship patrols the table and fires often: each hit costs you 250 Points and knocks the ball back!',
    'PAC-MAN': 'PAC-MAN',
    'Pac-Man gira per tutto il tavolo e mangia le sfere bianche: restano fuori gioco più a lungo!': 'Pac-Man roams the whole table eating white spheres: they stay out of play longer!',
    'TETRIS': 'TETRIS',
    'Piovono blocchi colorati: ogni blocco spinge la pallina ma trapassa gli oggetti del tavolo!': 'Colored blocks rain down: every block pushes the ball but passes through the table objects!',
    'BUBBLE BOBBLE': 'BUBBLE BOBBLE',
    'Un braccio meccanico scende dall\'alto: se ti afferra, spara la pallina in un punto a caso!': 'A mechanical arm drops from above: if it grabs you, it shoots the ball to a random spot!',

    // === Frasi composte del Gambler / Ladro di Talenti ===
    ' e ': ' and ', '2 funghi': '2 bumpers', 'le rampe': 'the ramps', 'il tunnel': 'the tunnel', 'le fionde': 'the slingshots',
    'Ha rubato dal tavolo: {0}.': 'Stole from the table: {0}.',
    'Abilità disattivata per questo scontro: {0}.': 'Skill disabled for this fight: {0}.',
    '{0}: {1} DISATTIVATA': '{0}: {1} DISABLED',
    '{0}: RUBATO {1}': '{0}: STOLE {1}',
    'Non hai abilità attive da rubare: il boss non riesce a indebolirti.': 'No active skills to steal: the boss cannot weaken you.',
    'Non hai palline da rubare: nessun effetto.': 'You have no balls to steal: no effect.',

    // === Introduzione Boss Finale ===
    'MALEDIZIONE OSCURA': 'DARK CURSE',
    'Il Boss Finale scatena tutta la sua furia!': 'The Final Boss unleashes all its fury!',

    // === Template dinamici boss / banner / riepilogo ===
    'ANTE {0} · BOSS {1} ({2})': 'ANTE {0} · BOSS {1} ({2})',
    'BOSS {0}: {1}': 'BOSS {0}: {1}', 'BOSS {0}: {1} (SALTATO)': 'BOSS {0}: {1} (SKIPPED)',
    'BOSS FINALE {0}: {1}!': 'FINAL BOSS {0}: {1}!', 'SALTATO (-$20)': 'SKIPPED (-$20)',
    'PROSSIMO BOSS ▶': 'NEXT BOSS ▶', 'TORNA AL TAVOLO ▶': 'BACK TO TABLE ▶',

    // === Schermata titolo ===
    'EDIZIONE ARCADE // CRT 1989': 'ARCADE EDITION // CRT 1989',

    // === Menu di pausa ===
    'GIOCO IN PAUSA // AUDIO MUTATO': 'GAME PAUSED // AUDIO MUTED', 'PAUSA': 'PAUSED',
    '▶ RIPRENDI [ESC]': '▶ RESUME [ESC]', '↺ RIPRISTINA ULTIMO TIRO': '↺ RESTORE LAST SHOT',
    'SALVA ED ESCI AL MENU': 'SAVE & EXIT TO MENU',

    // === Game Over ===
    'NUOVA PARTITA ▶': 'NEW GAME ▶', 'NUOVO RECORD PERSONALE!': 'NEW PERSONAL RECORD!',
    'UCCISO DA:': 'KILLED BY:', 'PUNTEGGIO MAX:': 'BEST SCORE:', 'OBIETTIVO BOSS:': 'BOSS TARGET:',
    'SFERE PRESE:': 'SPHERES TAKEN:', 'SOLDI / SIGILLI:': 'CASH / SEALS:',

    // === Riepilogo round ===
    'OBIETTIVO SUPERATO // VITTORIA': 'TARGET REACHED // VICTORY',
    'PUNTEGGIO RAGGIUNTO:': 'SCORE REACHED:', 'ULTIMO COLPO INCASSATO': 'LAST SHOT BANKED',
    'RICOMPENSA OTTENUTA:': 'REWARD EARNED:', 'APRI ALBERO ABILITÀ ▶': 'OPEN SKILL TREE ▶',
    '+2 PUNTI VITTORIA OTTENUTI': '+2 VICTORY PTS EARNED',

    // === Albero abilità (chrome) ===
    'COSTELLAZIONE DELLE ABILITÀ': 'SKILL CONSTELLATION',
    'Espandi la stella dei potenziamenti con Punti Vittoria, Soldi e Sigilli': 'Expand the upgrade star with Victory Points, Cash and Seals',
    'PT VITTORIA:': 'VICTORY PTS:', 'SOLDI:': 'CASH:', 'SIGILLI:': 'SEALS:',
    'Passa il cursore su un nodo della costellazione per leggerne l\'effetto, oppure clicca per potenziare e svelare nuovi rami!': 'Hover a constellation node to read its effect, or click to upgrade and reveal new branches!',
    'PROSSIMO SCONTRO:': 'NEXT FIGHT:', '— Obiettivo:': '— Target:',
    '↺ ANNULLA SELEZIONE': '↺ CLEAR SELECTION', 'CENTRA': 'CENTER',
    'COSTO: ${0}': 'COST: ${0}', 'COSTO: {0} {1}': 'COST: {0} {1}',
    ' [+{0} IN CODA]': ' [+{0} QUEUED]', 'SIGILLO ◆': 'SEAL ◆',

    // === Congratulazioni / Ante ===
    'CAMPAGNA COMPLETATA // TRIONFO': 'CAMPAIGN COMPLETE // TRIUMPH',
    'Hai completato tutte le {0} Ante in difficoltà {1}!': 'You completed all {0} Antes on {1} difficulty!',
    'NUOVA DIFFICOLTÀ SBLOCCATA!': 'NEW DIFFICULTY UNLOCKED!',
    'DIFFICOLTÀ MEDIA DISPONIBILE NEL MENU': 'MEDIUM DIFFICULTY AVAILABLE IN MENU',
    'DIFFICOLTÀ MEDIA SBLOCCATA!': 'MEDIUM DIFFICULTY UNLOCKED!',
    'DIFFICOLTÀ DIFFICILE SBLOCCATA!': 'HARD DIFFICULTY UNLOCKED!',
    'DIFFICOLTÀ:': 'DIFFICULTY:', 'PUNTEGGIO ULTIMO BOSS:': 'LAST BOSS SCORE:',
    'RISORSE ACCUMULATE:': 'ACCUMULATED RESOURCES:',
    '∞ CONTINUA ALL\'INFINITO': '∞ CONTINUE ENDLESSLY',
    'CONCLUDI PARTITA E TORNA AL MENU': 'END RUN AND RETURN TO MENU',

    // === Selettore difficoltà ===
    'TUTTE SBLOCCATE': 'ALL UNLOCKED', 'FINISCI MEDIA PER DIFFICILE': 'CLEAR MEDIUM TO UNLOCK HARD',
    'FINISCI FACILE PER MEDIA': 'CLEAR EASY TO UNLOCK MEDIUM',
    'Obiettivi dimezzati (50%) · 8 Ante · Ideale per la prima vittoria.': 'Halved targets (50%) · 8 Antes · Ideal for a first win.',

    // === Tutorial guidato ===
    'GUIDA {0} / {1}': 'GUIDE {0} / {1}', 'INIZIA PARTITA': 'START GAME', 'AVANTI': 'NEXT', 'SALTA': 'SKIP',
    '1. IL TAVOLO DA FLIPPER': '1. THE PINBALL TABLE',
    'Tieni premuto SPAZIO (o tocca a destra su telefono) per caricare la molla e lanciare la pallina. Usa le palette con ← / → (o tocca sinistra/destra) per colpirla e raccogliere sfere!': 'Hold SPACE (or tap right on mobile) to charge the plunger and launch the ball. Use the flippers with ← / → (or tap left/right) to hit it and collect spheres!',
    '2. CHI DEVI BATTERE': '2. WHO TO BEAT',
    'Questo è il Boss attuale con il suo OBIETTIVO di punti. Ogni Ante ha 3 Boss (I, II e III). Quando raggiungi i punti richiesti vinci il round e ottieni Punti Vittoria!': 'This is the current Boss with its points TARGET. Every Ante has 3 Bosses (I, II and III). When you reach the required points you win the round and earn Victory Points!',
    '3. PUNTI X MOLTIPLICATORE': '3. POINTS X MULTIPLIER',
    'Colpendo funghi, rampe e sfere accumuli PUNTI (blu) e aumenti il MOLTIPLICATORE (rosso). Quando la pallina cade nel drain, PUNTI × MOLT vengono incassati nel Punteggio Totale! Attenzione: a 100x Molt la pallina si surriscalda e si fonde — con l\'abilità NUCLEO INCANDESCENTE la fusione diventa una detonazione che regala punti.': 'Hitting bumpers, ramps and spheres earns POINTS (blue) and raises the MULTIPLIER (red). When the ball drains, POINTS × MULT are banked into the Total Score! Careful: at 100x Mult the ball overheats and melts — with the INCANDESCENT CORE skill the melt becomes a detonation that grants points.',
    '4. L\'ALBERO DELLE ABILITÀ': '4. THE SKILL TREE',
    'Cliccando su ABILITÀ (o alla fine di ogni Boss) apri la Costellazione: qui compri potenziamenti usando Punti Vittoria, Soldi ($) raccolti sul tavolo e Sigilli (◆) dei Boss finali!': 'Clicking SKILLS (or at the end of each Boss) opens the Constellation: here you buy upgrades using Victory Points, Cash ($) collected on the table and Seals (◆) from final bosses!',
    '5. COMANDI GAMEPAD': '5. GAMEPAD CONTROLS',
    'Con un controller collegato: LT/LB o D-Pad SINISTRA per la paletta sinistra, RT/RB o D-Pad DESTRA per la destra, A per caricare e lanciare la pallina (e per il TEMPO PERFETTO), START per la pausa. Nei menu usa D-Pad SU/GIU e A per confermare.': 'With a controller connected: LT/LB or D-Pad LEFT for the left flipper, RT/RB or D-Pad RIGHT for the right one, A to charge and launch the ball (and for PERFECT TIMING), START to pause. In menus use D-Pad UP/DOWN and A to confirm.',
    '6. TUTTO PRONTO!': '6. ALL SET!',
    'Non perdere tutte le palline prima di raggiungere l\'obiettivo del Boss. Clicca su INIZIA PARTITA e buona fortuna!': 'Don\'t lose all your balls before reaching the Boss target. Click START GAME and good luck!',

    // === Controlli (modalità Controlli, tastiera/gamepad/touch) ===
    'CONTROLLI': 'CONTROLS', 'COMANDI // CONSOLE & PC': 'CONTROLS // CONSOLE & PC',
    'NESSUN GAMEPAD RILEVATO': 'NO GAMEPAD DETECTED', 'GAMEPAD COLLEGATO': 'GAMEPAD CONNECTED',
    'GAMEPAD (CONSOLE)': 'GAMEPAD (CONSOLE)', 'TASTIERA': 'KEYBOARD', 'TOUCH': 'TOUCH',
    'LT / LB oppure D-Pad SINISTRA: paletta SINISTRA': 'LT / LB or D-Pad LEFT: LEFT flipper',
    'RT / RB oppure D-Pad DESTRA: paletta DESTRA': 'RT / RB or D-Pad RIGHT: RIGHT flipper',
    'A (tieni premuto e rilascia): carica e lancia la pallina': 'A (hold and release): charge and launch the ball',
    'A al contatto con la fionda: TEMPO PERFETTO': 'A as the ball touches the slingshot: PERFECT TIMING',
    'START: pausa / riprendi': 'START: pause / resume',
    'D-Pad SU / GIU nei menu: sposta la selezione · A: conferma': 'D-Pad UP / DOWN in menus: move selection · A: confirm',
    'D-Pad in ALBERO ABILITÀ / MERCATO NERO: sposta la selezione · A: attiva': 'D-Pad in SKILL TREE / BLACK MARKET: move selection · A: activate',
    'BACK, Y o levetta in alto: seleziona ABILITÀ / VOLUMI / AUDIO · D-Pad o levetta: scegli · A: attiva': 'BACK, Y or left stick up: select SKILLS / VOLUME / AUDIO · D-Pad or stick: choose · A: activate',
    'Pannello VOLUMI: D-Pad SU/GIU sceglie il cursore · SINISTRA/DESTRA o levetta sinistra: regola il volume': 'VOLUME panel: D-Pad UP/DOWN picks the slider · LEFT/RIGHT or left stick: adjust volume',
    'Levetta sinistra: naviga i menu, l\'albero abilità e il Mercato Nero come il D-Pad': 'Left stick: navigates menus, skill tree and Black Market like the D-Pad',
    'B: torna indietro / chiude il pannello aperto (es. Mercato Nero)': 'B: go back / close the open panel (e.g. Black Market)',
    'FRECCIA SINISTRA / DESTRA (o A / D): palette': 'LEFT / RIGHT ARROW (or A / D): flippers',
    'SPAZIO (o FRECCIA GIU / S): tieni premuto per caricare, rilascia per lanciare': 'SPACE (or DOWN ARROW / S): hold to charge, release to launch',
    'SPAZIO al contatto con la fionda: TEMPO PERFETTO': 'SPACE as the ball touches the slingshot: PERFECT TIMING',
    'ESC: pausa': 'ESC: pause',
    'SPAZIO / INVIO: avanza nei menu e nei tutorial': 'SPACE / ENTER: advance in menus and tutorials',
    'FRECCE in ALBERO ABILITÀ / MERCATO NERO: sposta la selezione · INVIO/SPAZIO: attiva': 'ARROWS in SKILL TREE / BLACK MARKET: move selection · ENTER/SPACE: activate',
    'Tocca a SINISTRA / DESTRA del tavolo: palette': 'Tap LEFT / RIGHT of the table: flippers',
    'Tocca in basso a DESTRA e tieni premuto: molla': 'Tap bottom RIGHT and hold: plunger',

    // === Tutorial contestuale della Costellazione (Sigilli / Palline) ===
    'CONSIGLIO': 'TIP', 'HO CAPITO ▶': 'GOT IT ▶',
    'LA PALLINA IN PIÙ': 'THE EXTRA BALL',
    'Hai abbastanza Punti Vittoria per sbloccare PALLINE INIZIALI: il nodo illuminato qui a fianco ti fa partire con una pallina in più contro ogni Boss. Selezionalo e conferma l\'acquisto con il pulsante in basso.': 'You have enough Victory Points to unlock STARTING BALLS: the highlighted node next to it lets you start every Boss with an extra ball. Select it and confirm the purchase with the button below.',
    'LE ABILITÀ DEI SIGILLI': 'SEAL SKILLS',
    'Hai vinto il tuo primo SIGILLO ◆! Le abilità illuminate si acquistano con i Sigilli: scegline una, selezionala e conferma l\'acquisto con il pulsante in basso.': 'You won your first SEAL ◆! The highlighted skills are bought with Seals: pick one, select it and confirm the purchase with the button below.',
    'NUOVA DIFFICOLTÀ': 'NEW DIFFICULTY',
    'DIFFICOLTÀ MEDIA SBLOCCATA': 'MEDIUM DIFFICULTY UNLOCKED',
    'Hai completato una partita in FACILE! Ora puoi scegliere MEDIA (o DIFFICILE). In queste difficoltà si sblocca anche il MERCATO NERO: compra Sigilli ◆ a $50 oppure massimizza con i soldi le abilità che possiedi.': 'You completed a run on EASY! Now you can pick MEDIUM (or HARD). These difficulties also unlock the BLACK MARKET: buy Seals ◆ for $50 or max out your skills with cash.',
    'MERCATO NERO': 'BLACK MARKET',
    'IL MERCATO NERO': 'THE BLACK MARKET',
    'Qui puoi fare due cose: comprare SIGILLI ◆ a $50 l\'uno oppure usare i soldi per portare al LIVELLO MASSIMO le abilità che possiedi. Premi MERCATO NERO per entrare.': 'Here you can do two things: buy SEALS ◆ for $50 each or spend cash to max out the skills you own. Press BLACK MARKET to enter.',
    'COMPRA E POTENZIA': 'BUY AND MAX OUT',
    'In alto compri un SIGILLO ◆ per $50. Le tre offerte al centro portano al LIVELLO MASSIMO un\'abilità che possiedi (a $40 per ogni livello mancante). In basso vedi i tuoi Soldi e Sigilli.': 'At the top you buy a SEAL ◆ for $50. The three offers in the middle max out a skill you own ($40 per missing level). At the bottom you see your Cash and Seals.',

    // === Introduzione Boss Finale ===
    '· BOSS FINALE III': '· FINAL BOSS III',

    // === Admin (menu segreto) ===
    'MODALITÀ ADMIN': 'ADMIN MODE', 'CHIUDI': 'CLOSE', 'SALTA AL BOSS': 'JUMP TO BOSS',
    'VAI': 'GO', 'SALTA AL FINALE': 'JUMP TO FINAL', 'BOSS CORRENTE': 'CURRENT BOSS',
    'NOME': 'NAME', 'OBIETTIVO': 'TARGET', 'APPLICA': 'APPLY', 'RIMUOVI OBIETTIVO FORZATO': 'REMOVE FORCED TARGET',
    'RISORSE': 'RESOURCES', 'RECORD': 'RECORDS', 'AZZERA HIGHSCORE': 'RESET HIGHSCORE',
    'RESET TOTALE PROGRESSI': 'RESET ALL PROGRESS', 'SBLOCCA TUTTE': 'UNLOCK ALL', 'AZZERA': 'RESET',

    // === Classifica globale (leaderboard condivisa) ===
    'CLASSIFICA GLOBALE': 'GLOBAL LEADERBOARD', 'IL TUO NOME': 'YOUR NAME', 'PUBBLICA': 'PUBLISH',
    'IL TUO RECORD: {0} PT': 'YOUR RECORD: {0} PTS',
    'Caricamento classifica…': 'Loading leaderboard…', 'Invio in corso…': 'Sending…',
    'Record pubblicato! Grazie {0}.': 'Score published! Thanks {0}.',
    'Classifica non ancora configurata.': 'Leaderboard not configured yet.',
    'Inserisci un nome (2-16 caratteri).': 'Enter a name (2-16 characters).',
    'Errore di connessione. Riprova.': 'Connection error. Try again.',
    'Errore di connessione.': 'Connection error.',
    'Errore del server ({0}).': 'Server error ({0}).',
    'Punteggio non valido.': 'Invalid score.',
    'Nessun record ancora. Sii il primo!': 'No scores yet. Be the first!',
    'AGGIORNA': 'REFRESH',

    // === Collezione / Statistiche da nerd ===
    'COLLEZIONE': 'COLLECTION', 'COLLEZIONE // ARCHIVIO': 'COLLECTION // ARCHIVE',
    'STATISTICHE DA NERD': 'NERD STATS', 'BOSS SCONFITTI': 'BOSSES DEFEATED',
    'BOSS SCOPERTI': 'BOSSES FOUND', 'RUN GIOCATE': 'RUNS PLAYED',
    'ANTE PIÙ AVANZATA': 'FURTHEST ANTE', 'SFERE TOTALI': 'TOTAL SPHERES',
    'SIGILLI TOTALI': 'TOTAL SEALS', 'MIGLIOR PUNTEGGIO': 'BEST SCORE',
    'MIGLIOR FACILE': 'BEST EASY', 'MIGLIOR MEDIA': 'BEST MEDIUM', 'MIGLIOR DIFFICILE': 'BEST HARD',
    'ANTE {0} · BOSS {1}': 'ANTE {0} · BOSS {1}', 'Nessun boss sconfitto ancora.': 'No bosses defeated yet.'
  };

  const DICTS = { it: null, en: EN };
  const state = { lang: DEFAULT_LANG, textNodes: new WeakMap(), attrNodes: new WeakMap() };

  function tr(template, ...args) {
    const key = String(template);
    const dict = DICTS[state.lang];
    const out = dict && Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : key;
    return out.replace(/\{(\d+)\}/g, (m, i) => args[Number(i)] === undefined ? m : String(args[Number(i)]));
  }
  function lang() { return state.lang; }
  function setLang(next) { state.lang = DICTS[next] !== undefined ? next : DEFAULT_LANG; try { localStorage.setItem(STORAGE_KEY, state.lang); } catch(e){} document.documentElement.lang = state.lang; apply(); global.dispatchEvent(new CustomEvent('i18n:changed', { detail: { lang: state.lang } })); return state.lang; }
  function loadLang() { let v=DEFAULT_LANG; try { const s=localStorage.getItem(STORAGE_KEY); if(s && DICTS[s]!==undefined) v=s; } catch(e){} state.lang=v; document.documentElement.lang=v; return v; }

  function apply(root) {
    const scope=root&&root.nodeType===1?root:document.body;
    if(!scope) return;
    const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT,{acceptNode(node){const p=node.parentElement;if(!p)return NodeFilter.FILTER_REJECT;if(p.closest('script,style,canvas,svg,#boss-sprite-canvas,[data-i18n-skip]'))return NodeFilter.FILTER_REJECT;return node.nodeValue&&node.nodeValue.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}});
    const nodes=[]; while(walker.nextNode())nodes.push(walker.currentNode);
    nodes.forEach(node=>{const src=node.nodeValue;const core=src.trim();if(!core)return;const out=tr(core);if(src!==out)node.nodeValue=src.replace(core,out);});
    scope.querySelectorAll&&scope.querySelectorAll('[title],[placeholder],[aria-label]').forEach(el=>{['title','placeholder','aria-label'].forEach(attr=>{if(el.hasAttribute(attr)){const src=el.getAttribute(attr);const out=tr(src);if(src!==out)el.setAttribute(attr,out);}});});
  }
  function pick(it,en){return state.lang==='en'?en:it;}

  loadLang();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>apply());else apply();
  global.i18n={tr,apply,setLang,lang,loadLang,pick,SUPPORTED:Object.keys(DICTS)};
  global.tr=tr; global.tp=pick;
})(window);