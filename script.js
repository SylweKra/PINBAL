    /**
     * =========================================================================
     * AUDIO ENGINE RETRÒ: MUSICA + EFFETTI + SUONO HALLOWEEN RESURREZIONE
     * =========================================================================
     */
    class RetroAudio {
      constructor() {
        this.ctx = null;
        this.muted = false;
        this.pausedMute = false;
        this.masterVolume = 1.0;
        this.musicVolume = 1.0;
        this.sfxVolume = 0.72;
        this.bgmTimer = null;
        this.bgmStep = 0;
        this.bgmRunning = false;
        this.bossMode = false;
      }

      init() {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            this.ctx = new AudioCtx();
          }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
        this.startBGM();
      }

      setBossMusicMode(isBoss) {
        this.bossMode = isBoss;
      }

      toggleMute() {
        this.muted = !this.muted;
        return this.muted;
      }

      setPausedMute(isPaused) {
        this.pausedMute = isPaused;
      }

      setVolumes(masterPct, musicPct, sfxPct) {
        this.masterVolume = Math.max(0, Math.min(1, masterPct / 100));
        this.musicVolume = Math.max(0, Math.min(1, musicPct / 100));
        this.sfxVolume = Math.max(0, Math.min(1, sfxPct / 100));
      }

      startBGM() {
        if (this.bgmRunning) return;
        this.bgmRunning = true;

        const normalBass = [110.0, 87.31, 130.81, 98.0];
        const normalMelody = [
          329.63, 261.63, 220.00, 261.63, 329.63, 392.00, 329.63, 261.63,
          349.23, 261.63, 220.00, 261.63, 349.23, 329.63, 261.63, 220.00,
          392.00, 329.63, 261.63, 329.63, 392.00, 440.00, 392.00, 329.63,
          293.66, 246.94, 196.00, 246.94, 293.66, 329.63, 293.66, 246.94
        ];

        const bossBass = [73.42, 77.78, 58.27, 55.0];
        const bossLead = [
          293.66, 311.13, 369.99, 311.13, 293.66, 220.00, 293.66, 369.99,
          311.13, 369.99, 440.00, 369.99, 311.13, 293.66, 233.08, 220.00,
          233.08, 293.66, 349.23, 293.66, 233.08, 174.61, 233.08, 293.66,
          220.00, 277.18, 329.63, 369.99, 440.00, 369.99, 329.63, 277.18
        ];

        this.bgmTimer = setInterval(() => {
          if (this.muted || this.pausedMute || !this.ctx || this.ctx.state !== 'running') return;
          const idx = this.bgmStep % 32;
          const bar = Math.floor(idx / 8);

          if (this.bossMode) {
            if (idx % 2 === 0) {
              const bFreq = bossBass[bar];
              this.playTone(bFreq, 'sawtooth', 0.18, 0.0085, null, 'music');
            }
            const lFreq = bossLead[idx];
            this.playTone(lFreq, 'triangle', 0.19, 0.0085, null, 'music');
            if (idx % 4 === 0) {
              this.playTone(55, 'sine', 0.22, 0.013, 32, 'music');
            }
          } else {
            if (idx % 4 === 0) {
              const bFreq = normalBass[bar];
              this.playTone(bFreq, 'sine', 0.42, 0.011, null, 'music');
            }
            const mFreq = normalMelody[idx];
            this.playTone(mFreq, 'triangle', 0.24, 0.0075, null, 'music');
            if (idx % 8 === 0) {
              this.playTone(mFreq * 0.5, 'sine', 0.35, 0.006, null, 'music');
            }
          }

          this.bgmStep++;
        }, 215);
      }

      playTone(freq, type, duration, vol = 0.1, slideTo = null, channel = 'sfx') {
        if (this.muted || this.pausedMute || !this.ctx) return;
        const chScale = channel === 'music' ? this.musicVolume : this.sfxVolume;
        const finalVol = vol * this.masterVolume * chScale;
        if (finalVol <= 0.0001) return;

        try {
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, now);
          if (slideTo) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
          }
          gain.gain.setValueAtTime(finalVol, now);
          gain.gain.exponentialRampToValueAtTime(0.0004, now + duration);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + duration);
        } catch (e) {}
      }

      playMechanicalClick(pitchFactor = 1) {
        this.playTone(980 * pitchFactor, 'square', 0.022, 0.055, 420 * pitchFactor, 'sfx');
      }

      playCarriageReturn() {
        const clicks = [0, 38, 76, 114];
        clicks.forEach((delay, idx) => {
          setTimeout(() => {
            this.playTone(860 + idx * 85, 'square', 0.024, 0.055, 360, 'sfx');
          }, delay);
        });
        setTimeout(() => {
          this.playTone(1760, 'triangle', 0.14, 0.065, 1740, 'sfx');
        }, 155);
        setTimeout(() => {
          this.playTone(145, 'sawtooth', 0.11, 0.08, 52, 'sfx');
        }, 225);
      }

      playLaserZap() {
        this.playTone(920, 'sawtooth', 0.18, 0.11, 110, 'sfx');
        setTimeout(() => this.playTone(460, 'square', 0.14, 0.09, 65, 'sfx'), 45);
      }

      // === SFX retrò dei minigiochi dei Boss III ===
      playInvaderShot() {
        this.playTone(1500, 'square', 0.06, 0.055, 520, 'sfx');
      }

      playInvaderHit() {
        this.playTone(150, 'square', 0.22, 0.1, 55, 'sfx');
        setTimeout(() => this.playTone(90, 'sawtooth', 0.16, 0.08, 40, 'sfx'), 60);
      }

      playPacChomp() {
        this.playTone(520, 'square', 0.045, 0.06, 300, 'sfx');
        setTimeout(() => this.playTone(380, 'square', 0.045, 0.05, 240, 'sfx'), 55);
      }

      playTetrisDrop() {
        this.playTone(240, 'triangle', 0.09, 0.07, 120, 'sfx');
      }

      playBubbleGrab() {
        this.playTone(240, 'sawtooth', 0.14, 0.08, 760, 'sfx');
        setTimeout(() => this.playTone(900, 'square', 0.1, 0.06, 300, 'sfx'), 110);
      }

      playFlipper() {
        if (this.muted || this.pausedMute || !this.ctx) return;
        const finalVol = 0.11 * this.masterVolume * this.sfxVolume;
        if (finalVol <= 0.0001) return;

        try {
          const now = this.ctx.currentTime;
          // Scatto solenoide elettromeccanico stile 3D Pinball Windows
          const osc1 = this.ctx.createOscillator();
          const gain1 = this.ctx.createGain();
          osc1.type = 'square';
          osc1.frequency.setValueAtTime(240, now);
          osc1.frequency.exponentialRampToValueAtTime(520, now + 0.024);
          osc1.frequency.exponentialRampToValueAtTime(115, now + 0.068);
          gain1.gain.setValueAtTime(finalVol, now);
          gain1.gain.exponentialRampToValueAtTime(0.0005, now + 0.072);
          osc1.connect(gain1);
          gain1.connect(this.ctx.destination);
          osc1.start(now);
          osc1.stop(now + 0.075);

          // Colpo metallico di fine corsa della paletta
          const osc2 = this.ctx.createOscillator();
          const gain2 = this.ctx.createGain();
          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(780, now + 0.018);
          osc2.frequency.exponentialRampToValueAtTime(190, now + 0.062);
          gain2.gain.setValueAtTime(finalVol * 0.85, now + 0.018);
          gain2.gain.exponentialRampToValueAtTime(0.0005, now + 0.066);
          osc2.connect(gain2);
          gain2.connect(this.ctx.destination);
          osc2.start(now + 0.018);
          osc2.stop(now + 0.07);
        } catch (e) {}
      }

      playFlipperMultProc() {
        if (this.muted || this.pausedMute || !this.ctx) return;
        const finalVol = 0.13 * this.masterVolume * this.sfxVolume;
        if (finalVol <= 0.0001) return;

        // Scarica energetica sulla paletta quando attiva Frenesia delle Palette
        this.playTone(587.33, 'square', 0.075, 0.09, 880, 'sfx');
        setTimeout(() => {
          this.playTone(880, 'triangle', 0.12, 0.095, 1174.66, 'sfx');
        }, 42);
      }

      playMultStepSound(currentMult) {
        if (this.muted || this.pausedMute || !this.ctx) return;
        const finalVol = 0.11 * this.masterVolume * this.sfxVolume;
        if (finalVol <= 0.0001) return;

        try {
          const now = this.ctx.currentTime;
          const stepIndex = Math.max(0, Math.min(15, currentMult - 2));
          // Scala cromatica/pentatonica crescente stile trick combo 2D retrò
          const baseFreq = 261.63 * Math.pow(1.072, stepIndex);
          const intensity = 0.68 + (stepIndex / 15) * 0.55;

          // Voce principale 2D pixellata con sweep rapido verso l'alto
          const lead = this.ctx.createOscillator();
          const leadGain = this.ctx.createGain();
          lead.type = 'square';
          lead.frequency.setValueAtTime(baseFreq * 0.92, now);
          lead.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.095);

          leadGain.gain.setValueAtTime(0.001, now);
          leadGain.gain.linearRampToValueAtTime(finalVol * intensity, now + 0.01);
          leadGain.gain.exponentialRampToValueAtTime(0.0004, now + 0.16);

          lead.connect(leadGain);
          leadGain.connect(this.ctx.destination);
          lead.start(now);
          lead.stop(now + 0.17);

          // Code di riverbero retrò (due echi ritardati attenuati)
          [0.065, 0.13].forEach((delaySec, idx) => {
            const echoOsc = this.ctx.createOscillator();
            const echoGain = this.ctx.createGain();
            echoOsc.type = 'triangle';
            const startAt = now + delaySec;
            echoOsc.frequency.setValueAtTime(baseFreq * 1.18, startAt);
            echoOsc.frequency.exponentialRampToValueAtTime(baseFreq * 1.24, startAt + 0.12);

            const echoVol = finalVol * intensity * (idx === 0 ? 0.42 : 0.2);
            echoGain.gain.setValueAtTime(echoVol, startAt);
            echoGain.gain.exponentialRampToValueAtTime(0.0003, startAt + 0.14);

            echoOsc.connect(echoGain);
            echoGain.connect(this.ctx.destination);
            echoOsc.start(startAt);
            echoOsc.stop(startAt + 0.15);
          });
        } catch (e) {}
      }

      playComboCulmination() {
        if (this.muted || this.pausedMute || !this.ctx) return;
        const finalVol = 0.15 * this.masterVolume * this.sfxVolume;
        if (finalVol <= 0.0001) return;

        try {
          const now = this.ctx.currentTime;
          // Fanfara di chiusura combo ("TA-DA-DAAAM!" stile arcade 2D con riverbero)
          const notes = [
            { t: 0.00, dur: 0.09, freq: 523.25 },
            { t: 0.08, dur: 0.09, freq: 659.25 },
            { t: 0.16, dur: 0.09, freq: 783.99 },
            { t: 0.25, dur: 0.44, freq: 1046.50 }
          ];

          notes.forEach((n) => {
            const startAt = now + n.t;
            const osc = this.ctx.createOscillator();
            const sub = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'square';
            sub.type = 'triangle';
            osc.frequency.setValueAtTime(n.freq, startAt);
            sub.frequency.setValueAtTime(n.freq * 0.5, startAt);

            gain.gain.setValueAtTime(0.001, startAt);
            gain.gain.linearRampToValueAtTime(finalVol, startAt + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.0004, startAt + n.dur);

            osc.connect(gain);
            sub.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(startAt);
            sub.start(startAt);
            osc.stop(startAt + n.dur + 0.02);
            sub.stop(startAt + n.dur + 0.02);
          });

          // Eco riverberato sull'accordo finale
          setTimeout(() => {
            this.playTone(1046.50, 'triangle', 0.34, 0.07, 1054, 'sfx');
            this.playTone(1318.51, 'sine', 0.34, 0.055, null, 'sfx');
          }, 330);
        } catch (e) {}
      }

      playBumper() {
        this.playTone(320, 'square', 0.11, 0.09, 540, 'sfx');
        setTimeout(() => this.playTone(480, 'triangle', 0.09, 0.065, null, 'sfx'), 35);
      }

      playPellet() {
        this.playTone(580 + Math.random() * 120, 'sine', 0.06, 0.05, 760, 'sfx');
      }

      playCoin() {
        this.playTone(880, 'square', 0.08, 0.07, null, 'sfx');
        setTimeout(() => this.playTone(1174.66, 'square', 0.14, 0.07, null, 'sfx'), 65);
      }

      playGreenPower() {
        this.playTone(440, 'triangle', 0.1, 0.085, 660, 'sfx');
        setTimeout(() => this.playTone(660, 'triangle', 0.12, 0.085, 990, 'sfx'), 70);
        setTimeout(() => this.playTone(990, 'sine', 0.18, 0.075, null, 'sfx'), 140);
      }

      playRamp() {
        this.playTone(260, 'sawtooth', 0.28, 0.07, 680, 'sfx');
      }

      playTunnel() {
        this.playTone(190, 'sine', 0.25, 0.08, 95, 'sfx');
        setTimeout(() => this.playTone(140, 'triangle', 0.22, 0.07, 420, 'sfx'), 180);
      }

      playLaunch(power) {
        this.playTone(110, 'sawtooth', 0.24, 0.085, 240 + power * 280, 'sfx');
      }

      playDrain() {
        this.playTone(130, 'triangle', 0.28, 0.05, 55, 'sfx');
      }

      playBossWin() {
        const notes = [392.0, 493.88, 587.33, 783.99];
        notes.forEach((n, idx) => {
          setTimeout(() => this.playTone(n, 'triangle', 0.2, 0.06, null, 'sfx'), idx * 95);
        });
      }

      playUpgrade() {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, idx) => {
          setTimeout(() => this.playTone(n, 'triangle', 0.14, 0.08, null, 'sfx'), idx * 55);
        });
      }

      playBallExplosion() {
        this.playTone(135, 'sawtooth', 0.45, 0.14, 28, 'sfx');
        this.playTone(95, 'square', 0.38, 0.12, 22, 'sfx');
        setTimeout(() => this.playTone(520, 'triangle', 0.22, 0.08, 120, 'sfx'), 40);
        setTimeout(() => this.playTone(880, 'sine', 0.28, 0.07, 1320, 'sfx'), 110);
      }

      /**
       * Feedback sonoro del colpo perfetto sulle fionde.
       */
      playPerfectTiming() {
        const notes = [880, 1174.66, 1567.98];
        notes.forEach((n, i) => {
          setTimeout(() => this.playTone(n, 'triangle', 0.16, 0.1, null, 'sfx'), i * 55);
        });
        setTimeout(() => this.playTone(2349.32, 'sine', 0.26, 0.06, 2600, 'sfx'), 150);
      }

      /**
       * Fruscio della ruota a pale quando la pallina la attraversa.
       */
      playPaddleWhoosh(intensity = 0.6) {
        if (this.muted || this.pausedMute || !this.ctx) return;
        const finalVol = 0.16 * this.masterVolume * this.sfxVolume * Math.min(1.5, 0.45 + intensity);
        if (finalVol <= 0.0001) return;

        try {
          const now = this.ctx.currentTime;
          const dur = 0.34;
          const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
          const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const env = 1 - i / bufferSize;
            data[i] = (Math.random() * 2 - 1) * env * env;
          }

          const src = this.ctx.createBufferSource();
          src.buffer = buffer;

          const filter = this.ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.Q.value = 1.1;
          const f0 = 420 + intensity * 520;
          filter.frequency.setValueAtTime(f0, now);
          filter.frequency.exponentialRampToValueAtTime(f0 * 2.8, now + dur);

          const gain = this.ctx.createGain();
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(finalVol, now + 0.035);
          gain.gain.exponentialRampToValueAtTime(0.0004, now + dur);

          src.connect(filter);
          filter.connect(gain);
          gain.connect(this.ctx.destination);
          src.start(now);
          src.stop(now + dur);
        } catch (e) {}
      }

      playHeavyBassHit(freq = 65.41) {
        if (this.muted || this.pausedMute || !this.ctx) return;
        const finalVol = 0.24 * this.masterVolume * this.sfxVolume;
        if (finalVol <= 0.0001) return;

        try {
          const now = this.ctx.currentTime;

          // Sub-bass profondo con drop d'attacco
          const subOsc = this.ctx.createOscillator();
          const subGain = this.ctx.createGain();
          subOsc.type = 'sine';
          subOsc.frequency.setValueAtTime(freq * 1.45, now);
          subOsc.frequency.exponentialRampToValueAtTime(freq, now + 0.055);
          subOsc.frequency.exponentialRampToValueAtTime(Math.max(24, freq * 0.52), now + 0.34);

          subGain.gain.setValueAtTime(0.001, now);
          subGain.gain.linearRampToValueAtTime(finalVol * 1.25, now + 0.012);
          subGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.36);

          subOsc.connect(subGain);
          subGain.connect(this.ctx.destination);
          subOsc.start(now);
          subOsc.stop(now + 0.37);

          // Corpo basso distorto/ringhioso (sawtooth + triangle ottava sotto)
          const gritOsc = this.ctx.createOscillator();
          const gritGain = this.ctx.createGain();
          gritOsc.type = 'sawtooth';
          gritOsc.frequency.setValueAtTime(freq, now);
          gritOsc.frequency.exponentialRampToValueAtTime(Math.max(26, freq * 0.72), now + 0.26);

          gritGain.gain.setValueAtTime(0.001, now);
          gritGain.gain.linearRampToValueAtTime(finalVol * 0.75, now + 0.01);
          gritGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.28);

          gritOsc.connect(gritGain);
          gritGain.connect(this.ctx.destination);
          gritOsc.start(now);
          gritOsc.stop(now + 0.29);
        } catch (e) {}
      }

      playFinalBossGuitarRiff() {
        if (this.muted || this.pausedMute || !this.ctx) return;
        const finalVol = 0.16 * this.masterVolume * this.sfxVolume;
        if (finalVol <= 0.0001) return;

        try {
          const now = this.ctx.currentTime;

          // Schianto iniziale di impatto / tom basso
          const slamOsc = this.ctx.createOscillator();
          const slamGain = this.ctx.createGain();
          slamOsc.type = 'sawtooth';
          slamOsc.frequency.setValueAtTime(165, now);
          slamOsc.frequency.exponentialRampToValueAtTime(34, now + 0.35);
          slamGain.gain.setValueAtTime(finalVol * 1.15, now);
          slamGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.38);
          slamOsc.connect(slamGain);
          slamGain.connect(this.ctx.destination);
          slamOsc.start(now);
          slamOsc.stop(now + 0.39);

          // Power-chord / riff "TARRAAAM" di chitarre distorte (Mi5 -> Fa5 -> Sol5 -> La5)
          const chordGroups = [
            { t: 0.02, dur: 0.22, notes: [82.41, 123.47, 164.81, 246.94] },
            { t: 0.24, dur: 0.22, notes: [87.31, 130.81, 174.61, 261.63] },
            { t: 0.48, dur: 0.24, notes: [98.00, 146.83, 196.00, 293.66] },
            { t: 0.72, dur: 0.24, notes: [103.83, 155.56, 207.65, 311.13] },
            { t: 0.96, dur: 1.05, notes: [110.00, 164.81, 220.00, 329.63, 440.00] }
          ];

          chordGroups.forEach((grp) => {
            grp.notes.forEach((freq, idx) => {
              const osc = this.ctx.createOscillator();
              const osc2 = this.ctx.createOscillator();
              const gain = this.ctx.createGain();

              osc.type = 'sawtooth';
              osc2.type = 'square';
              const startAt = now + grp.t;
              osc.frequency.setValueAtTime(freq, startAt);
              osc2.frequency.setValueAtTime(freq * 1.007, startAt);

              if (grp.dur > 0.7) {
                osc.frequency.linearRampToValueAtTime(freq * 1.03, startAt + grp.dur * 0.65);
                osc.frequency.exponentialRampToValueAtTime(freq * 0.96, startAt + grp.dur);
              }

              const perVoiceVol = (finalVol * 0.42) / Math.sqrt(grp.notes.length + idx * 0.25);
              gain.gain.setValueAtTime(0.001, startAt);
              gain.gain.linearRampToValueAtTime(perVoiceVol, startAt + 0.02);
              gain.gain.exponentialRampToValueAtTime(0.0005, startAt + grp.dur);

              osc.connect(gain);
              osc2.connect(gain);
              gain.connect(this.ctx.destination);

              osc.start(startAt);
              osc2.start(startAt);
              osc.stop(startAt + grp.dur + 0.02);
              osc2.stop(startAt + grp.dur + 0.02);
            });
          });
        } catch (e) {}
      }

      playHalloweenResurrection() {
        if (this.muted || this.pausedMute || !this.ctx) return;
        const finalVol = 0.11 * this.masterVolume * this.sfxVolume;
        if (finalVol <= 0.0001) return;

        try {
          const now = this.ctx.currentTime;

          // Lamento spettrale stile theremin di Halloween con vibrato
          const theremin = this.ctx.createOscillator();
          const lfo = this.ctx.createOscillator();
          const lfoGain = this.ctx.createGain();
          const masterGain = this.ctx.createGain();

          theremin.type = 'sine';
          theremin.frequency.setValueAtTime(932.33, now);
          theremin.frequency.exponentialRampToValueAtTime(880.0, now + 0.18);
          theremin.frequency.exponentialRampToValueAtTime(622.25, now + 0.45);
          theremin.frequency.exponentialRampToValueAtTime(659.25, now + 0.62);
          theremin.frequency.exponentialRampToValueAtTime(440.0, now + 1.05);

          lfo.type = 'sine';
          lfo.frequency.setValueAtTime(7.5, now);
          lfoGain.gain.setValueAtTime(22, now);

          masterGain.gain.setValueAtTime(0.001, now);
          masterGain.gain.linearRampToValueAtTime(finalVol, now + 0.08);
          masterGain.gain.exponentialRampToValueAtTime(0.0005, now + 1.08);

          lfo.connect(lfoGain);
          lfoGain.connect(theremin.frequency);
          theremin.connect(masterGain);
          masterGain.connect(this.ctx.destination);

          theremin.start(now);
          lfo.start(now);
          theremin.stop(now + 1.1);
          lfo.stop(now + 1.1);

          // Accordo d'organo tenebroso (Re minore / tritono)
          const organNotes = [146.83, 207.65, 293.66, 349.23];
          organNotes.forEach((freq, i) => {
            setTimeout(() => {
              this.playTone(freq, 'sawtooth', 0.48, 0.045, freq * 0.98, 'sfx');
            }, i * 75);
          });
        } catch (e) {}
      }

      playAngelicSave() {
        if (this.muted || this.pausedMute || !this.ctx) return;
        const finalVol = 0.14 * this.masterVolume * this.sfxVolume;
        if (finalVol <= 0.0001) return;

        try {
          const now = this.ctx.currentTime;
          // Coro celestiale "Oooooh" (accordo maggiore luminoso Do5 - Mi5 - Sol5 - Si5 - Do6)
          const choirNotes = [523.25, 659.25, 783.99, 987.77, 1046.50];

          const vibrato = this.ctx.createOscillator();
          const vibratoGain = this.ctx.createGain();
          vibrato.type = 'sine';
          vibrato.frequency.setValueAtTime(5.6, now);
          vibratoGain.gain.setValueAtTime(5.5, now);
          vibrato.connect(vibratoGain);
          vibrato.start(now);
          vibrato.stop(now + 1.35);

          choirNotes.forEach((freq, idx) => {
            const voice = this.ctx.createOscillator();
            const harmonic = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            voice.type = 'sine';
            harmonic.type = 'triangle';

            const startAt = now + idx * 0.035;
            voice.frequency.setValueAtTime(freq * 0.96, startAt);
            voice.frequency.exponentialRampToValueAtTime(freq, startAt + 0.18);

            harmonic.frequency.setValueAtTime(freq * 0.96, startAt);
            harmonic.frequency.exponentialRampToValueAtTime(freq, startAt + 0.18);

            vibratoGain.connect(voice.frequency);

            const perVoiceVol = (finalVol * 0.42) / Math.sqrt(choirNotes.length);
            gain.gain.setValueAtTime(0.0008, startAt);
            gain.gain.linearRampToValueAtTime(perVoiceVol, startAt + 0.24);
            gain.gain.setValueAtTime(perVoiceVol * 0.92, startAt + 0.65);
            gain.gain.exponentialRampToValueAtTime(0.0004, startAt + 1.32);

            voice.connect(gain);
            harmonic.connect(gain);
            gain.connect(this.ctx.destination);

            voice.start(startAt);
            harmonic.start(startAt);
            voice.stop(startAt + 1.34);
            harmonic.stop(startAt + 1.34);
          });
        } catch (e) {}
      }

      /**
       * Urlo/ringhio del Boss Finale quando incassa un buon tiro.
       */
      playBossScream() {
        if (this.muted || this.pausedMute || !this.ctx) return;
        const finalVol = 0.2 * this.masterVolume * this.sfxVolume;
        if (finalVol <= 0.0001) return;

        try {
          const now = this.ctx.currentTime;
          const master = this.ctx.createGain();
          master.gain.setValueAtTime(0.0001, now);
          master.gain.exponentialRampToValueAtTime(finalVol, now + 0.02);
          master.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
          master.connect(this.ctx.destination);

          // Ringhio grave con vibrato
          const growl = this.ctx.createOscillator();
          growl.type = 'sawtooth';
          growl.frequency.setValueAtTime(190, now);
          growl.frequency.exponentialRampToValueAtTime(72, now + 0.56);

          const vibrato = this.ctx.createOscillator();
          vibrato.type = 'square';
          vibrato.frequency.setValueAtTime(27, now);
          const vibratoGain = this.ctx.createGain();
          vibratoGain.gain.setValueAtTime(42, now);
          vibrato.connect(vibratoGain);
          vibratoGain.connect(growl.frequency);

          // Strillo acuto sovrapposto
          const shriek = this.ctx.createOscillator();
          shriek.type = 'square';
          shriek.frequency.setValueAtTime(720, now + 0.02);
          shriek.frequency.exponentialRampToValueAtTime(215, now + 0.42);
          const shriekGain = this.ctx.createGain();
          shriekGain.gain.setValueAtTime(0.34, now);
          shriekGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

          growl.connect(master);
          shriek.connect(shriekGain);
          shriekGain.connect(master);

          growl.start(now);
          growl.stop(now + 0.64);
          vibrato.start(now);
          vibrato.stop(now + 0.64);
          shriek.start(now + 0.02);
          shriek.stop(now + 0.52);
        } catch (e) {}
      }

      /**
       * Risata malvagia e profonda del boss (stile 2D retrò).
       * Una sequenza di sillabe "ha-ha-ha-ha" gravi, con growl e sub per il petto.
       */
      playBossLaugh() {
        if (this.muted || this.pausedMute || !this.ctx) return;
        const baseVol = 0.16 * this.masterVolume * this.sfxVolume;
        if (baseVol <= 0.0001) return;
        try {
          const now = this.ctx.currentTime;
          const sylTimings = [0, 0.17, 0.33, 0.47, 0.60];
          sylTimings.forEach((offset, i) => {
            const t0 = now + offset;
            const dur = 0.16;
            const base = (168 - i * 15) * (1 + (Math.random() - 0.5) * 0.05);

            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(base * 1.3, t0);
            osc.frequency.exponentialRampToValueAtTime(base * 0.82, t0 + dur);

            // Growl/vibrato grave
            const vib = this.ctx.createOscillator();
            const vibGain = this.ctx.createGain();
            vib.type = 'square';
            vib.frequency.setValueAtTime(28, t0);
            vibGain.gain.setValueAtTime(24, t0);
            vib.connect(vibGain);
            vibGain.connect(osc.frequency);

            // Sub per la profondità "cattiva"
            const sub = this.ctx.createOscillator();
            const subGain = this.ctx.createGain();
            sub.type = 'sine';
            sub.frequency.setValueAtTime(base * 0.5, t0);
            subGain.gain.setValueAtTime(0.0001, t0);
            subGain.gain.exponentialRampToValueAtTime(baseVol * 0.7, t0 + 0.02);
            subGain.gain.exponentialRampToValueAtTime(0.0004, t0 + dur);

            gain.gain.setValueAtTime(0.0001, t0);
            gain.gain.exponentialRampToValueAtTime(baseVol, t0 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0004, t0 + dur);

            osc.connect(gain);
            sub.connect(subGain);
            gain.connect(this.ctx.destination);
            subGain.connect(this.ctx.destination);

            osc.start(t0); osc.stop(t0 + dur + 0.02);
            sub.start(t0); sub.stop(t0 + dur + 0.02);
            vib.start(t0); vib.stop(t0 + dur + 0.02);
          });
        } catch (e) {}
      }

      /**
       * Voce gorgogliante del boss (gibberish tipo giochi senza doppiaggio):
       * un "br-br-br-br" gutturale ottenuto con tremolo veloce e saltelli di pitch.
       */
      playBossGibberish(duration = 1.0) {
        if (this.muted || this.pausedMute || !this.ctx) return;
        const vol = 0.13 * this.masterVolume * this.sfxVolume;
        if (vol <= 0.0001) return;
        try {
          const now = this.ctx.currentTime;

          const osc = this.ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(120, now);
          const steps = Math.max(8, Math.round(duration / 0.06));
          for (let i = 1; i <= steps; i++) {
            const t = now + (duration * i) / steps;
            osc.frequency.linearRampToValueAtTime(95 + Math.random() * 110, t);
          }

          // Tremolo rapido per il "b-r-r-r-r"
          const trem = this.ctx.createOscillator();
          const tremGain = this.ctx.createGain();
          trem.type = 'square';
          trem.frequency.setValueAtTime(22, now);
          tremGain.gain.setValueAtTime(vol * 0.6, now);

          // Filtro gutturale che si chiude lentamente
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(1100, now);
          filter.frequency.exponentialRampToValueAtTime(680, now + duration);

          const amp = this.ctx.createGain();
          amp.gain.setValueAtTime(vol * 0.4, now);
          amp.gain.linearRampToValueAtTime(vol, now + 0.06);
          amp.gain.setValueAtTime(vol, now + Math.max(0.1, duration - 0.12));
          amp.gain.exponentialRampToValueAtTime(0.0004, now + duration);

          osc.connect(filter);
          filter.connect(amp);
          amp.connect(this.ctx.destination);

          trem.connect(tremGain);
          tremGain.connect(amp.gain);

          osc.start(now); osc.stop(now + duration + 0.02);
          trem.start(now); trem.stop(now + duration + 0.02);
        } catch (e) {}
      }
    }

    const audio = new RetroAudio();

    /**
     * =========================================================================
     * INTERNAZIONALIZZAZIONE (IT / EN)
     * =========================================================================
     * Tutte le traduzioni vivono in i18n.js (dizionario italiano -> inglese).
     *
     *  - `tr('...')`          traduce una singola stringa (usare per i testi
     *                         dinamici composti, es. con numeri dentro).
     *  - `refreshI18n()`      ri-traduce il DOM dopo un aggiornamento dell'HUD
     *                         o l'apertura di una modale (debounce 80 ms).
     *  - La lingua è scelta dalle impostazioni e salvata in localStorage.
     */
    let i18nTimer = 0;

    function refreshI18n(immediate = false) {
      if (!window.i18n) return;
      if (immediate) {
        window.i18n.apply();
        return;
      }
      if (i18nTimer) return; // aggiornamento già in coda
      i18nTimer = setTimeout(() => {
        i18nTimer = 0;
        window.i18n.apply();
      }, 80);
    }

    /** Aggiorna lo stato visivo dei pulsanti IT / EN nelle impostazioni. */
    function updateLanguageButtonsUI() {
      const current = window.i18n ? window.i18n.lang() : 'it';
      document.querySelectorAll('[data-lang]').forEach((btn) => {
        const isActive = btn.dataset.lang === current;
        btn.className = isActive
          ? 'btn-blood px-3.5 py-2 font-pixel text-xs text-[#fde047] border-[#fde047]'
          : 'btn-grit px-3.5 py-2 font-pixel text-xs text-[#e0d8cc]';
      });
    }


    /**
     * =========================================================================
     * GESTIONE FULLSCREEN AUTOMATICO & IMPOSTAZIONI
     * =========================================================================
     */
    const FULLSCREEN_PREF_KEY = 'pinball_roguelike_autofullscreen_v1';
    let autoFullscreenEnabled = true;
    try {
      const savedFs = localStorage.getItem(FULLSCREEN_PREF_KEY);
      if (savedFs === 'false') autoFullscreenEnabled = false;
    } catch (e) {}

    function requestAutoFullscreen() {
      if (!autoFullscreenEnabled) return;
      if (document.fullscreenElement || document.webkitFullscreenElement) return;
      const el = document.documentElement;
      const req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
      if (req) {
        try {
          const p = req.call(el);
          if (p && typeof p.catch === 'function') {
            p.catch(() => {});
          }
        } catch (e) {}
      }
    }

    function updateFullscreenButtonUI() {
      const btn = document.getElementById('btn-toggle-fullscreen');
      if (btn) {
        btn.textContent = autoFullscreenEnabled ? 'AUTO: ON' : 'AUTO: OFF';
      }
    }

    /**
     * =========================================================================
     * STATO DI GIOCO, DIFFICOLTÀ, SALVATAGGIO RUN & PROGRESSIONE ESPONENZIALE
     * =========================================================================
     */
    const PB_STORAGE_KEY = 'pinball_roguelike_pb_v1';
    const DIFF_STORAGE_KEY = 'pinball_roguelike_diff_v1';
    const SAVE_RUN_STORAGE_KEY = 'pinball_roguelike_active_run_v1';
    // Tutorial una-tantum mostrato al ritorno al menu dopo la prima run in FACILE,
    // quando si sblocca la difficoltà MEDIA (e con essa il Mercato Nero).
    const MEDIUM_UNLOCK_TUT_KEY = 'pinball_medium_unlock_tut_v1';

    function markMediumUnlockTutorialPending() {
      try { localStorage.setItem(MEDIUM_UNLOCK_TUT_KEY, '1'); } catch (e) {}
    }

    function clearMediumUnlockTutorialPending() {
      try { localStorage.removeItem(MEDIUM_UNLOCK_TUT_KEY); } catch (e) {}
    }

    function hasPendingMediumUnlockTutorial() {
      try { return localStorage.getItem(MEDIUM_UNLOCK_TUT_KEY) === '1'; } catch (e) { return false; }
    }

    const DIFFICULTY_CONFIG = {
      easy: {
        id: 'easy',
        label: 'FACILE',
        scoreMult: 0.5,
        maxAnte: 8,
        onlyFinalBosses: false,
        bonusStartBalls: 0,
        desc: 'Obiettivi dimezzati (50%) · 8 Ante · Ideale per completare la prima scalata.'
      },
      medium: {
        id: 'medium',
        label: 'MEDIA',
        scoreMult: 1.0,
        maxAnte: 8,
        onlyFinalBosses: false,
        bonusStartBalls: 0,
        desc: 'Obiettivi standard (100%) · 8 Ante · L\'esperienza Roguelike classica.'
      },
      hard: {
        id: 'hard',
        label: 'DIFFICILE',
        scoreMult: 1.15,
        maxAnte: 6,
        onlyFinalBosses: true,
        bonusStartBalls: 1,
        desc: 'Solo Boss Finali con Maledizioni · 6 Ante · Dalla V Ante DOPPIO MALUS (+7 PT & 2 ◆)! +1 Pallina Iniziale extra!'
      }
    };

    function loadDifficultyProgress() {
      try {
        const raw = localStorage.getItem(DIFF_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            selected: DIFFICULTY_CONFIG[parsed.selected] ? parsed.selected : 'easy',
            unlocked: {
              easy: true,
              medium: Boolean(parsed.unlocked?.medium),
              hard: Boolean(parsed.unlocked?.hard)
            }
          };
        }
      } catch (e) {}
      return {
        selected: 'easy',
        unlocked: { easy: true, medium: false, hard: false }
      };
    }

    function saveDifficultyProgress(prog) {
      try {
        localStorage.setItem(DIFF_STORAGE_KEY, JSON.stringify(prog));
      } catch (e) {}
    }

    let difficultyProgress = loadDifficultyProgress();

    function getActiveDifficultyConfig() {
      return DIFFICULTY_CONFIG[gameState.difficulty] || DIFFICULTY_CONFIG.easy;
    }

    function renderDifficultySelectorUI() {
      const buttons = [
        { id: 'easy', el: document.getElementById('btn-diff-easy'), label: 'FACILE' },
        { id: 'medium', el: document.getElementById('btn-diff-medium'), label: 'MEDIA' },
        { id: 'hard', el: document.getElementById('btn-diff-hard'), label: 'DIFFICILE' }
      ];

      buttons.forEach((b) => {
        if (!b.el) return;
        const isUnlocked = Boolean(difficultyProgress.unlocked[b.id]);
        const isSelected = difficultyProgress.selected === b.id;

        b.el.disabled = !isUnlocked;
        if (!isUnlocked) {
          b.el.textContent = tr(b.label);
          b.el.className = 'btn-grit py-2 px-1 font-pixel font-bold text-xs tracking-wider opacity-40 cursor-not-allowed';
        } else if (isSelected) {
          b.el.textContent = tr(b.label);
          b.el.className = 'btn-blood py-2 px-1 font-pixel font-bold text-xs tracking-wider border-[#fde047] text-[#fde047]';
        } else {
          b.el.textContent = tr(b.label);
          b.el.className = 'btn-grit py-2 px-1 font-pixel font-bold text-xs tracking-wider text-[#d6cec2]';
        }
      });

      const descEl = document.getElementById('difficulty-desc-text');
      const selCfg = DIFFICULTY_CONFIG[difficultyProgress.selected] || DIFFICULTY_CONFIG.easy;
      if (descEl) {
        descEl.textContent = tr(selCfg.desc);
      }

      const hintEl = document.getElementById('difficulty-unlock-hint');
      if (hintEl) {
        if (difficultyProgress.unlocked.hard) {
          hintEl.textContent = tr('TUTTE SBLOCCATE');
          hintEl.style.color = '#59b38c';
        } else if (difficultyProgress.unlocked.medium) {
          hintEl.textContent = tr('FINISCI MEDIA PER DIFFICILE');
          hintEl.style.color = '#fde047';
        } else {
          hintEl.textContent = tr('FINISCI FACILE PER MEDIA');
          hintEl.style.color = '#fde047';
        }
      }
    }

    function selectDifficulty(diffId) {
      if (!DIFFICULTY_CONFIG[diffId] || !difficultyProgress.unlocked[diffId]) return;
      difficultyProgress.selected = diffId;
      gameState.difficulty = diffId;
      saveDifficultyProgress(difficultyProgress);
      audio.playMechanicalClick(1.1);
      renderDifficultySelectorUI();
    }

    let lastShotSnapshot = null;

    function captureLastShotSnapshot() {
      if (gameState.phase !== 'PLAYING' && gameState.phase !== 'BOSS_INTRO' && gameState.phase !== 'TUTORIAL') return;
      lastShotSnapshot = {
        ante: gameState.ante,
        manche: gameState.manche,
        difficulty: gameState.difficulty,
        endlessMode: gameState.endlessMode,
        bankedScore: gameState.bankedScore,
        chips: gameState.chips,
        mult: gameState.mult,
        upgradePoints: gameState.upgradePoints,
        crowns: gameState.crowns,
        money: gameState.money,
        spheresCollectedRun: gameState.spheresCollectedRun,
        maxBallsPerRound: gameState.maxBallsPerRound,
        ballsRemaining: gameState.ballsRemaining,
        ballSaverUsedThisRound: gameState.ballSaverUsedThisRound,
        skipBossUnlocked: gameState.skipBossUnlocked,
        skipBossUsedThisRun: gameState.skipBossUsedThisRun,
        phoenixUsedThisRun: gameState.phoenixUsedThisRun,
        pelletComboCounter: gameState.pelletComboCounter,
        totalBouncesThisRound: gameState.totalBouncesThisRound,
        activeCurse: gameState.activeCurse ? { ...gameState.activeCurse } : null,
        activeCurse2: gameState.activeCurse2 ? { ...gameState.activeCurse2 } : null,
        skills: { ...gameState.skills }
      };
      saveRunToStorage();
    }

    function saveRunToStorage() {
      if (gameState.phase === 'TITLE' || gameState.phase === 'GAMEOVER') return;
      try {
        const payload = {
          savedAt: Date.now(),
          phase: gameState.phase === 'PAUSED' ? 'PLAYING' : gameState.phase,
          difficulty: gameState.difficulty,
          endlessMode: gameState.endlessMode,
          ante: gameState.ante,
          manche: gameState.manche,
          bankedScore: lastShotSnapshot ? lastShotSnapshot.bankedScore : gameState.bankedScore,
          chips: lastShotSnapshot ? lastShotSnapshot.chips : gameState.chips,
          mult: lastShotSnapshot ? lastShotSnapshot.mult : gameState.mult,
          upgradePoints: gameState.upgradePoints,
          crowns: gameState.crowns,
          money: gameState.money,
          spheresCollectedRun: gameState.spheresCollectedRun,
          maxBallsPerRound: gameState.maxBallsPerRound,
          ballsRemaining: lastShotSnapshot ? lastShotSnapshot.ballsRemaining : gameState.ballsRemaining,
          ballSaverUsedThisRound: gameState.ballSaverUsedThisRound,
          skipBossUnlocked: gameState.skipBossUnlocked,
          skipBossUsedThisRun: gameState.skipBossUsedThisRun,
          phoenixUsedThisRun: gameState.phoenixUsedThisRun,
          activeCurse: gameState.activeCurse,
          activeCurse2: gameState.activeCurse2,
          gamblerRemoved: (gameState.gamblerRemoved || []).slice(),
          disabledSkillId: gameState.disabledSkillId || null,
          gimmickPicks: Array.from(gimmickPickCache.entries()),
          skills: { ...gameState.skills },
          runVictoryTree: runVictoryTree
        };
        localStorage.setItem(SAVE_RUN_STORAGE_KEY, JSON.stringify(payload));
      } catch (e) {}
    }

    function clearSavedRun() {
      try {
        localStorage.removeItem(SAVE_RUN_STORAGE_KEY);
      } catch (e) {}
      updateContinueRunButtonUI();
    }

    function loadSavedRunFromStorage() {
      try {
        const raw = localStorage.getItem(SAVE_RUN_STORAGE_KEY);
        if (!raw) return null;
        const data = JSON.parse(raw);
        if (!data || !data.ante || !data.skills) return null;
        return data;
      } catch (e) {
        return null;
      }
    }

    function updateContinueRunButtonUI() {
      const btn = document.getElementById('btn-continue-run');
      if (!btn) return;
      const saved = loadSavedRunFromStorage();
      if (saved) {
        const diffCfg = DIFFICULTY_CONFIG[saved.difficulty] || DIFFICULTY_CONFIG.easy;
        btn.classList.remove('hidden');
        btn.textContent = tr('CONTINUA ({0} · ANTE {1} · BOSS {2})', tr(diffCfg.label), toRoman(saved.ante), toRoman(saved.manche));
      } else {
        btn.classList.add('hidden');
      }
    }

    function resumeSavedRun() {
      const saved = loadSavedRunFromStorage();
      if (!saved) return;

      requestAutoFullscreen();
      audio.init();
      audio.setPausedMute(false);
      audio.playCarriageReturn();

      gameState.difficulty = DIFFICULTY_CONFIG[saved.difficulty] ? saved.difficulty : 'easy';
      gameState.endlessMode = Boolean(saved.endlessMode);
      gameState.ante = Number(saved.ante) || 1;
      gameState.manche = Number(saved.manche) || 1;
      gameState.bankedScore = Number(saved.bankedScore) || 0;
      gameState.chips = Number(saved.chips) || 0;
      gameState.mult = Math.max(1, Number(saved.mult) || 1);
      gameState.displayedTotalScore = gameState.bankedScore + gameState.chips * gameState.mult;
      gameState.upgradePoints = Number(saved.upgradePoints) || 0;
      gameState.crowns = Number(saved.crowns) || 0;
      gameState.money = Number(saved.money) || 0;
      gameState.spheresCollectedRun = Number(saved.spheresCollectedRun) || 0;
      gameState.maxBallsPerRound = Math.max(1, Number(saved.maxBallsPerRound) || 1);
      gameState.ballsRemaining = Math.max(1, Number(saved.ballsRemaining) || 1);
      gameState.ballDraining = false;
      gameState.roundFinishing = false;
      gameState.finishExploded = false;
      gameState.finishTimer = 0;
      gameState.finishCamScale = 1;
      gameState.ballSaverUsedThisRound = Boolean(saved.ballSaverUsedThisRound);
      gameState.skipBossUnlocked = Boolean(saved.skipBossUnlocked);
      gameState.skipBossUsedThisRun = Boolean(saved.skipBossUsedThisRun);
      gameState.phoenixUsedThisRun = Boolean(saved.phoenixUsedThisRun);
      gameState.activeCurse = saved.activeCurse || null;
      gameState.activeCurse2 = saved.activeCurse2 || null;
      gameState.activeGreenPower = null;
      gameState.skillCooldowns = {};

      // Ripristina le gimmick già estratte per questa run (E.T., Ludopatico, ecc.)
      if (Array.isArray(saved.gimmickPicks)) {
        gimmickPickCache.clear();
        saved.gimmickPicks.forEach((entry) => {
          if (Array.isArray(entry) && typeof entry[0] === 'string') {
            gimmickPickCache.set(entry[0], entry[1]);
          }
        });
      }
      gameState.gamblerRemoved = Array.isArray(saved.gamblerRemoved) ? saved.gamblerRemoved.slice() : [];
      gameState.disabledSkillId = saved.disabledSkillId || null;

      Object.keys(gameState.skills).forEach((k) => {
        gameState.skills[k] = Number(saved.skills[k]) || 0;
      });

      if (saved.runVictoryTree && Array.isArray(saved.runVictoryTree.tiers)) {
        runVictoryTree = saved.runVictoryTree;
        // Ricostruisce la rivelazione progressiva a partire dalle abilità possedute.
        runVictoryReveal = null;
        refreshVictoryReveal();
      } else {
        generateRandomizedVictoryTree();
      }

      document.getElementById('modal-overlay').classList.add('hidden');
      document.getElementById('modal-round-summary').classList.add('hidden');
      document.getElementById('modal-skill-tree').classList.add('hidden');
      document.getElementById('modal-pause').classList.add('hidden');
      document.getElementById('modal-ante-victory').classList.add('hidden');

      resizeCanvas();
      buildBumpers();
      buildSlingshots();
      buildRamps();
      initCollectibles();
      resetBallToPlunger();

      const enc = getCurrentEncounter();
      initBossMinigame(enc);
      audio.setBossMusicMode(enc.isFinalBoss);

      if (saved.phase === 'SKILL_TREE') {
        updateHUD();
        openSkillTree(true);
      } else {
        gameState.phase = 'PLAYING';
        updateHUD();
        captureLastShotSnapshot();
        showBanner(`PARTITA RIPRESA · ANTE ${enc.anteRoman}`);
      }
    }

    function restoreLastShotFromPause() {
      if (!lastShotSnapshot) {
        togglePauseMenu();
        return;
      }

      const snap = lastShotSnapshot;
      gameState.ante = snap.ante;
      gameState.manche = snap.manche;
      gameState.difficulty = snap.difficulty;
      gameState.endlessMode = snap.endlessMode;
      gameState.bankedScore = snap.bankedScore;
      gameState.chips = snap.chips;
      gameState.mult = snap.mult;
      gameState.displayedTotalScore = snap.bankedScore + snap.chips * snap.mult;
      gameState.upgradePoints = snap.upgradePoints;
      gameState.crowns = snap.crowns;
      gameState.money = snap.money;
      gameState.spheresCollectedRun = snap.spheresCollectedRun;
      gameState.maxBallsPerRound = snap.maxBallsPerRound;
      gameState.ballsRemaining = snap.ballsRemaining;
      gameState.ballDraining = false;
      gameState.roundFinishing = false;
      gameState.finishExploded = false;
      gameState.finishTimer = 0;
      gameState.finishCamScale = 1;
      gameState.ballSaverUsedThisRound = snap.ballSaverUsedThisRound;
      gameState.skipBossUnlocked = snap.skipBossUnlocked;
      gameState.skipBossUsedThisRun = snap.skipBossUsedThisRun;
      gameState.phoenixUsedThisRun = snap.phoenixUsedThisRun;
      gameState.pelletComboCounter = snap.pelletComboCounter;
      gameState.totalBouncesThisRound = snap.totalBouncesThisRound;
      gameState.activeCurse = snap.activeCurse ? { ...snap.activeCurse } : null;
      gameState.activeCurse2 = snap.activeCurse2 ? { ...snap.activeCurse2 } : null;
      gameState.activeGreenPower = null;
      Object.keys(gameState.skills).forEach((k) => {
        gameState.skills[k] = snap.skills[k] || 0;
      });

      buildBumpers();
      buildSlingshots();
      buildRamps();
      initCollectibles();
      resetBallToPlunger();

      document.getElementById('modal-pause').classList.add('hidden');
      document.getElementById('modal-audio-settings').classList.add('hidden');
      gameState.phase = 'PLAYING';
      audio.setPausedMute(false);
      audio.playCarriageReturn();
      updateHUD();
      showBanner('↺ RIPRISTINATO ALL\'ULTIMO TIRO');
    }

    const gameState = {
      phase: 'TITLE',
      difficulty: difficultyProgress.selected || 'easy',
      endlessMode: false,
      ante: 1,
      manche: 1,
      bankedScore: 0,
      chips: 0,
      mult: 1,
      displayedTotalScore: 0,
      upgradePoints: 0,
      crowns: 0,
      money: 0,
      spheresCollectedRun: 0,
      maxBallsPerRound: 1,
      ballsRemaining: 1,
      ballDraining: false,
      roundFinishing: false,
      finishExploded: false,
      finishTimer: 0,
      finishFocusX: 212,
      finishFocusY: 320,
      finishCamScale: 1,
      ballSaverUsedThisRound: false,
      skipBossUnlocked: false,
      skipBossUsedThisRun: false,
      phoenixUsedThisRun: false,
      pelletComboCounter: 0,
      totalBouncesThisRound: 0,
      activeCurse: null,
      activeCurse2: null,
      disabledSkillId: null,
      gimmickBallStolen: false,
      gamblerRemoved: [],
      activeGreenPower: null,
      skillCooldowns: {},
      skills: {
        rampMastery: 0,
        rampUnlock: 0,
        slingshotUnlock: 0,
        ironBall: 0,
        spinnerGears: 0,
        spinnerTuning: 0,
        pelletOverflow: 0,
        goldRush: 0,
        bumperMult: 0,
        extraBalls: 0,
        tunnelEcho: 0,
        slingshotOverdrive: 0,
        densePellets: 0,
        pelletSynergy: 0,
        comboGears: 0,
        goldenMultiplier: 0,
        rustedMint: 0,
        bumperPower: 0,
        flipperFrenzy: 0,
        ballSaver: 0,
        spareBallsToPoints: 0,
        skipBoss: 0,
        hotCore: 0,
        overheatCore: 0,
        freezeBall: 0,
        greenOrbsUnlock: 0,
        royalMultiplier: 0,
        perfectTiming: 0,
        perfectMomentum: 0,
        perfectLaunch: 0,
        greenPowerMastery: 0,
        greenMultiball: 0,
        luckyBallCrown: 0,
        multiballEcho: 0,
        giantGreenBall: 0,
        cosmicOrbit: 0,
        dragonBreath: 0,
        phoenixRebirth: 0,
        extraBumpers: 0,
        undeadResurrection: 0,
        heavyCaliber: 0,
        goldenBailout: 0,
        laserDisabler: 0
      }
    };

    const OVERHEAT_MULT_THRESHOLD = 100; // soglia base di fusione (senza abilità)
    const FREEZE_UNLOCK_SCORE = 10000000; // 10 milioni per sbloccare CONGELAMENTO

    function hasReachedFreezeUnlockScore() {
      let best = 0;
      try {
        const raw = localStorage.getItem(PB_STORAGE_KEY);
        if (raw) best = Number(JSON.parse(raw).bestScore) || 0;
      } catch (e) {}
      const runScore = Math.max(
        Number(gameState.displayedTotalScore) || 0,
        Number(gameState.bankedScore) || 0
      );
      return Math.max(best, runScore) >= FREEZE_UNLOCK_SCORE;
    }

    function getOverheatThreshold() {
      // CONGELAMENTO: il nucleo è bloccato, la pallina non si fonde mai
      if (gameState.skills.freezeBall > 0) return Number.POSITIVE_INFINITY;
      const lvl = gameState.skills.overheatCore || 0;
      // Abilità NUCLEO INCANDESCENTE: 1° livello fonde a 50x, 2° livello a 100x
      return lvl === 1 ? 50 : 100;
    }

    /**
     * Colpo perfetto sulle fionde: si attiva premendo SPAZIO poco prima dell'impatto.
     * Indice 0 = abilità non posseduta.
     */
    const PERFECT_TIMING_TABLE = [
      null,
      { window: 180, forceMult: 1.25, chips: 150, mult: 1 },
      { window: 240, forceMult: 1.45, chips: 320, mult: 2 }
    ];
    let lastTimingPressAt = -9999;

    function evaluatePerfectTiming(deltaMs, level) {
      const lvl = Math.max(0, Math.min(level | 0, PERFECT_TIMING_TABLE.length - 1));
      const cfg = PERFECT_TIMING_TABLE[lvl];
      if (!cfg || lvl <= 0) {
        return { perfect: false, forceMult: 1, chips: 0, mult: 0, window: 0, cfg: null };
      }
      const perfect = deltaMs >= 0 && deltaMs <= cfg.window;
      return {
        perfect,
        forceMult: perfect ? cfg.forceMult : 1,
        chips: perfect ? cfg.chips : 0,
        mult: perfect ? cfg.mult : 0,
        window: cfg.window,
        cfg
      };
    }

    /**
     * Premio finale di un colpo perfetto: punti e Molt extra portati da SLANCIO PERFETTO.
     */
    function computePerfectReward(timingLevel, momentumLevel = 0) {
      const lvl = Math.max(0, Math.min(timingLevel | 0, PERFECT_TIMING_TABLE.length - 1));
      const cfg = PERFECT_TIMING_TABLE[lvl];
      if (!cfg) return { chips: 0, mult: 0 };
      const momentum = Math.max(0, Math.min(3, momentumLevel | 0));
      return {
        chips: cfg.chips + momentum * 60,
        mult: cfg.mult + momentum
      };
    }

    /**
     * Lancio perfetto con la molla: zona dorata sulla barra di caricamento.
     */
    const PERFECT_LAUNCH_CENTER = 0.88;
    const PERFECT_LAUNCH_TABLE = [
      null,
      { windowPct: 0.08, chips: 300, forceBonus: 0.08 },
      { windowPct: 0.16, chips: 600, forceBonus: 0.12 },
      { windowPct: 0.28, chips: 1000, forceBonus: 0.16 }
    ];

    function evaluatePerfectLaunch(power, level) {
      const lvl = Math.max(0, Math.min(level | 0, PERFECT_LAUNCH_TABLE.length - 1));
      const cfg = PERFECT_LAUNCH_TABLE[lvl];
      if (!cfg) return { perfect: false, chips: 0, forceBonus: 0, windowPct: 0, min: 0, max: 0 };
      const min = Math.max(0, PERFECT_LAUNCH_CENTER - cfg.windowPct / 2);
      const max = Math.min(1, PERFECT_LAUNCH_CENTER + cfg.windowPct / 2);
      const perfect = power >= min && power <= max;
      return {
        perfect,
        chips: perfect ? cfg.chips : 0,
        forceBonus: perfect ? cfg.forceBonus : 0,
        windowPct: cfg.windowPct,
        min,
        max
      };
    }

    const ROMAN_NUMERALS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
    function toRoman(num) {
      return ROMAN_NUMERALS[num] || String(num);
    }

    function loadPersonalBestData() {
      const fallback = {
        bestScore: 0,
        bestSpheres: 0,
        bestMoney: 0,
        bestCrowns: 0,
        killerLabel: 'NESSUNA RUN',
        history: [],
        collection: defaultCollection()
      };
      try {
        const raw = localStorage.getItem(PB_STORAGE_KEY);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        const history = Array.isArray(parsed.history) ? parsed.history.slice(0, 4) : [];
        const collection = parsed.collection
          ? normalizeCollection(parsed.collection)
          : seedCollectionFromHistory(history);
        return {
          bestScore: Number(parsed.bestScore) || 0,
          bestSpheres: Number(parsed.bestSpheres) || 0,
          bestMoney: Number(parsed.bestMoney) || 0,
          bestCrowns: Number(parsed.bestCrowns) || 0,
          killerLabel: parsed.killerLabel || 'NESSUNA RUN',
          history,
          collection
        };
      } catch (e) {
        return fallback;
      }
    }

    function savePersonalBestData(data) {
      try {
        localStorage.setItem(PB_STORAGE_KEY, JSON.stringify(data));
      } catch (e) {}
    }

    function renderPersonalBestUI() {
      const pb = loadPersonalBestData();
      const bestScoreEl = document.getElementById('pb-best-score');
      const bestSpheresEl = document.getElementById('pb-best-spheres');
      const bestMoneyEl = document.getElementById('pb-best-money');
      const bestCrownsEl = document.getElementById('pb-best-crowns');
      const killerEl = document.getElementById('pb-killer-label');
      const histEl = document.getElementById('pb-history-list');

      if (bestScoreEl) bestScoreEl.textContent = fmtScore(pb.bestScore);
      if (bestSpheresEl) bestSpheresEl.textContent = pb.bestSpheres.toLocaleString('it-IT');
      if (bestMoneyEl) bestMoneyEl.textContent = `$${pb.bestMoney.toLocaleString('it-IT')}`;
      if (bestCrownsEl) bestCrownsEl.textContent = pb.bestCrowns.toLocaleString('it-IT');
      if (killerEl) killerEl.textContent = pb.killerLabel;

      if (histEl) {
        if (!pb.history.length) {
          histEl.textContent = 'Storico recente: nessuna partita completata.';
        } else {
          histEl.innerHTML = pb.history.map((item) =>
            `<div class="flex items-center justify-between text-xs sm:text-sm font-pixel text-[#a69d90] bg-[#100f0d] px-2 py-1 border border-[#221f1a]">
              <span>${item.killer}</span>
              <span class="font-yellow-legible text-[#fde047]">${fmtScore(item.score)} PT</span>
              <span class="text-[#8ab8de]">${item.spheres} SF</span>
              <span class="text-[#59b38c]">$${item.money}</span>
            </div>`
          ).join('');
        }
      }

      // Classifica globale (solo lettura) mostrata nel menu principale
      if (window.PinballLeaderboard) {
        window.PinballLeaderboard.mount(document.getElementById('pb-global-leaderboard'), {}, { readOnly: true });
      }
    }

    /* =====================================================================
       COLLEZIONE & STATISTICHE DA NERD
       ===================================================================== */
    let collectionOpen = false;

    function defaultCollection() {
      return {
        runsPlayed: 0,
        totalSpheres: 0,
        totalMoney: 0,
        totalCrowns: 0,
        furthestAnte: 0,
        furthestManche: 0,
        bossesDefeated: {},
        bestScoreByDiff: { easy: 0, medium: 0, hard: 0 }
      };
    }

    // Ricostruisce una collezione iniziale dallo storico esistente (migrazione
    // per chi aveva già giocato prima dell'introduzione della Collezione).
    function seedCollectionFromHistory(history) {
      const c = defaultCollection();
      if (!Array.isArray(history)) return c;
      c.runsPlayed = history.length;
      history.forEach((h) => {
        c.totalSpheres += Math.max(0, Number(h.spheres) || 0);
        c.totalMoney += Math.max(0, Number(h.money) || 0);
        c.totalCrowns += Math.max(0, Number(h.crowns) || 0);
      });
      return c;
    }

    function normalizeCollection(raw) {
      const d = defaultCollection();
      if (!raw || typeof raw !== 'object') return d;
      d.runsPlayed = Math.max(0, Math.floor(Number(raw.runsPlayed) || 0));
      d.totalSpheres = Math.max(0, Math.floor(Number(raw.totalSpheres) || 0));
      d.totalMoney = Math.max(0, Math.floor(Number(raw.totalMoney) || 0));
      d.totalCrowns = Math.max(0, Math.floor(Number(raw.totalCrowns) || 0));
      d.furthestAnte = Math.max(0, Math.floor(Number(raw.furthestAnte) || 0));
      d.furthestManche = Math.max(0, Math.floor(Number(raw.furthestManche) || 0));
      if (raw.bossesDefeated && typeof raw.bossesDefeated === 'object') {
        Object.keys(raw.bossesDefeated).forEach((k) => {
          const n = Math.max(0, Math.floor(Number(raw.bossesDefeated[k]) || 0));
          if (n > 0) d.bossesDefeated[k] = n;
        });
      }
      if (raw.bestScoreByDiff && typeof raw.bestScoreByDiff === 'object') {
        ['easy', 'medium', 'hard'].forEach((k) => {
          d.bestScoreByDiff[k] = Math.max(0, Number(raw.bestScoreByDiff[k]) || 0);
        });
      }
      return d;
    }

    function updateFurthestReached(col, ante, manche) {
      const a = Math.max(0, Math.floor(Number(ante) || 0));
      const m = Math.max(0, Math.floor(Number(manche) || 0));
      if (a > col.furthestAnte || (a === col.furthestAnte && m > col.furthestManche)) {
        col.furthestAnte = a;
        col.furthestManche = m;
      }
    }

    function getAllBossNames() {
      const list = [];
      [1, 2, 3, 4].forEach((a) => {
        (ENCOUNTER_NAMES[a] || []).forEach((n) => list.push(n));
      });
      // Boss speciali introdotti dalle gimmick
      list.push('E.T.', 'IL CICCIONE');
      return list;
    }

    function escapeHtmlC(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[c]));
    }

    // Registra la sconfitta di un boss (chiamato a ogni round vinto).
    function recordBossVictory(enc) {
      try {
        const pb = loadPersonalBestData();
        const col = normalizeCollection(pb.collection);
        const key = enc.name;
        col.bossesDefeated[key] = (Number(col.bossesDefeated[key]) || 0) + 1;
        updateFurthestReached(col, enc.ante, enc.manche);
        pb.collection = col;
        savePersonalBestData(pb);
        if (collectionOpen) renderCollectionUI();
      } catch (e) {}
    }

    function renderCollectionUI() {
      const statsEl = document.getElementById('collection-stats');
      const bossesEl = document.getElementById('collection-bosses');
      if (!statsEl || !bossesEl) return;

      const pb = loadPersonalBestData();
      const col = normalizeCollection(pb.collection);
      const allNames = getAllBossNames();

      let totalBosses = 0;
      Object.keys(col.bossesDefeated).forEach((n) => { totalBosses += Number(col.bossesDefeated[n]) || 0; });
      const found = allNames.filter((n) => (Number(col.bossesDefeated[n]) || 0) > 0).length;

      const furthest = col.furthestAnte > 0
        ? tr('ANTE {0} · BOSS {1}', col.furthestAnte, toRoman(col.furthestManche))
        : '—';

      const cards = [
        { label: tr('RUN GIOCATE'), value: col.runsPlayed.toLocaleString('it-IT'), color: '#e0d8cc' },
        { label: tr('MIGLIOR PUNTEGGIO'), value: fmtScore(pb.bestScore), color: '#fde047' },
        { label: tr('ANTE PIÙ AVANZATA'), value: furthest, color: '#c96969' },
        { label: tr('BOSS SCONFITTI'), value: totalBosses.toLocaleString('it-IT'), color: '#e06c6c' },
        { label: tr('BOSS SCOPERTI'), value: found + ' / ' + allNames.length, color: '#8ab8de' },
        { label: tr('SFERE TOTALI'), value: col.totalSpheres.toLocaleString('it-IT'), color: '#8ab8de' },
        { label: tr('SOLDI TOTALI'), value: '$' + col.totalMoney.toLocaleString('it-IT'), color: '#59b38c' },
        { label: tr('SIGILLI TOTALI'), value: col.totalCrowns.toLocaleString('it-IT'), color: '#facc15' },
        { label: tr('MIGLIOR FACILE'), value: fmtScore(col.bestScoreByDiff.easy), color: '#59b38c' },
        { label: tr('MIGLIOR MEDIA'), value: fmtScore(col.bestScoreByDiff.medium), color: '#fde047' },
        { label: tr('MIGLIOR DIFFICILE'), value: fmtScore(col.bestScoreByDiff.hard), color: '#e06c6c' }
      ];

      statsEl.innerHTML = cards.map((c) =>
        '<div class="bg-[#11100e] border border-[#292520] p-2">' +
          '<div class="font-pixel text-[10px] text-[#857d70] leading-tight">' + escapeHtmlC(c.label) + '</div>' +
          '<div class="font-pixel font-bold text-sm mt-0.5" style="color:' + c.color + '">' + escapeHtmlC(c.value) + '</div>' +
        '</div>'
      ).join('');

      bossesEl.innerHTML = allNames.map((name) => {
        const count = Number(col.bossesDefeated[name]) || 0;
        const unlocked = count > 0;
        const display = unlocked ? tr(name) : '???';
        return '<div class="flex items-center gap-2 bg-[#100f0d] px-2 py-1 border ' + (unlocked ? 'border-[#2a7a58]' : 'border-[#221f1a]') + '">' +
          '<span class="text-sm ' + (unlocked ? 'text-[#59b38c]' : 'text-[#4a4640]') + '">' + (unlocked ? '◆' : '◇') + '</span>' +
          '<span class="font-pixel text-xs ' + (unlocked ? 'text-[#e0d8cc]' : 'text-[#5d5750]') + ' flex-1 truncate">' + escapeHtmlC(display) + '</span>' +
          (unlocked
            ? '<span class="font-pixel text-[10px] text-[#fde047]">×' + count + '</span>'
            : '<span class="font-pixel text-[10px] text-[#5d5750]">LOCKED</span>') +
          '</div>';
      }).join('');
    }

    function openCollection() {
      collectionOpen = true;
      renderCollectionUI();
      document.getElementById('modal-collection').classList.remove('hidden');
      refreshI18n(true);
    }

    function closeCollection() {
      collectionOpen = false;
      document.getElementById('modal-collection').classList.add('hidden');
    }

    function recordRunEnd(finalScore, enc) {
      // Basta UNA partita giocata in FACILE per sbloccare la difficoltà MEDIA
      // (e di conseguenza il Mercato Nero, attivo solo in MEDIA/DIFFICILE).
      if (gameState.difficulty === 'easy' && !difficultyProgress.unlocked.medium) {
        difficultyProgress.unlocked.medium = true;
        saveDifficultyProgress(difficultyProgress);
        markMediumUnlockTutorialPending();
        renderDifficultySelectorUI();
      }

      const pb = loadPersonalBestData();
      const killerText = tr('ANTE {0} · BOSS {1} ({2})', enc.anteRoman, enc.roman, tr(enc.name));
      const isNewRecord = finalScore > pb.bestScore;

      if (isNewRecord) {
        pb.bestScore = finalScore;
        pb.killerLabel = killerText;
      }
      if (gameState.spheresCollectedRun > pb.bestSpheres) {
        pb.bestSpheres = gameState.spheresCollectedRun;
      }
      if (gameState.money > pb.bestMoney) {
        pb.bestMoney = gameState.money;
      }
      if (gameState.crowns > pb.bestCrowns) {
        pb.bestCrowns = gameState.crowns;
      }

      pb.history.unshift({
        killer: `A${enc.anteRoman}·B${enc.roman}`,
        score: finalScore,
        spheres: gameState.spheresCollectedRun,
        money: gameState.money,
        crowns: gameState.crowns
      });
      pb.history = pb.history.slice(0, 4);

      // Aggiorna le statistiche cumulative della Collezione
      const col = normalizeCollection(pb.collection);
      col.runsPlayed += 1;
      col.totalSpheres += Math.max(0, Number(gameState.spheresCollectedRun) || 0);
      col.totalMoney += Math.max(0, Number(gameState.money) || 0);
      col.totalCrowns += Math.max(0, Number(gameState.crowns) || 0);
      const diffId = gameState.difficulty || 'easy';
      if (col.bestScoreByDiff[diffId] !== undefined) {
        col.bestScoreByDiff[diffId] = Math.max(col.bestScoreByDiff[diffId], Number(finalScore) || 0);
      }
      updateFurthestReached(col, enc.ante, enc.manche);
      pb.collection = col;

      savePersonalBestData(pb);
      renderPersonalBestUI();
      return { isNewRecord, killerText };
    }

    const GREEN_ORB_POWERS = [
      {
        id: 'SPEED_BOOST',
        name: 'VELOCITÀ POTENZIATA',
        banner: 'VELOCITÀ POTENZIATA!',
        trailColor: 'rgba(56, 189, 248, 0.75)',
        ballTint: '#38bdf8',
        duration: 10
      },
      {
        id: 'LUCKY_BALL',
        name: 'PALLA FORTUNATA',
        banner: 'PALLA FORTUNATA! 2X',
        trailColor: 'rgba(250, 204, 21, 0.75)',
        ballTint: '#facc15',
        duration: 11
      },
      {
        id: 'MAGNET_CORE',
        name: 'NUCLEO MAGNETICO',
        banner: 'NUCLEO MAGNETICO!',
        trailColor: 'rgba(52, 211, 153, 0.75)',
        ballTint: '#34d399',
        duration: 10
      },
      {
        id: 'MULT_SURGE',
        name: 'SOVRACCARICO MOLT',
        banner: 'SOVRACCARICO +MOLT!',
        trailColor: 'rgba(248, 113, 113, 0.75)',
        ballTint: '#f87171',
        duration: 9
      }
    ];

    /**
     * Sistema interno di probabilità casuale e cooldown temporali per le abilità attive
     */
    const SKILL_PROCS = {
      greenMultiball:     { chances: [0, 0.55, 0.80], cooldown: 10 },
      giantGreenBall:     { chances: [0, 0.50, 0.75], cooldown: 12 },
      bumperPower:        { chances: [0, 0.50, 0.70, 0.90], cooldown: 0.7 },
      slingshotOverdrive: { chances: [0, 0.55, 0.75, 0.95], cooldown: 0.8 },
      flipperFrenzy:      { chances: [0, 0.65, 0.85, 1.00], cooldown: 0.7 },
      rampMastery:        { chances: [0, 0.75, 0.90, 1.00], cooldown: 1.5 },
      tunnelEcho:         { chances: [0, 0.75, 0.90, 1.00], cooldown: 1.5 },
      pelletSynergy:      { chances: [0, 1.00, 1.00], cooldown: 0.4 },
      goldenMultiplier:   { chances: [0, 0.70, 0.95], cooldown: 0.8 },
      multiballEcho:      { chances: [0, 0.65, 0.90], cooldown: 3.5 },
      chainSpark:         { chances: [0, 0.45, 0.65, 0.85], cooldown: 1.2 },
      dragonBreath:       { chances: [0, 0.45, 0.70], cooldown: 3.5 },
      cosmicOrbit:        { chances: [0, 0.60, 0.85], cooldown: 1.5 }
    };

    function tryTriggerSkill(skillId) {
      // Il Ladro di Talenti disattiva un'abilità per l'intero scontro
      if (gameState.disabledSkillId && gameState.disabledSkillId === skillId) return false;
      const lvl = gameState.skills[skillId] || 0;
      if (lvl <= 0) return false;
      const cfg = SKILL_PROCS[skillId];
      if (!cfg) return true;

      const now = performance.now() / 1000;
      const nextReady = gameState.skillCooldowns[skillId] || 0;
      if (now < nextReady) return false;

      const chance = cfg.chances[Math.min(lvl, cfg.chances.length - 1)] || 0.4;
      if (Math.random() <= chance) {
        gameState.skillCooldowns[skillId] = now + cfg.cooldown;
        return true;
      }
      return false;
    }

    const SKILL_DEFINITIONS = {
      densePellets: {
        id: 'densePellets',
        title: 'SFERE PAC-MAN DENSE',
        maxLevel: 3,
        currency: 'victory',
        costs: [1, 2, 3],
        accent: '#38bdf8',
        glow: 'rgba(56, 189, 248, 0.48)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="5" cy="5" r="2" fill="#e0f2fe"/><circle cx="11" cy="5" r="2" fill="#e0f2fe"/><circle cx="8" cy="11" r="2.2" fill="#38bdf8"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const pts = 45 + lv * 35;
          return tp(`Ogni sfera bianca vale <span class="text-[#38bdf8] font-bold">${pts} Punti</span> e riappare più in fretta.`, `Each white sphere is worth <span class="text-[#38bdf8] font-bold">${pts} Points</span> and respawns faster.`);
        }
      },
      rustedMint: {
        id: 'rustedMint',
        title: 'ZECCA ARRUGGINITA',
        maxLevel: 3,
        currency: 'victory',
        costs: [1, 2, 3],
        accent: '#eab308',
        glow: 'rgba(234, 179, 8, 0.45)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="8" cy="8" r="5.5" fill="#92400e" stroke="#eab308" stroke-width="1.4"/><text x="8" y="10.5" text-anchor="middle" fill="#fef3c7" font-size="8" font-family="monospace" font-weight="bold">$</text></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const cash = 2 + lv;
          const pts = lv * 60;
          return tp(`Ogni sfera dorata dà <span class="text-[#59b38c] font-bold">$${cash}</span> e <span class="text-[#38bdf8] font-bold">+${pts} Punti</span>.`, `Each golden sphere gives <span class="text-[#59b38c] font-bold">$${cash}</span> and <span class="text-[#38bdf8] font-bold">+${pts} Points</span>.`);
        }
      },
      pelletOverflow: {
        id: 'pelletOverflow',
        title: 'PIOGGIA DI SFERE',
        maxLevel: 3,
        currency: 'victory',
        costs: [2, 3, 4],
        accent: '#94a9bd',
        glow: 'rgba(148, 169, 189, 0.45)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="4" cy="4" r="1.6" fill="#dfe7ee"/><circle cx="8" cy="6" r="1.6" fill="#c3d2df"/><circle cx="12" cy="4" r="1.6" fill="#dfe7ee"/><circle cx="6" cy="10" r="1.6" fill="#c3d2df"/><circle cx="10" cy="10" r="1.6" fill="#dfe7ee"/><circle cx="8" cy="13.5" r="1.4" fill="#a9bac9"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`Aggiunge <b>${lv * 4}</b> sfere bianche extra sul tavolo.`, `Adds <b>${lv * 4}</b> extra white spheres to the table.`);
        }
      },
      goldRush: {
        id: 'goldRush',
        title: 'VENA AUREA',
        maxLevel: 2,
        currency: 'victory',
        costs: [3, 4],
        accent: '#b9a071',
        glow: 'rgba(185, 160, 113, 0.45)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="5" cy="6" r="2.6" fill="#6b5626" stroke="#c9b184" stroke-width="1.2"/><circle cx="11" cy="9.5" r="2.6" fill="#6b5626" stroke="#c9b184" stroke-width="1.2"/><text x="11" y="12" text-anchor="middle" fill="#e3d6b6" font-size="5" font-family="monospace" font-weight="bold">$</text></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`Aggiunge <b>${lv * 2}</b> monete d'oro extra sul tavolo.`, `Adds <b>${lv * 2}</b> extra gold coins to the table.`);
        }
      },
      bumperMult: {
        id: 'bumperMult',
        title: 'FUNGHI MOLTIPLICATORI',
        maxLevel: 4,
        currency: 'victory',
        costs: [4, 5, 6, 8],
        accent: '#b9755c',
        glow: 'rgba(185, 117, 92, 0.45)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="8" cy="8" r="5.5" fill="#4a2420" stroke="#c48a74" stroke-width="1.4"/><circle cx="8" cy="8" r="2.4" fill="#7a4a38"/><path d="M11.5 4.5 L14 2" stroke="#e0b6a4" stroke-width="1.4"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const mult = (0.25 * (lv + 1)).toFixed(2).replace('.', ',');
          return tp(`Ogni colpo ai funghi aggiunge <span class="text-[#f87171] font-bold">+${mult}x Molt</span>.`, `Each bumper hit adds <span class="text-[#f87171] font-bold">+${mult}x Mult</span>.`);
        }
      },
      overheatCore: {
        id: 'overheatCore',
        title: 'NUCLEO INCANDESCENTE',
        maxLevel: 2,
        currency: 'victory',
        costs: [4, 6],
        accent: '#e0a24b',
        glow: 'rgba(224, 162, 75, 0.5)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="8" cy="8" r="5.5" fill="#7c2d12" stroke="#f3b562" stroke-width="1.4"/><circle cx="8" cy="8" r="2.4" fill="#fde68a"/><path d="M8 1 L9.4 5 M15 8 L11 9.4 M8 15 L6.6 11 M1 8 L5 6.6" stroke="#fbbf24" stroke-width="1.2"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const threshold = lv === 1 ? 50 : 100;
          const radius = 120 + lv * 38;
          const pct = Math.round((radius / 158 - 1) * 100);
          const bonus = 2500 * lv;
          const radiusTxt = pct > 0 ? `<b>${tp('raggio +', 'radius +')}${pct}%</b>` : `<b>${tp('raggio base', 'base radius')}</b>`;
          return tp(`La pallina si fonde a <b>${threshold}x Molt</b>: la detonazione ha ${radiusTxt}, raccoglie le sfere vicine e converte il ${threshold}x in <span class="text-[#38bdf8] font-bold">≈+${bonus.toLocaleString('it-IT')} Punti</span>.`, `The ball melts at <b>${threshold}x Mult</b>: the detonation has ${radiusTxt}, collects nearby spheres and converts the ${threshold}x into <span class="text-[#38bdf8] font-bold">≈+${bonus.toLocaleString('it-IT')} Points</span>.`);
        }
      },
      freezeBall: {
        id: 'freezeBall',
        title: 'CONGELAMENTO',
        maxLevel: 1,
        currency: 'crownMoney',
        costs: [0],
        sealCost: 2,
        moneyCost: 100,
        accent: '#7dd3fc',
        glow: 'rgba(125, 211, 252, 0.6)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M8 1.5 V14.5 M2.4 4.7 L13.6 11.3 M13.6 4.7 L2.4 11.3" stroke="#bae6fd" stroke-width="1.6"/><path d="M8 4 L6 2.6 M8 4 L10 2.6 M8 12 L6 13.4 M8 12 L10 13.4" stroke="#e0f2fe" stroke-width="1.3"/></svg>`,
        desc: (lvl, isMax) => tp(`Congela il nucleo: la pallina <b>non si fonde più</b> a 100x Molt e il moltiplicatore può continuare a salire. Rimuove NUCLEO INCANDESCENTE. Sbloccabile dopo <b>10.000.000 Punti</b>.`, `Freezes the core: the ball <b>no longer melts</b> at 100x Mult and the multiplier can keep climbing. Removes INCANDESCENT CORE. Unlocked after <b>10,000,000 Points</b>.`)
      },
      slingshotOverdrive: {
        id: 'slingshotOverdrive',
        title: 'FIONDE AD ALTA TENSIONE',
        maxLevel: 3,
        currency: 'victory',
        costs: [1, 2, 3],
        accent: '#fb923c',
        glow: 'rgba(251, 146, 60, 0.48)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M4 3 L12 13" stroke="#fb923c" stroke-width="2.4" stroke-linecap="round"/><path d="M9 4 L6 8 L10 8 L7 12" stroke="#fed7aa" stroke-width="1.4"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const table = [0, 55, 115, 180];
          const pts = 80 + (table[lv] || 0);
          const multTxt = lv >= 2
            ? ` ${tp('e', 'and')} <span class="text-[#f87171] font-bold">+1x ${tp('Molt', 'Mult')}</span>`
            : '';
          return tp(`Le fionde spingono più forte: <span class="text-[#38bdf8] font-bold">${pts} Punti</span> a colpo${multTxt}.`, `Slingshots push harder: <span class="text-[#38bdf8] font-bold">${pts} Points</span> per hit${multTxt}.`);
        }
      },
      extraBalls: {
        id: 'extraBalls',
        title: 'PALLINE INIZIALI',
        maxLevel: 3,
        currency: 'victory',
        costs: [2, 3, 4],
        accent: '#e2d9c8',
        glow: 'rgba(226, 217, 200, 0.45)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="8" cy="8" r="5.5" fill="#d6cfc2" stroke="#141311" stroke-width="1.5"/><rect x="5.5" y="5.5" width="2.5" height="2.5" fill="#ffffff"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`Affronti ogni Boss con <b>${lv + 1}</b> palline disponibili.`, `Face each Boss with <b>${lv + 1}</b> balls available.`);
        }
      },
      pelletSynergy: {
        id: 'pelletSynergy',
        title: 'SINERGIA SFERE',
        maxLevel: 2,
        currency: 'victory',
        costs: [2, 3],
        accent: '#818cf8',
        glow: 'rgba(129, 140, 248, 0.48)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="4" cy="8" r="2" fill="#c7d2fe"/><path d="M6.5 8 H9.5" stroke="#818cf8" stroke-width="1.8"/><circle cx="12" cy="8" r="2.4" fill="#f87171"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const req = lv === 1 ? 6 : 4;
          return tp(`Ogni <b>${req}</b> sfere bianche raccolte ottieni <span class="text-[#f87171] font-bold">+1x Moltiplicatore</span>.`, `For every <b>${req}</b> white spheres collected you gain <span class="text-[#f87171] font-bold">+1x Multiplier</span>.`);
        }
      },
      goldMagnet: {
        id: 'goldMagnet',
        title: 'CALAMITA AUREA',
        maxLevel: 2,
        currency: 'victory',
        costs: [2, 3],
        accent: '#fbbf24',
        glow: 'rgba(251, 191, 36, 0.45)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M4 3 V8 C4 11 12 11 12 8 V3" stroke="#fbbf24" stroke-width="2.2"/><rect x="3" y="2" width="2" height="2.5" fill="#ef4444"/><rect x="11" y="2" width="2" height="2.5" fill="#38bdf8"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const radius = lv === 1 ? 55 : 85;
          const pct = Math.round((radius / 55 - 1) * 100);
          const radiusTxt = pct > 0 ? `<b>${tp('raggio +', 'radius +')}${pct}%</b>` : `<b>${tp('raggio base', 'base radius')}</b>`;
          return tp(`Attira le sfere vicine entro un ${radiusTxt}.`, `Attracts nearby spheres within a ${radiusTxt}.`);
        }
      },
      pocketInterest: {
        id: 'pocketInterest',
        title: 'RENDITA DEL TAVOLO',
        maxLevel: 2,
        currency: 'victory',
        costs: [2, 4],
        accent: '#34d399',
        glow: 'rgba(52, 211, 153, 0.45)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><rect x="3" y="4" width="10" height="8" rx="1.5" stroke="#34d399" stroke-width="1.6"/><circle cx="8" cy="8" r="2" fill="#6ee7b7"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`Inizi ogni Boss con <span class="text-[#38bdf8] font-bold">+${lv * 120} Punti</span> già caricati.`, `Start each Boss with <span class="text-[#38bdf8] font-bold">+${lv * 120} Points</span> already banked.`);
        }
      },
      rampMastery: {
        id: 'rampMastery',
        title: 'MAESTRIA DELLA RAMPA',
        maxLevel: 3,
        currency: 'victory',
        costs: [3, 4, 5],
        accent: '#f59e0b',
        glow: 'rgba(245, 158, 11, 0.48)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M3 13 C3 6, 7 3, 13 3" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round"/><path d="M10 2 L13.5 3 L12 6.5" stroke="#fef08a" stroke-width="1.5"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const pts = 300 + lv * 180;
          return tp(`La rampa dà fino a <span class="text-[#38bdf8] font-bold">+${pts} Punti</span> e <span class="text-[#f87171] font-bold">+${1 + lv}x Molt</span>.`, `The ramp gives up to <span class="text-[#38bdf8] font-bold">+${pts} Points</span> and <span class="text-[#f87171] font-bold">+${1 + lv}x Mult</span>.`);
        }
      },
      tunnelEcho: {
        id: 'tunnelEcho',
        title: 'ECO DEL TUNNEL',
        maxLevel: 3,
        currency: 'victory',
        costs: [3, 4, 5],
        accent: '#2dd4bf',
        glow: 'rgba(45, 212, 191, 0.48)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="8" cy="8" r="5.5" stroke="#2dd4bf" stroke-width="1.8"/><circle cx="8" cy="8" r="2.5" stroke="#ccfbf1" stroke-width="1.4"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const pts = 250 + lv * 160;
          return tp(`Uscire dal tunnel dà fino a <span class="text-[#38bdf8] font-bold">+${pts} Punti</span> e <span class="text-[#f87171] font-bold">+${lv}x Molt</span>.`, `Exiting the tunnel gives up to <span class="text-[#38bdf8] font-bold">+${pts} Points</span> and <span class="text-[#f87171] font-bold">+${lv}x Mult</span>.`);
        }
      },
      goldenMultiplier: {
        id: 'goldenMultiplier',
        title: 'ALCHIMIA DORATA',
        maxLevel: 2,
        currency: 'victory',
        costs: [3, 4],
        accent: '#facc15',
        glow: 'rgba(250, 204, 21, 0.48)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="4.5" cy="8" r="2.3" fill="#facc15"/><path d="M7.2 8 H9.5" stroke="#eab308" stroke-width="1.8"/><path d="M11 5.5 L14 10.5 M14 5.5 L11 10.5" stroke="#f87171" stroke-width="1.8"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`Le sfere dorate aggiungono <span class="text-[#f87171] font-bold">+${lv}x Moltiplicatore</span>.`, `Golden spheres add <span class="text-[#f87171] font-bold">+${lv}x Multiplier</span>.`);
        }
      },
      bumperPower: {
        id: 'bumperPower',
        title: 'FUNGHI SOVRACCARICHI',
        maxLevel: 3,
        currency: 'victory',
        costs: [3, 4, 5],
        accent: '#ef4444',
        glow: 'rgba(239, 68, 68, 0.48)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="8" cy="8" r="6" fill="#7f1d1d" stroke="#ef4444" stroke-width="1.5"/><circle cx="8" cy="8" r="2.5" fill="#fbbf24"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`La scarica extra dei funghi vale <span class="text-[#38bdf8] font-bold">+${lv * 90} Punti</span>.`, `The bumpers' extra discharge is worth <span class="text-[#38bdf8] font-bold">+${lv * 90} Points</span>.`);
        }
      },
      flipperFrenzy: {
        id: 'flipperFrenzy',
        title: 'FRENESIA DELLE PALETTE',
        maxLevel: 3,
        currency: 'victory',
        costs: [4, 5, 6],
        accent: '#f43f5e',
        glow: 'rgba(244, 63, 94, 0.48)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M2 11 L7 13.5 L8 12 L3.5 9 Z" fill="#f43f5e"/><path d="M14 11 L9 13.5 L8 12 L12.5 9 Z" fill="#f43f5e"/><path d="M8 3 L9.5 6.5 L6.5 6.5 Z" fill="#fecdd3"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`Colpire con le palette dà <span class="text-[#f87171] font-bold">+${lv}x Molt</span> e <span class="text-[#38bdf8] font-bold">+${lv * 40} Punti</span>.`, `Hitting with the flippers gives <span class="text-[#f87171] font-bold">+${lv}x Mult</span> and <span class="text-[#38bdf8] font-bold">+${lv * 40} Points</span>.`);
        }
      },
      comboGears: {
        id: 'comboGears',
        title: 'INGRANAGGI COMBO',
        maxLevel: 3,
        currency: 'victory',
        costs: [4, 5, 6],
        accent: '#f87171',
        glow: 'rgba(248, 113, 113, 0.48)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="8" cy="8" r="4.5" stroke="#f87171" stroke-width="2"/><path d="M8 1.5 V3.5 M8 12.5 V14.5 M1.5 8 H3.5 M12.5 8 H14.5" stroke="#fecaca" stroke-width="1.8"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`Rampa e tunnel aggiungono <span class="text-[#f87171] font-bold">+${lv}x Moltiplicatore</span> garantito.`, `Ramp and tunnel add a guaranteed <span class="text-[#f87171] font-bold">+${lv}x Multiplier</span>.`);
        }
      },
      chainSpark: {
        id: 'chainSpark',
        title: 'SCINTILLA A CATENA',
        maxLevel: 3,
        currency: 'victory',
        costs: [4, 5, 6],
        accent: '#60a5fa',
        glow: 'rgba(96, 165, 250, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M9 1.5 L4 8.5 H8 L7 14.5 L12 7.5 H8 Z" fill="#60a5fa" stroke="#dbeafe" stroke-width="0.9"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`La scintilla dei funghi colpisce una sfera per <span class="text-[#38bdf8] font-bold">+${lv * 140} Punti</span>.`, `The bumpers' spark hits a sphere for <span class="text-[#38bdf8] font-bold">+${lv * 140} Points</span>.`);
        }
      },
      ballSaver: {
        id: 'ballSaver',
        title: 'SALVA PALLINA',
        maxLevel: 2,
        currency: 'victory',
        costs: [5, 7],
        accent: '#60a5fa',
        glow: 'rgba(96, 165, 250, 0.48)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M3 3 H13 V8 C13 11.5 8 14 8 14 C8 14 3 11.5 3 8 Z" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.4"/><path d="M6 8 L7.5 9.5 L10.5 6.5" stroke="#bfdbfe" stroke-width="1.5"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const pct = [0, 15, 60][Math.min(lv, 2)] || 0;
          return tp(`Salvi la pallina persa con il <b>${pct}%</b> di probabilità (un tentativo per Boss).`, `Chance to save a lost ball: <b>${pct}%</b> (one attempt per Boss).`);
        }
      },
      spareBallsToPoints: {
        id: 'spareBallsToPoints',
        title: 'CONVERSIONE PALLINE',
        maxLevel: 1,
        currency: 'victory',
        costs: [3],
        accent: '#fde047',
        glow: 'rgba(253, 224, 71, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="4.8" cy="8" r="2.7" fill="#d6cfc2" stroke="#141311" stroke-width="1.2"/><path d="M8.2 8 H10.6 M9.6 6.8 L10.8 8 L9.6 9.2" stroke="#fde047" stroke-width="1.4" stroke-linecap="round"/><polygon points="13.2,5.3 15.6,8 13.2,10.7 10.8,8" fill="#eab308" stroke="#fef08a" stroke-width="1"/></svg>`,
        desc: () => tp(`Ogni pallina non usata a fine round vale <span class="text-[#fde047] font-bold">+1 Punto Vittoria</span>.`, `Each unused ball at round end is worth <span class="text-[#fde047] font-bold">+1 Victory Point</span>.`)
      },
      skipBoss: {
        id: 'skipBoss',
        title: 'SALTA BOSS ($20)',
        maxLevel: 1,
        currency: 'victory',
        costs: [6],
        accent: '#fde047',
        glow: 'rgba(253, 224, 71, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M3 4 L8 8 L3 12 Z" fill="#fde047"/><path d="M8 4 L13 8 L8 12 Z" fill="#f59e0b"/><rect x="13" y="4" width="1.5" height="8" fill="#fef08a"/></svg>`,
        desc: () => tp(`Puoi saltare un Boss una volta pagando <span class="text-[#59b38c] font-bold">$20</span>.`, `You can skip a Boss once by paying <span class="text-[#59b38c] font-bold">$20</span>.`)
      },
      hotCore: {
        id: 'hotCore',
        title: 'NUCLEO INFUOCATO',
        maxLevel: 2,
        currency: 'victory',
        costs: [5, 7],
        accent: '#fb7185',
        glow: 'rgba(251, 113, 133, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M8 2 C10 5, 13 6.5, 12 10.5 C11.3 13, 9.5 14, 8 14 C6.5 14, 4.7 13, 4 10.5 C3 6.5, 6 5, 8 2 Z" fill="#e11d48" stroke="#fda4af" stroke-width="1.2"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`Ogni 10 rimbalzi consecutivi ottieni <span class="text-[#f87171] font-bold">+${lv}x Moltiplicatore</span>.`, `Every 10 consecutive bounces you gain <span class="text-[#f87171] font-bold">+${lv}x Multiplier</span>.`);
        }
      },
      greenOrbsUnlock: {
        id: 'greenOrbsUnlock',
        title: 'SFERE VERDI POTERI',
        maxLevel: 2,
        currency: 'crown',
        costs: [1, 2],
        accent: '#34d399',
        glow: 'rgba(52, 211, 153, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="8" cy="8" r="5.5" fill="#065f46" stroke="#34d399" stroke-width="1.5"/><path d="M8 4 L9.5 7 L12.5 8 L9.5 9.5 L8 12.5 L6.5 9.5 L3.5 8 L6.5 7 Z" fill="#a7f3d0"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const orbs = [0, 3, 5][Math.min(lv, 2)] || 0;
          return tp(`Sul tavolo compaiono <b>${orbs}</b> Sfere Verdi che attivano poteri speciali.`, `<b>${orbs}</b> Green Spheres appear on the table, activating special powers.`);
        }
      },
      perfectLaunch: {
        id: 'perfectLaunch',
        title: 'SLANCIO DELLA MOLLA',
        maxLevel: 3,
        currency: 'victory',
        costs: [3, 5, 7],
        accent: '#e8d29a',
        glow: 'rgba(232, 210, 154, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M8 1.5 V6" stroke="#e8d29a" stroke-width="1.6"/><path d="M5.5 14 L8 6 L10.5 14" stroke="#e8d29a" stroke-width="1.5" fill="none"/><path d="M6.4 11.6 H9.6 M5.6 13.4 H10.4" stroke="#8a7a55" stroke-width="1.2"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const table = [null,
            { windowPct: 0.08, chips: 300 },
            { windowPct: 0.16, chips: 600 },
            { windowPct: 0.28, chips: 1000 }
          ];
          const cfg = table[Math.min(Math.max(lv, 1), 3)];
          return tp(`Rilascia la molla nella zona dorata: finestra <b>${Math.round(cfg.windowPct * 100)}%</b> della barra e <span class="text-[#38bdf8] font-bold">+${cfg.chips} Punti</span>.`, `Release the plunger in the golden zone: a <b>${Math.round(cfg.windowPct * 100)}%</b> window of the bar and <span class="text-[#38bdf8] font-bold">+${cfg.chips} Points</span>.`);
        }
      },
      perfectMomentum: {
        id: 'perfectMomentum',
        title: 'SLANCIO PERFETTO',
        maxLevel: 3,
        currency: 'victory',
        costs: [3, 4, 6],
        accent: '#f6c56b',
        glow: 'rgba(246, 197, 107, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M2 12 L8 5 L14 12" stroke="#f6c56b" stroke-width="2" fill="none"/><path d="M8 1.5 V7" stroke="#fff2c4" stroke-width="1.6"/><path d="M6.2 3 L8 1 L9.8 3" stroke="#fff2c4" stroke-width="1.6" fill="none"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`Ogni colpo perfetto sulle fionde dà <span class="text-[#f87171] font-bold">+${lv + 1}x Molt</span> extra (serve TEMPO PERFETTO).`, `Each perfect slingshot hit gives an extra <span class="text-[#f87171] font-bold">+${lv + 1}x Mult</span> (requires PERFECT TIMING).`);
        }
      },
      perfectTiming: {
        id: 'perfectTiming',
        title: 'TEMPO PERFETTO',
        maxLevel: 2,
        currency: 'crown',
        costs: [2, 3],
        accent: '#f3d98a',
        glow: 'rgba(243, 217, 138, 0.6)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="8" cy="8" r="5.5" fill="#3a2f16" stroke="#f3d98a" stroke-width="1.4"/><path d="M8 8 L8 4.4" stroke="#fef3c7" stroke-width="1.6"/><path d="M8 8 L10.8 9.6" stroke="#fef3c7" stroke-width="1.6"/><path d="M13.6 2.4 L14.8 1.2" stroke="#fde047" stroke-width="1.4"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const table = [null,
            { window: 180, forceMult: 1.25, chips: 150, mult: 1 },
            { window: 240, forceMult: 1.45, chips: 320, mult: 2 }
          ];
          const cfg = table[Math.min(Math.max(lv, 1), 2)];
          return tp(`Premi SPAZIO appena la pallina tocca la fionda: finestra <b>${cfg.window}ms</b>, spinta <b>×${cfg.forceMult}</b>, <span class="text-[#38bdf8] font-bold">+${cfg.chips} Punti</span> e <span class="text-[#f87171] font-bold">+${cfg.mult}x Molt</span>.`, `Press SPACE right as the ball touches the slingshot: a <b>${cfg.window}ms</b> window, <b>×${cfg.forceMult}</b> push, <span class="text-[#38bdf8] font-bold">+${cfg.chips} Points</span> and <span class="text-[#f87171] font-bold">+${cfg.mult}x Mult</span>.`);
        }
      },
      royalMultiplier: {
        id: 'royalMultiplier',
        title: 'DECRETO REALE',
        maxLevel: 2,
        currency: 'crown',
        costs: [1, 2],
        accent: '#fbbf24',
        glow: 'rgba(251, 191, 36, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><polygon points="8,1.5 14.5,8 8,14.5 1.5,8" fill="#92400e" stroke="#fde047" stroke-width="1.4"/><polygon points="8,4.5 11.5,8 8,11.5 4.5,8" fill="#fef08a"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`Inizi ogni Boss con <span class="text-[#f87171] font-bold">+${lv * 3}x Moltiplicatore</span>.`, `Start each Boss with <span class="text-[#f87171] font-bold">+${lv * 3}x Multiplier</span>.`);
        }
      },
      greenPowerMastery: {
        id: 'greenPowerMastery',
        title: 'EVOLUZIONE POTERI VERDI',
        maxLevel: 3,
        currency: 'crown',
        costs: [1, 2, 3],
        accent: '#10b981',
        glow: 'rgba(16, 185, 129, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><polygon points="8,1.5 14,5 14,11 8,14.5 2,11 2,5" fill="#047857" stroke="#6ee7b7" stroke-width="1.4"/><path d="M8 4.5 V11.5 M4.5 8 H11.5" stroke="#ecfdf5" stroke-width="1.6"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`Le Sfere Verdi durano <b>+${lv * 4}s</b> in più, danno <span class="text-[#38bdf8] font-bold">+${lv * 250} Punti</span> e <span class="text-[#f87171] font-bold">+${lv}x Molt</span>.`, `Green Spheres last <b>+${lv * 4}s</b> longer, give <span class="text-[#38bdf8] font-bold">+${lv * 250} Points</span> and <span class="text-[#f87171] font-bold">+${lv}x Mult</span>.`);
        }
      },
      greenMultiball: {
        id: 'greenMultiball',
        title: 'MULTIPALLA VERDE',
        maxLevel: 2,
        currency: 'crown',
        costs: [1, 2],
        accent: '#22c55e',
        glow: 'rgba(34, 197, 94, 0.6)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="5" cy="6" r="2.6" fill="#4ade80" stroke="#052e16" stroke-width="1"/><circle cx="11" cy="6" r="2.6" fill="#4ade80" stroke="#052e16" stroke-width="1"/><circle cx="8" cy="11.2" r="2.6" fill="#bbf7d0" stroke="#052e16" stroke-width="1"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const balls = [1, 2, 3][Math.min(lv, 2)] || 1;
          return tp(`Le sfere verdi mettono in campo fino a <b>${balls}</b> palline insieme.`, `Green spheres put up to <b>${balls}</b> balls in play together.`);
        }
      },
      luckyBallCrown: {
        id: 'luckyBallCrown',
        title: 'PALLA FORTUNATA SUPREMA',
        maxLevel: 2,
        currency: 'crown',
        costs: [2, 3],
        accent: '#fde047',
        glow: 'rgba(253, 224, 71, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M8 2 L9.8 5.8 L14 6.4 L11 9.3 L11.7 13.5 L8 11.5 L4.3 13.5 L5 9.3 L2 6.4 L6.2 5.8 Z" fill="#eab308" stroke="#fef08a" stroke-width="1"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`Il <span class="text-[#38bdf8] font-bold">${lv * 20}%</span> delle volte raddoppi i Punti di un colpo.`, `<span class="text-[#38bdf8] font-bold">${lv * 20}%</span> of the time you double a hit's Points.`);
        }
      },
      multiballEcho: {
        id: 'multiballEcho',
        title: 'TEMPESTA DI RIMBALZI',
        maxLevel: 2,
        currency: 'crown',
        costs: [2, 3],
        accent: '#c084fc',
        glow: 'rgba(192, 132, 252, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="5" cy="6" r="2.5" fill="#e9d5ff"/><circle cx="11" cy="10" r="2.5" fill="#c084fc"/><path d="M3 12 L13 4" stroke="#fde047" stroke-width="1.4"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const chance = lv >= 2 ? 90 : 65;
          return tp(`Sui rimbalzi scatta una scarica di <span class="text-[#38bdf8] font-bold">+400 Punti</span> e <span class="text-[#f87171] font-bold">+1x Molt</span> con il <b>${chance}%</b> di probabilità.`, `On bounces, a burst of <span class="text-[#38bdf8] font-bold">+400 Points</span> and <span class="text-[#38bdf8] font-bold">+1x Mult</span> triggers with a <b>${chance}%</b> chance.`);
        }
      },
      giantGreenBall: {
        id: 'giantGreenBall',
        title: 'PALLA GIGANTE VERDE',
        maxLevel: 2,
        currency: 'crown',
        costs: [2, 3],
        accent: '#4ade80',
        glow: 'rgba(74, 222, 128, 0.65)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="8" cy="8" r="6.4" fill="#16a34a" stroke="#bbf7d0" stroke-width="1.4"/><circle cx="5.8" cy="5.8" r="1.6" fill="#ffffff"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const pct = [0, 50, 75][Math.min(lv, 2)] || 0;
          return tp(`Le sfere verdi trasformano la pallina in Palla Gigante con il <b>${pct}%</b> di probabilità.`, `Green spheres turn the ball into a Giant Ball with a <b>${pct}%</b> chance.`);
        }
      },
      cosmicOrbit: {
        id: 'cosmicOrbit',
        title: 'ORBITA COSMICA',
        maxLevel: 2,
        currency: 'crown',
        costs: [2, 3],
        accent: '#a78bfa',
        glow: 'rgba(167, 139, 250, 0.6)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="8" cy="8" r="2.8" fill="#c4b5fd"/><ellipse cx="8" cy="8" rx="6.5" ry="2.8" transform="rotate(-25 8 8)" stroke="#a78bfa" stroke-width="1.3"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`Le palline extra ottengono <span class="text-[#38bdf8] font-bold">+${lv * 180} Punti</span> bonus sui funghi.`, `Extra balls gain <span class="text-[#38bdf8] font-bold">+${lv * 180} Points</span> bonus on bumpers.`);
        }
      },
      dragonBreath: {
        id: 'dragonBreath',
        title: 'SOFFIO DEL DRAGO',
        maxLevel: 2,
        currency: 'crown',
        costs: [2, 3],
        accent: '#fb7185',
        glow: 'rgba(251, 113, 133, 0.65)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M3 10 C5 5, 9 4, 14 3 C12 7, 11 11, 7 13 C5 13.5, 3.5 12, 3 10 Z" fill="#e11d48" stroke="#fde047" stroke-width="1.1"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`L'onda dei funghi raccoglie le sfere vicine per <span class="text-[#38bdf8] font-bold">+${lv * 350} Punti</span>.`, `The bumpers' wave collects nearby spheres for <span class="text-[#38bdf8] font-bold">+${lv * 350} Points</span>.`);
        }
      },
      phoenixRebirth: {
        id: 'phoenixRebirth',
        title: 'RINASCITA DELLA FENICE',
        maxLevel: 2,
        currency: 'crown',
        costs: [2, 3],
        accent: '#f97316',
        glow: 'rgba(249, 115, 22, 0.65)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M8 2 L11 6 L14.5 5 L12 10 L8 14 L4 10 L1.5 5 L5 6 Z" fill="#ea580c" stroke="#fef08a" stroke-width="1.2"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const thr = lv >= 2 ? 45 : 65;
          return tp(`Se perdi l'ultima pallina oltre il <b>${thr}%</b> dell'obiettivo rinasci con <b>+1 pallina</b> e <span class="text-[#f87171] font-bold">+3x Molt</span>.`, `If you lose the last ball past <b>${thr}%</b> of the target you revive with <b>+1 ball</b> and <span class="text-[#f87171] font-bold">+3x Mult</span>.`);
        }
      },
      spinnerGears: {
        id: 'spinnerGears',
        title: 'INGRANAGGI DA OUTLANE',
        maxLevel: 1,
        currency: 'money',
        costs: [20],
        accent: '#c2a878',
        glow: 'rgba(194, 168, 120, 0.5)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="8" cy="8" r="4.2" fill="#3a2f22" stroke="#c2a878" stroke-width="1.4"/><circle cx="8" cy="8" r="1.4" fill="#e6d7b6"/><path d="M8 1.2 V3.2 M8 12.8 V14.8 M1.2 8 H3.2 M12.8 8 H14.8" stroke="#c2a878" stroke-width="1.6"/></svg>`,
        desc: () => tp(`Due ingranaggi nei buchi laterali vicino al drain: ogni passaggio dà <span class="text-[#38bdf8] font-bold">100 Punti</span>.`, `Two gears in the side holes near the drain: each pass gives <span class="text-[#38bdf8] font-bold">100 Points</span>.`)
      },
      spinnerTuning: {
        id: 'spinnerTuning',
        title: 'INGRANAGGI OLEATI',
        maxLevel: 3,
        currency: 'victory',
        costs: [3, 4, 5],
        accent: '#d8c08a',
        glow: 'rgba(216, 192, 138, 0.5)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="8" cy="8" r="4.2" fill="#3a2f22" stroke="#d8c08a" stroke-width="1.4"/><circle cx="8" cy="8" r="1.3" fill="#f2e6c6"/><text x="8" y="14.8" text-anchor="middle" fill="#f3d98a" font-size="5" font-family="monospace" font-weight="bold">$</text></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`Ogni passaggio negli ingranaggi dà <span class="text-[#38bdf8] font-bold">+${100 * (lv + 1)} Punti</span> e <span class="text-[#59b38c] font-bold">+$${lv}</span>.`, `Each pass through the gears gives <span class="text-[#38bdf8] font-bold">+${100 * (lv + 1)} Points</span> and <span class="text-[#59b38c] font-bold">+$${lv}</span>.`);
        }
      },
      ironBall: {
        id: 'ironBall',
        title: 'PALLA DI FERRO',
        maxLevel: 1,
        currency: 'money',
        costs: [25],
        accent: '#8b8f96',
        glow: 'rgba(139, 143, 150, 0.5)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="8" cy="8" r="5.5" fill="#3a3d42" stroke="#a9aeb6" stroke-width="1.4"/><path d="M4.5 10.5 L11.5 5.5" stroke="#d7dbe0" stroke-width="1.2"/><circle cx="6" cy="6.5" r="0.9" fill="#e7eaee"/></svg>`,
        desc: () => tp(`La pallina ha il <b>70%</b> di probabilità di distruggere i laser che tocca invece di essere eliminata.`, `The ball has a <b>70%</b> chance to destroy the lasers it touches instead of being eliminated.`)
      },
      slingshotUnlock: {
        id: 'slingshotUnlock',
        title: 'FIONDE RIPRISTINATE',
        maxLevel: 1,
        currency: 'money',
        costs: [15],
        accent: '#fb923c',
        glow: 'rgba(251, 146, 60, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M3 13 L7 7 L12 13" stroke="#fb923c" stroke-width="2"/><path d="M7 7 L9 3 M9 3 L12 5" stroke="#fed7aa" stroke-width="1.6"/></svg>`,
        desc: () => tp(`Monta le due fionde laterali sul tavolo.`, `Mount the two side slingshots on the table.`)
      },
      rampUnlock: {
        id: 'rampUnlock',
        title: 'RAMPE AGGIUNTIVE',
        maxLevel: 2,
        currency: 'money',
        costs: [15, 15],
        accent: '#f59e0b',
        glow: 'rgba(245, 158, 11, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M3 13 C4 7,8 5,13 3" stroke="#f59e0b" stroke-width="2.2"/><path d="M10 3 L13 3 L12 6" stroke="#fde68a" stroke-width="1.5"/></svg>`,
        desc: (lvl, isMax) => {
          if (isMax) return tp(`Hai entrambe le rampe: grande a sinistra, corta a destra.`, `You have both ramps: the big one on the left, the short one on the right.`);
          return lvl === 0
            ? tp(`Monta la rampa grande a sinistra.`, `Mount the big ramp on the left.`)
            : tp(`Monta anche la rampa corta a destra.`, `Also mount the short ramp on the right.`);
        }
      },
      extraBumpers: {
        id: 'extraBumpers',
        title: 'FUNGHI EXTRA SUL TAVOLO',
        maxLevel: 2,
        currency: 'money',
        costs: [15, 30],
        accent: '#34d399',
        glow: 'rgba(52, 211, 153, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="5.5" cy="8.5" r="3.6" fill="#065f46" stroke="#34d399" stroke-width="1.3"/><circle cx="10.8" cy="7.5" r="3.6" fill="#065f46" stroke="#fde047" stroke-width="1.3"/><text x="8" y="14.5" text-anchor="middle" fill="#6ee7b7" font-size="6" font-family="monospace" font-weight="bold">+2</text></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          if (lv === 1) {
            return tp(`Aggiunge <b>1</b> fungo extra permanente da <span class="text-[#38bdf8] font-bold">180 Punti</span>.`, `Adds <b>1</b> permanent extra bumper worth <span class="text-[#38bdf8] font-bold">180 Points</span>.`);
          }
          return tp(`Aggiunge <b>${lv}</b> funghi extra permanenti da <span class="text-[#38bdf8] font-bold">180 Punti</span> ciascuno.`, `Adds <b>${lv}</b> permanent extra bumpers worth <span class="text-[#38bdf8] font-bold">180 Points</span> each.`);
        }
      },
      undeadResurrection: {
        id: 'undeadResurrection',
        title: 'RESURREZIONE SPETTRALE',
        maxLevel: 3,
        currency: 'money',
        costs: [12, 24, 40],
        accent: '#a855f7',
        glow: 'rgba(168, 85, 247, 0.6)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><path d="M4 13 V7 C4 4.2 12 4.2 12 7 V13 L10 11.5 L8 13 L6 11.5 Z" fill="#3b0764" stroke="#c084fc" stroke-width="1.3"/><circle cx="6.5" cy="7.2" r="1" fill="#fde047"/><circle cx="9.5" cy="7.2" r="1" fill="#fde047"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const pct = [0, 15, 35, 60][Math.min(lv, 3)] || 0;
          return tp(`<b>${pct}%</b> di probabilità che una pallina persa risorga dall'alto con <span class="text-[#f87171] font-bold">+2x Molt</span>.`, `<b>${pct}%</b> chance a lost ball resurrects from above with <span class="text-[#f87171] font-bold">+2x Mult</span>.`);
        }
      },
      heavyCaliber: {
        id: 'heavyCaliber',
        title: 'CALIBRO PESANTE',
        maxLevel: 3,
        currency: 'money',
        costs: [10, 22, 36],
        accent: '#10b981',
        glow: 'rgba(16, 185, 129, 0.5)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><circle cx="8" cy="8" r="5.5" fill="#1f2937" stroke="#34d399" stroke-width="1.5"/><path d="M5 8 H11 M8 5 V11" stroke="#a7f3d0" stroke-width="1.6"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          const pts = [0, 80, 170, 280][Math.min(lv, 3)] || 0;
          return tp(`Aggiunge <span class="text-[#38bdf8] font-bold">+${pts} Punti</span> a ogni colpo su funghi e fionde.`, `Adds <span class="text-[#38bdf8] font-bold">+${pts} Points</span> to every hit on bumpers and slingshots.`);
        }
      },
      goldenBailout: {
        id: 'goldenBailout',
        title: 'RISERVA AUREA',
        maxLevel: 2,
        currency: 'money',
        costs: [18, 35],
        accent: '#fbbf24',
        glow: 'rgba(251, 191, 36, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><rect x="2.5" y="4" width="11" height="8" rx="1.5" fill="#422006" stroke="#fbbf24" stroke-width="1.4"/><text x="8" y="10" text-anchor="middle" fill="#fde047" font-size="7" font-family="monospace" font-weight="bold">$$$</text></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`All'inizio di ogni tiro ottieni <span class="text-[#f87171] font-bold">+${lv}x Molt</span> per ogni <span class="text-[#59b38c] font-bold">$15</span> che possiedi.`, `At the start of each shot you gain <span class="text-[#f87171] font-bold">+${lv}x Mult</span> for every <span class="text-[#59b38c] font-bold">$15</span> you own.`);
        }
      },
      laserDisabler: {
        id: 'laserDisabler',
        title: 'SABOTAGGIO LASER',
        maxLevel: 3,
        currency: 'money',
        costs: [40, 40, 40],
        accent: '#ef4444',
        glow: 'rgba(239, 68, 68, 0.55)',
        icon: `<svg viewBox="0 0 16 16" class="w-8 h-8" fill="none"><line x1="2" y1="8" x2="14" y2="8" stroke="#ef4444" stroke-width="2" stroke-dasharray="2 2"/><path d="M5 4 L11 12 M11 4 L5 12" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/></svg>`,
        desc: (lvl, isMax) => {
          const lv = isMax ? lvl : lvl + 1;
          return tp(`Rimuove <b>${lv}</b> ${lv === 1 ? 'barriera laser' : 'barriere laser'} dal tavolo.`, `Removes <b>${lv}</b> ${lv === 1 ? 'laser barrier' : 'laser barriers'} from the table.`);
        }
      }
    };

    const ENCOUNTER_NAMES = {
      1: ['IL SENTINELLA', 'LA GABBIA DI FERRO', 'IL BOIA DELLA SALA'],
      2: ['IL CONTABILE CIECO', 'LA FORNACE RUGGINE', 'IL MAESTRO DELLE CATENE'],
      3: ['L\'ESATTORE D\'OSSA', 'IL PENDOLO NERO', 'IL CROUPIER DANNATO'],
      4: ['LA BESTIA D\'OTTONE', 'IL SILENZIATORE', 'IL RE DELLO SCANTINATO']
    };

    const BOSS_CURSES = [
      {
        id: 'CURSED_TUNNEL',
        name: 'TUNNEL MALEDETTO',
        desc: 'Entrare nel tunnel sotterraneo dimezza i Punti attuali!'
      },
      {
        id: 'RUSTED_BUMPERS',
        name: 'FUNGHI ARRUGGINITI',
        desc: 'I funghi respingenti danno solo metà dei Punti e nessun Molt!'
      },
      {
        id: 'HEAVY_GRAVITY',
        name: 'GRAVITÀ PESANTE',
        desc: 'La pallina cade più velocemente verso il buco centrale!'
      },
      {
        id: 'BOUNCE_TAX',
        name: 'TASSA SUL RIMBALZO',
        desc: 'Ogni colpo delle palette sottrae -15 Punti!'
      },
      {
        id: 'GHOST_PELLETS',
        name: 'SFERE FANTASMA',
        desc: 'Le sfere bianche impiegano il doppio del tempo a riapparire!'
      }
    ];

    /**
     * Gimmick dei boss minori: rendono ogni scontro diverso.
     * (Il Boss Finale usa invece le maledizioni BOSS_CURSES)
     */
    const BOSS_GIMMICKS = [
      {
        id: 'BALL_THIEF',
        name: 'LADRO DI PALLE',
        desc: 'Rubi una pallina: inizi lo scontro con una pallina in meno.',
        ballCost: 1
      },
      {
        id: 'GLUTTON',
        name: 'OBIETTIVO +35%',
        bossName: 'IL CICCIONE',
        desc: 'Boss ciccione: l\'obiettivo richiede il 35% di Punti in più!',
        targetMult: 1.35
      },
      {
        id: 'TALENT_THIEF',
        name: 'LADRO DI TALENTI',
        desc: 'Disattiva una delle tue abilità per tutto lo scontro.',
        disableSkill: true
      },
      {
        id: 'LAZY_BOSS',
        name: 'IL PIGRO',
        desc: 'Poco motivato: l\'obiettivo richiede il 25% di Punti in meno.',
        targetMult: 0.75
      },
      {
        id: 'ET_INVERTED',
        name: 'GRAVITÀ ROVESCIATA',
        bossName: 'E.T.',
        desc: 'Il tavolo si capovolge: la pallina cade verso l\'alto e si gioca a testa in giù per tutto lo scontro!'
      },
      {
        id: 'GAMBLER',
        name: 'LUDOPATICO',
        desc: 'Ruba oggetti dal tavolo per tutto lo scontro (mai le palette).'
      },
      {
        id: 'SPACE_INVADERS',
        name: 'SPACE INVADERS',
        miniGame: true,
        desc: 'Una navicella aliena veloce pattuglia il tavolo e spara spesso: ogni colpo ti toglie 250 Punti e respinge la pallina!'
      },
      {
        id: 'PACMAN',
        name: 'PAC-MAN',
        miniGame: true,
        desc: 'Pac-Man gira per tutto il tavolo e mangia le sfere bianche: restano fuori gioco più a lungo!'
      },
      {
        id: 'TETRIS',
        name: 'TETRIS',
        miniGame: true,
        desc: 'Piovono blocchi colorati: ogni blocco spinge la pallina ma trapassa gli oggetti del tavolo!'
      },
      {
        id: 'BUBBLE_BOBBLE',
        name: 'BUBBLE BOBBLE',
        miniGame: true,
        desc: 'Un braccio meccanico scende dall\'alto: se ti afferra, spara la pallina in un punto a caso!'
      }
    ];

    const GAMBLER_KINDS = ['bumper', 'ramp', 'tunnel', 'slingshot'];
    const GAMBLER_LABELS = {
      bumper: '2 funghi',
      ramp: 'le rampe',
      tunnel: 'il tunnel',
      slingshot: 'le fionde'
    };

    // 6 combinazioni di furti (mai le palette): offset casuale ad ogni scontro
    const GAMBLER_PAIRS = [
      ['bumper', 'tunnel'],
      ['ramp', 'slingshot'],
      ['bumper', 'ramp'],
      ['tunnel', 'slingshot'],
      ['bumper', 'slingshot'],
      ['ramp', 'tunnel']
    ];

    // Oggetti realmente rubabili in questo scontro: solo ciò che è PRESENTE sul
    // tavolo. Le palette (flipper) e la molla (plunger) non sono MAI nella lista.
    function getExistingGamblerKinds() {
      const kinds = ['bumper', 'tunnel']; // sempre presenti sul tavolo
      if ((gameState.skills.rampUnlock || 0) >= 1) kinds.push('ramp');
      if ((gameState.skills.slingshotUnlock || 0) > 0) kinds.push('slingshot');
      return kinds;
    }

    // Sceglie fino a 2 oggetti da rubare, ma SOLO tra quelli che esistono davvero
    // sul tavolo (es. niente rampe se il giocatore non le ha sbloccate).
    function pickGamblerRemovals(ante, offset = 0) {
      const a = Math.max(1, ante | 0);
      const existing = getExistingGamblerKinds();

      // 1) coppia "canonica" per questo scontro, tenendo solo gli elementi presenti
      const idx = ((a - 1 + (offset | 0)) % GAMBLER_PAIRS.length + GAMBLER_PAIRS.length) % GAMBLER_PAIRS.length;
      const picked = GAMBLER_PAIRS[idx].filter((k) => existing.includes(k));

      // 2) se non arriviamo a 2 elementi, completiamo con altri oggetti presenti
      if (picked.length < 2) {
        const pool = existing.filter((k) => !picked.includes(k));
        while (picked.length < 2 && pool.length) {
          const j = Math.floor(Math.random() * pool.length);
          picked.push(pool.splice(j, 1)[0]);
        }
      }

      return Array.from(new Set(picked)).slice(0, 2);
    }

    // Override obiettivo impostato dalla modalità admin (solo runtime)
    let adminTargetOverride = null;
    // Override malus Boss III impostato dalla modalità admin (solo runtime):
    // null = automatico, 'none' = nessun malus, altrimenti l'id del modificatore.
    let adminGimmickOverride = null;

    // Unione di maledizioni e gimmick: pool dei modificatori del Boss III
    const BOSS_SPECIAL_POOL = [...BOSS_CURSES, ...BOSS_GIMMICKS];

    // Scelte già effettuate per ogni scontro (chiave "ante:3"): rende stabile la gimmick
    // tra HUD, disegno del tavolo e logica di gioco per tutto lo scontro. Serve anche
    // a garantire che ogni malus esca UNA SOLA VOLTA per partita.
    const gimmickPickCache = new Map();

    function pickGimmickId(ante) {
      // Niente ripetizioni nella stessa run: si escludono tutti i malus già usciti
      // negli scontri precedenti. In una nuova partita la cache viene svuotata
      // (startNewRun) e tutti i malus tornano ad avere la stessa probabilità.
      const used = new Set(Array.from(gimmickPickCache.values()));
      let pool = BOSS_SPECIAL_POOL.filter((g) => !used.has(g.id));
      // Più malus che Boss III disponibili: se il pool si svuotasse (difesa),
      // si riparte da tutti con probabilità di nuovo uguali.
      if (pool.length === 0) pool = BOSS_SPECIAL_POOL.slice();
      return pool[Math.floor(Math.random() * pool.length)].id;
    }

    function getEncounterGimmicks(a, m) {
      // Solo il Boss III (il più importante) è "speciale" e applica malus
      if (m < 3) return [];

      // Test da modalità admin: forza (o disattiva) il malus del Boss III
      if (adminGimmickOverride !== null) {
        if (adminGimmickOverride === 'none') return [];
        const g = BOSS_SPECIAL_POOL.find((x) => x.id === adminGimmickOverride);
        return g ? [g] : [];
      }

      const key = `${a}:3`;
      if (!gimmickPickCache.has(key)) {
        gimmickPickCache.set(key, pickGimmickId(a));
      }
      const ids = [gimmickPickCache.get(key)];

      // DIFFICILE: dalla QUINTA Ante in poi ogni Boss ha DUE malus insieme.
      const cfg = getActiveDifficultyConfig();
      const isDoubleMalusAnte = cfg.onlyFinalBosses && a >= 5;
      if (isDoubleMalusAnte) {
        const key2 = `${a}:3#2`;
        if (!gimmickPickCache.has(key2)) {
          // pickGimmickId esclude già tutti i malus usati nella run (incluso il primo)
          gimmickPickCache.set(key2, pickGimmickId(a));
        }
        const secondId = gimmickPickCache.get(key2);
        if (secondId && secondId !== ids[0]) ids.push(secondId);
      }

      return ids
        .map((id) => BOSS_SPECIAL_POOL.find((g) => g.id === id))
        .filter(Boolean);
    }

    function getEncounterGimmick(a, m) {
      const list = getEncounterGimmicks(a, m);
      return list[0] || null;
    }

    function describeGimmick(g) {
      if (!g) return '';
      if (g.id === 'BALL_THIEF') {
        return gameState.gimmickBallStolen
          ? tr(g.desc)
          : tr('Non hai palline da rubare: nessun effetto.');
      }
      if (g.id === 'GAMBLER') {
        const removed = gameState.gamblerRemoved || [];
        const list = removed.map((k) => tr(GAMBLER_LABELS[k] || k)).join(tr(' e '));
        return list ? tr('Ha rubato dal tavolo: {0}.', list) : tr(g.desc);
      }
      if (g.id === 'TALENT_THIEF') {
        const def = gameState.disabledSkillId ? SKILL_DEFINITIONS[gameState.disabledSkillId] : null;
        return def
          ? tr('Abilità disattivata per questo scontro: {0}.', tr(def.title))
          : tr('Non hai abilità attive da rubare: il boss non riesce a indebolirti.');
      }
      return tr(g.desc);
    }

    function getActiveBossModifier() {
      const enc = getCurrentEncounter();
      const list = (enc.gimmicks && enc.gimmicks.length)
        ? enc.gimmicks
        : (enc.gimmick ? [enc.gimmick] : []);
      if (list.length > 0) {
        if (list.length === 1) {
          return { name: tr(list[0].name), desc: describeGimmick(list[0]) };
        }
        return {
          name: list.map((g) => tr(g.name)).join(' + '),
          desc: list.map((g) => `${tr(g.name)}: ${describeGimmick(g)}`).join('  ·  ')
        };
      }
      if (enc.isFinalBoss && gameState.activeCurse) {
        return { name: tr(gameState.activeCurse.name), desc: tr(gameState.activeCurse.desc) };
      }
      return null;
    }

    // Controlla se una maledizione/gimmick è attiva (fino a due in Difficile).
    function hasActiveCurse(id) {
      return Boolean(
        (gameState.activeCurse && gameState.activeCurse.id === id) ||
        (gameState.activeCurse2 && gameState.activeCurse2.id === id)
      );
    }

    /**
     * =========================================================================
     * SPRITE PIXEL ART DEL BOSS FINALE (BIANCO E NERO, CATTIVO E VIVO)
     * Al livello III il numero romano lascia il posto al volto del boss: ogni
     * boss ha il suo, urla e si agita quando incassa un buon tiro.
     * =========================================================================
     */
    const BOSS_SPRITE_CELLS = 16;
    const BOSS_SPRITE_SIZE = 16; // 1 pixel di canvas = 1 cella: in CSS viene ingrandito 3x/4x senza sfuocare
    const BOSS_SPRITE_INK = '#070707';
    const BOSS_SPRITE_BONE = '#f4f0e6';
    const BOSS_SPRITE_GRAY = '#9a968c';
    const BOSS_SPRITE_DARK = '#3a3a3a';

    const BOSS_SPRITE_HEAD_ROWS = {
      skull: [[6, 2, 4], [5, 3, 6], [4, 4, 8], [3, 5, 10], [3, 6, 10], [4, 7, 8], [4, 8, 8], [5, 9, 6], [5, 10, 6], [6, 11, 4]],
      alien: [[6, 1, 4], [4, 2, 8], [3, 3, 10], [2, 4, 12], [2, 5, 12], [3, 6, 10], [4, 7, 8], [6, 8, 4], [5, 9, 6], [4, 10, 8], [3, 11, 10]],
      cat: [[5, 3, 6], [3, 4, 10], [3, 5, 10], [4, 6, 8], [4, 7, 8], [5, 8, 6], [5, 9, 6], [6, 10, 4]],
      cyclops: [[6, 2, 4], [4, 3, 8], [3, 4, 10], [2, 5, 12], [2, 6, 12], [2, 7, 12], [3, 8, 10], [4, 9, 8], [5, 10, 6]],
      beast: [[4, 2, 8], [2, 3, 12], [2, 4, 12], [2, 5, 12], [2, 6, 12], [2, 7, 12], [2, 8, 12], [3, 9, 10], [4, 10, 8]],
      glutton: [[6, 1, 4], [4, 2, 8], [2, 3, 12], [2, 4, 12], [2, 5, 12], [2, 6, 12], [2, 7, 12], [3, 8, 10], [3, 9, 10], [4, 10, 8]]
    };

    // Un volto diverso per ciascuno dei 12 boss: [pool dell'Ante][livello I-II-III]
    const BOSS_SPRITE_TABLE = [
      ['alien', 'hornedCage', 'executioner'],
      ['accountant', 'furnace', 'chainMaster'],
      ['boneCollector', 'pendulum', 'croupier'],
      ['brassBeast', 'silencer', 'basementKing']
    ];

    const BOSS_SPRITE_LOOKS = {
      alien: { shape: 'alien', browY: 2, mouth: 'small' },
      glutton: { shape: 'glutton', browY: 2, mouth: 'burger' },
      hornedCage: { shape: 'skull', browY: 4, mouth: 'fangs', horns: true },
      executioner: { shape: 'skull', browY: 4, mouth: 'teeth', hood: true },
      accountant: { shape: 'cyclops', browY: 4, mouth: 'small', monoBrow: true },
      furnace: { shape: 'beast', browY: 3, mouth: 'teeth', horns: true },
      chainMaster: { shape: 'cat', browY: 3, mouth: 'fangs', chain: true },
      boneCollector: { shape: 'skull', browY: 4, mouth: 'teeth', patch: true },
      pendulum: { shape: 'cat', browY: 3, mouth: 'fangs', spikes: true },
      croupier: { shape: 'skull', browY: 4, mouth: 'teeth', hat: true },
      brassBeast: { shape: 'beast', browY: 3, mouth: 'teeth', horns: true, rivets: true },
      silencer: { shape: 'cyclops', browY: 4, mouth: 'mask', monoBrow: true },
      basementKing: { shape: 'skull', browY: 4, mouth: 'fangs', horns: true, crown: true }
    };

    // Zone di occhi e bocca per forma (per l'animazione risata/parlata)
    const BOSS_FACE_BOXES = {
      skull:   { eyes: [[4, 5, 3, 3], [9, 5, 3, 3]], mouth: [5, 10, 6, 2] },
      alien:   { eyes: [[3, 3, 3, 3], [10, 3, 3, 3]], mouth: [6, 6, 4, 3] },
      glutton: { eyes: [[4, 4, 2, 2], [10, 4, 2, 2]], mouth: [5, 8, 6, 3] },
      cat:     { eyes: [[4, 4, 3, 2], [9, 4, 3, 2]], mouth: [6, 6, 4, 3] },
      cyclops: { eyes: [[5, 5, 6, 4]], mouth: [4, 9, 8, 2] },
      beast:   { eyes: [[4, 4, 2, 2], [10, 4, 2, 2]], mouth: [3, 6, 10, 5] }
    };

    const bossSpriteState = {
      time: 0,
      angerTimer: 0,
      lastAngerAt: 0
    };

    // Stato "il boss parla" nel piccolo box dell'HUD (es. quando dice "PATETICO")
    let bossBadgeTalkActive = false;
    let bossBadgeTalkTimer = null;

    function getBossSpriteLook(enc) {
      // Certe gimmick trasformano il boss: E.T. e il Ciccione hanno il loro volto
      const gimmickList = (enc.gimmicks && enc.gimmicks.length)
        ? enc.gimmicks
        : (enc.gimmick ? [enc.gimmick] : []);
      if (gimmickList.some((g) => g && g.id === 'ET_INVERTED')) return BOSS_SPRITE_LOOKS.alien;
      if (gimmickList.some((g) => g && g.id === 'GLUTTON')) return BOSS_SPRITE_LOOKS.glutton;

      const t = BOSS_SPRITE_TABLE.length;
      const poolIdx = ((Math.max(1, enc.ante) - 1) % t + t) % t;
      const row = BOSS_SPRITE_TABLE[poolIdx];
      const lvl = Math.min(3, Math.max(1, enc.manche || 1)) - 1;
      return BOSS_SPRITE_LOOKS[row[lvl]] || BOSS_SPRITE_LOOKS.alien;
    }

    /**
     * Disegna un volto pixel art 16x16 in bianco e nero.
     * angry = true apre la bocca, abbassa le sopracciglia e fa tremare il volto.
     */
    function renderBossSprite(c, look, angry, t, anim) {
      const S = BOSS_SPRITE_SIZE / BOSS_SPRITE_CELLS;
      const G = BOSS_SPRITE_CELLS;
      const ink = BOSS_SPRITE_INK;
      const bone = BOSS_SPRITE_BONE;
      const gray = BOSS_SPRITE_GRAY;
      const dark = BOSS_SPRITE_DARK;

      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = '#161616';
      c.fillRect(0, 0, BOSS_SPRITE_SIZE, BOSS_SPRITE_SIZE);

      const blinkCycle = (Math.sin(t * 1.7) + 1) / 2;
      const blinking = !angry && blinkCycle > 0.965;
      const bob = angry ? 0 : (Math.sin(t * 2.3) > 0.8 ? 1 : 0);
      const jx = angry ? Math.round(Math.sin(t * 46)) : 0;
      const jy = angry ? Math.round(Math.cos(t * 39)) : 0;
      c.translate(jx * S, jy * S + bob * S);

      const R = (x, y, w, h, color) => {
        c.fillStyle = color;
        c.fillRect(x * S, y * S, w * S, h * S);
      };
      const Rm = (x, y, w, h, color) => {
        R(x, y, w, h, color);
        R(G - x - w, y, w, h, color);
      };

      // ---- Livelli dietro alla testa ----
      if (look.hood) {
        R(2, 2, 12, 1, dark);
        R(2, 3, 1, 9, dark);
        R(13, 3, 1, 9, dark);
        R(2, 12, 12, 1, dark);
      }
      if (look.horns) {
        Rm(3, 2, 1, 1, bone);
        Rm(2, 1, 1, 2, bone);
        Rm(1, 0, 1, 2, bone);
      }
      if (look.crown) {
        R(4, 0, 1, 2, bone);
        R(7, 0, 1, 2, bone);
        R(10, 0, 1, 2, bone);
        R(4, 1, 7, 1, bone);
      }
      if (look.hat) {
        R(5, 0, 6, 1, ink);
        R(3, 1, 10, 1, ink);
        R(6, 1, 1, 1, bone);
      }

      // ---- Testa ----
      const rows = BOSS_SPRITE_HEAD_ROWS[look.shape] || BOSS_SPRITE_HEAD_ROWS.skull;
      rows.forEach(([x, y, w]) => R(x, y, w, 1, bone));

      // ---- Occhi e bocca per tipo di volto ----
      if (look.shape === 'skull') {
        R(4, 5, 3, 3, ink);
        R(9, 5, 3, 3, ink);
        if (!blinking) {
          R(5, 6, 1, 1, bone);
          R(10, 6, 1, 1, bone);
        }
        R(7, 8, 2, 1, ink);
        // bocca con denti
        R(5, 10, 6, 1, ink);
        R(6, 10, 1, 1, bone);
        R(8, 10, 1, 1, bone);
        R(10, 10, 1, 1, bone);
        if (angry) {
          R(6, 11, 4, 1, ink);
          R(7, 11, 1, 1, bone);
          R(9, 11, 1, 1, bone);
        }
      } else if (look.shape === 'alien') {
        // E.T.: occhioni enormi, testa allungata e ditino luminoso
        R(3, 3, 3, 3, ink);
        R(10, 3, 3, 3, ink);
        if (!blinking) {
          R(4, 4, 1, 2, bone);
          R(11, 4, 1, 2, bone);
        }
        R(7, 6, 2, 1, ink);
        R(7, 7, 2, 1, ink);
        if (angry) {
          R(6, 7, 4, 2, ink);
          R(6, 7, 1, 1, bone);
          R(9, 7, 1, 1, bone);
        }
        if (!angry) {
          R(14, 9, 1, 1, bone);
          R(15, 10, 1, 1, bone);
          R(13, 10, 1, 1, gray);
        }
      } else if (look.shape === 'glutton') {
        // Il Ciccione: mangia un hamburger mentre ti guarda giocare
        const gaze = Math.sin(t * 0.9) > 0 ? 1 : 0;
        R(4, 4, 2, 2, ink);
        R(10, 4, 2, 2, ink);
        if (!blinking) {
          R(4 + gaze, 4, 1, 1, bone);
          R(10 + gaze, 4, 1, 1, bone);
        }
        R(7, 6, 2, 1, ink);
        R(5, 8, 6, 1, ink);
        R(3, 9, 1, 1, gray);
        R(12, 9, 1, 1, gray);
        if (angry) {
          // bocca spalancata con i denti
          R(5, 8, 6, 3, ink);
          R(6, 8, 1, 1, bone);
          R(8, 8, 1, 1, bone);
          R(10, 8, 1, 1, bone);
          R(6, 10, 1, 1, bone);
          R(8, 10, 1, 1, bone);
        }

        // Hamburger con contorno grigio: si alza verso la bocca mentre mastica
        const chomp = Math.sin(t * 3.2);
        const by = angry ? 13 : 12 + Math.round(chomp);
        R(4, by - 2, 8, 1, dark);
        R(3, by - 1, 1, 3, dark);
        R(12, by - 1, 1, 3, dark);
        R(4, by + 2, 8, 1, dark);
        R(4, by - 1, 8, 1, bone);
        R(4, by, 8, 1, ink);
        R(4, by + 1, 8, 1, bone);
        if (!angry) {
          R(6, by - 1, 1, 1, ink);
          R(9, by - 1, 1, 1, ink);
          R(5, by, 1, 1, gray);
          R(10, by, 1, 1, gray);
        } else {
          // morso sul lato destro
          R(11, by - 1, 2, 3, '#161616');
        }
      } else if (look.shape === 'cat') {
        Rm(3, 1, 2, 1, bone);
        Rm(4, 2, 2, 1, bone);
        R(4, 4, 3, 2, ink);
        R(9, 4, 3, 2, ink);
        if (!blinking) {
          R(5, 4, 1, 2, bone);
          R(10, 4, 1, 2, bone);
        }
        R(7, 6, 2, 1, ink);
        R(6, 7, 4, 1, ink);
        R(6, 7, 1, 1, bone);
        R(9, 7, 1, 1, bone);
        if (angry) {
          R(6, 7, 4, 2, ink);
          R(6, 8, 1, 1, bone);
          R(9, 8, 1, 1, bone);
        }
        R(1, 6, 2, 1, gray);
        R(13, 6, 2, 1, gray);
      } else if (look.shape === 'cyclops') {
        R(5, 5, 6, 4, ink);
        R(6, 6, 4, 2, bone);
        if (!blinking) {
          R(7, 6, 2, 2, ink);
        }
        if (look.mouth === 'mask') {
          R(4, 9, 8, 2, ink);
          R(5, 10, 1, 1, bone);
          R(7, 10, 1, 1, bone);
          R(9, 10, 1, 1, bone);
        } else {
          R(6, 10, 4, 1, ink);
        }
        if (angry && look.mouth !== 'mask') {
          R(6, 10, 4, 2, ink);
          R(6, 10, 1, 1, bone);
          R(9, 10, 1, 1, bone);
        }
      } else if (look.shape === 'beast') {
        R(4, 4, 2, 2, ink);
        R(10, 4, 2, 2, ink);
        if (!blinking) {
          R(4, 4, 1, 1, bone);
          R(10, 4, 1, 1, bone);
        }
        const mouthH = angry ? 5 : 4;
        R(3, 6, 10, mouthH, ink);
        R(4, 6, 1, 1, bone);
        R(6, 6, 1, 1, bone);
        R(8, 6, 1, 1, bone);
        R(10, 6, 1, 1, bone);
        R(5, 6 + mouthH - 1, 1, 1, bone);
        R(7, 6 + mouthH - 1, 1, 1, bone);
        R(9, 6 + mouthH - 1, 1, 1, bone);
        if (look.rivets) {
          R(3, 9, 1, 1, gray);
          R(12, 9, 1, 1, gray);
        }
      }

      // ---- Dettagli extra del boss ----
      if (look.patch) {
        R(9, 4, 3, 4, ink);
        R(4, 5, 5, 1, ink);
      }
      if (look.spikes) {
        R(1, 5, 1, 1, ink);
        R(14, 5, 1, 1, ink);
        R(2, 3, 1, 1, ink);
        R(13, 3, 1, 1, ink);
      }
      if (look.chain) {
        R(4, 12, 2, 1, gray);
        R(7, 12, 2, 1, gray);
        R(10, 12, 2, 1, gray);
        R(5, 13, 2, 1, gray);
        R(9, 13, 2, 1, gray);
      }

      // ---- Sopracciglia cattive ----
      if (angry) {
        Rm(4, look.browY, 3, 1, ink);
        Rm(5, look.browY + 1, 2, 1, ink);
      } else if (look.monoBrow) {
        Rm(4, look.browY, 3, 1, ink);
      }

      // ---- Segni dell'urlo ----
      if (angry) {
        R(1, 6, 1, 1, bone);
        R(14, 6, 1, 1, bone);
        R(0, 8, 1, 1, bone);
        R(15, 8, 1, 1, bone);
        R(2, 4, 1, 1, bone);
        R(13, 4, 1, 1, bone);
      }

      // ---- Override animato (risata / parlata) ----
      // Ridisegna occhi e bocca per far chiudere gli occhi e muovere la bocca.
      if (anim) {
        const boxes = BOSS_FACE_BOXES[look.shape] || BOSS_FACE_BOXES.skull;

        // Occhi
        boxes.eyes.forEach(([ex, ey, ew, eh]) => R(ex, ey, ew, eh, bone));
        boxes.eyes.forEach(([ex, ey, ew, eh]) => {
          const midY = ey + Math.floor((eh - 1) / 2);
          if (anim.eyesClosed) {
            // Occhi chiusi / socchiusi: lineetta con gli angoli rialzati (risata)
            R(ex, midY, ew, 1, ink);
            if (ew >= 3) {
              R(ex, midY - 1, 1, 1, ink);
              R(ex + ew - 1, midY - 1, 1, 1, ink);
            }
          } else {
            // Occhi aperti con pupilla
            R(ex, ey, ew, eh, ink);
            const pw = Math.max(1, ew - 2);
            const ph = Math.max(1, eh - 2);
            R(ex + 1, ey + 1, pw, ph, bone);
            R(ex + 1 + Math.floor((pw - 1) / 2), ey + 1 + Math.floor((ph - 1) / 2), 1, 1, ink);
          }
        });

        // Bocca (0 = chiusa, 1..3 = sempre più aperta)
        const [mx, my, mw, mh] = boxes.mouth;
        R(mx, my, mw, mh, bone);
        const mo = Math.max(0, Math.min(3, anim.mouth || 0));
        if (mo === 0) {
          R(mx + 1, my + Math.floor(mh / 2), Math.max(1, mw - 2), 1, ink);
        } else {
          const h = Math.min(mh, mo === 1 ? 2 : mo === 2 ? 3 : 4);
          const y0 = my + Math.floor((mh - h) / 2);
          const w = Math.max(2, mw - 2);
          R(mx + 1, y0, w, h, ink);
          for (let dx = mx + 2; dx < mx + 1 + w; dx += 2) {
            R(dx, y0, 1, 1, bone);
            if (h >= 3) R(dx, y0 + h - 1, 1, 1, bone);
          }
        }
      }
    }

    /**
     * Il boss si arrabbia: urla, apre la bocca e il quadrato vibra.
     */
    function triggerBossAnger(isRage = false) {
      const enc = getCurrentEncounter();
      if (!enc || !enc.isFinalBoss) return;
      const now = performance.now();
      if (!isRage && now - bossSpriteState.lastAngerAt < 650) return;
      bossSpriteState.lastAngerAt = now;
      bossSpriteState.angerTimer = isRage ? 1.6 : 0.9;
      audio.playBossScream();

      const badge = document.getElementById('boss-badge');
      if (badge) {
        badge.classList.remove('boss-badge-quake');
        void badge.offsetWidth;
        badge.classList.add('boss-badge-quake');
      }
    }

    function drawBossSprite(dt) {
      const el = document.getElementById('boss-sprite-canvas');
      if (!el || el.classList.contains('hidden')) return;
      const enc = getCurrentEncounter();
      if (!enc.isFinalBoss && !bossBadgeTalkActive) return;

      if (!drawBossSprite._ctx) drawBossSprite._ctx = el.getContext('2d');
      const c = drawBossSprite._ctx;
      if (!c) return;

      bossSpriteState.time += dt;
      if (bossSpriteState.angerTimer > 0) {
        bossSpriteState.angerTimer = Math.max(0, bossSpriteState.angerTimer - dt);
      }

      const angry = bossSpriteState.angerTimer > 0;
      let anim = null;
      if (bossBadgeTalkActive) {
        // Fa muovere la bocca: si vede che il boss sta parlando
        const talking = (Math.floor(bossSpriteState.time * 7) % 2 === 0);
        anim = { eyesClosed: false, mouth: talking ? 2 : 0 };
      }
      renderBossSprite(c, getBossSpriteLook(enc), angry, bossSpriteState.time, anim);
    }

    function getCurrentEncounter(anteOverride = gameState.ante, mancheOverride = gameState.manche) {
      const diffCfg = getActiveDifficultyConfig();
      const a = anteOverride;
      const m = diffCfg.onlyFinalBosses ? 3 : mancheOverride;
      const pool = ENCOUNTER_NAMES[((a - 1) % 4) + 1];
      let name = pool[m - 1] || `GUARDIANO ${a}-${m}`;

      let rawTarget;
      if (diffCfg.onlyFinalBosses) {
        // Scala bilanciata per Difficile (solo Boss Finali su 5 Ante, partendo con 2 palline)
        const hardBossTable = [
          2400,    // Ante 1 - Boss Finale
          6500,    // Ante 2 - Boss Finale
          16500,   // Ante 3 - Boss Finale
          42000,   // Ante 4 - Boss Finale
          110000,  // Ante 5 - Boss Finale (doppio malus)
          290000   // Ante 6 - Boss Finale (doppio malus)
        ];
        if (a - 1 < hardBossTable.length) {
          rawTarget = hardBossTable[a - 1];
        } else {
          const extraAntes = (a - 1) - (hardBossTable.length - 1);
          rawTarget = 290000 * Math.pow(1.55, extraAntes);
        }
      } else {
        const stepIndex = (a - 1) * 3 + (m - 1);
        const baseTable = [
          // Ante 1
          1000, 1800, 3000,
          // Ante 2
          5200, 8800, 15000,
          // Ante 3
          25000, 40000, 60000,
          // Ante 4
          90000, 140000, 210000,
          // Ante 5
          300000, 450000, 660000,
          // Ante 6
          1000000, 1350000, 1900000,
          // Ante 7
          2100000, 2900000, 4100000,
          // Ante 8
          6000000, 8500000, 12000000
        ];

        if (stepIndex < baseTable.length) {
          rawTarget = baseTable[stepIndex];
        } else {
          const extraSteps = stepIndex - (baseTable.length - 1);
          rawTarget = 13000000 * Math.pow(1.45, extraSteps);
        }
        rawTarget *= diffCfg.scoreMult;
      }

      const gimmicks = getEncounterGimmicks(a, m);
      const gimmick = gimmicks[0] || null;
      gimmicks.forEach((g) => {
        if (g && g.targetMult) rawTarget *= g.targetMult;
      });

      // Se un malus è un personaggio (E.T., Il Ciccione) il boss ne prende il nome,
      // così nome e malus mostrati nella scheda coincidono sempre.
      const namedGimmick = gimmicks.find((g) => g && g.bossName);
      if (namedGimmick) {
        name = namedGimmick.bossName;
      }
      // Difesa: un boss base NON può chiamarsi "E.T." se la gimmick del tavolo
      // capovolto non è attiva. Un nome così è un dato corrotto -> "LADRO DI ANIME".
      if (name === 'E.T.' && !gimmicks.some((g) => g && g.id === 'ET_INVERTED')) {
        name = 'LADRO DI ANIME';
      }

      const roundStep = rawTarget >= 20000 ? 1000 : 100;
      let target = Math.max(200, Math.round(rawTarget / roundStep) * roundStep);

      if (adminTargetOverride && adminTargetOverride.ante === a && adminTargetOverride.manche === m) {
        target = Math.max(1, Math.round(adminTargetOverride.target));
      }

      const tierName = m === 1 ? 'MINIBOSS I' : m === 2 ? 'MEDIUM BOSS II' : 'BOSS FINALE III';
      const isFinalBoss = m === 3;
      const hasDoubleMalus = gimmicks.length > 1;
      let rewardPts = diffCfg.onlyFinalBosses ? 5 : (m === 1 ? 2 : m === 2 ? 3 : 4);
      let rewardCrowns = isFinalBoss ? 1 : 0;
      if (hasDoubleMalus) {
        // Boss con DOPPIO MALUS: ricompensa maggiorata
        rewardPts = 7;
        rewardCrowns = 2;
      }

      return {
        ante: a,
        manche: m,
        roman: toRoman(m),
        anteRoman: toRoman(a),
        name,
        tierName,
        target,
        rewardPts,
        rewardCrowns,
        hasDoubleMalus,
        isFinalBoss,
        gimmick,
        gimmick2: gimmicks[1] || null,
        gimmicks,
        maxAnte: diffCfg.maxAnte,
        onlyFinalBosses: diffCfg.onlyFinalBosses
      };
    }

    /**
     * =========================================================================
     * CONFIGURAZIONE CANVAS & FISICA 2D DEL FLIPPER (ALLUNGATO IN ALTO)
     * =========================================================================
     */
    const canvas = document.getElementById('pinball-canvas');
    const ctx = canvas.getContext('2d');

    // Il tavolo usa le coordinate interne originali (446 x 680); il fattore di
    // compressione consente di allargarlo/restringerlo senza toccare la fisica.
    const TABLE_W = 446;
    const TABLE_H = 680;
    const TABLE_SQUEEZE = 1.0;
    const VIEW_W = Math.round(TABLE_W * TABLE_SQUEEZE);

    function resizeCanvas() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const isMobile = window.innerWidth < 768;
      const availW = Math.max(240, rect.width - (isMobile ? 4 : 16));
      const availH = Math.max(300, rect.height - (isMobile ? 4 : 16));

      const aspect = VIEW_W / TABLE_H;
      let drawW = availW;
      let drawH = drawW / aspect;
      if (drawH > availH) {
        drawH = availH;
        drawW = drawH * aspect;
      }

      canvas.style.width = `${Math.floor(drawW)}px`;
      canvas.style.height = `${Math.floor(drawH)}px`;
      canvas.width = VIEW_W;
      canvas.height = TABLE_H;
    }

    window.addEventListener('resize', resizeCanvas);

    const NORMAL_BALL_RADIUS = 8;
    const GIANT_BALL_RADIUS = 13.5;

    const ball = {
      x: 415,
      y: 572,
      vx: 0,
      vy: 0,
      radius: NORMAL_BALL_RADIUS,
      inLane: true,
      waitingOnPlunger: true,
      inTunnel: false,
      tunnelTimer: 0,
      onRamp: false,
      rampProgress: 0,
      giantActive: false,
      giantStallTimer: 0,
      giantSafetyTimer: 0,
      stallTimer: 0,
      undeadActive: false,
      procTimer: 0,
      procDuration: 0.45,
      procColor: '#c8bda8',
      heatWarned: false
    };

    let extraBalls = [];

    function setGiantBallState(active) {
      ball.giantActive = active;
      ball.radius = active ? GIANT_BALL_RADIUS : NORMAL_BALL_RADIUS;
      ball.giantStallTimer = 0;
      ball.giantSafetyTimer = active ? 24.0 : 0;
    }

    const plunger = {
      x: 415,
      baseY: 586,
      maxPull: 64,
      pull: 0,
      charging: false
    };

    const flippers = [
      {
        side: 'left',
        px: 94,
        py: 594,
        length: 92,
        restAngle: 0.40,
        activeAngle: -0.48,
        angle: 0.40,
        prevAngle: 0.40,
        angularVel: 0,
        pressed: false,
        frenzyFlashTimer: 0
      },
      {
        side: 'right',
        px: 330,
        py: 594,
        length: 92,
        restAngle: Math.PI - 0.40,
        activeAngle: Math.PI + 0.48,
        angle: Math.PI - 0.40,
        prevAngle: Math.PI - 0.40,
        angularVel: 0,
        pressed: false,
        frenzyFlashTimer: 0
      }
    ];

    let bumpers = [];

    function buildBumpers() {
      bumpers = [
        { x: 212, y: 158, radius: 23, hitTimer: 0, label: '150', isExtra: false },
        { x: 156, y: 224, radius: 22, hitTimer: 0, label: '150', isExtra: false },
        { x: 268, y: 224, radius: 22, hitTimer: 0, label: '150', isExtra: false },
        { x: 212, y: 290, radius: 23, hitTimer: 0, label: '200', isExtra: false }
      ];

      if (gameState.skills.extraBumpers >= 1) {
        bumpers.push({ x: 122, y: 155, radius: 19, hitTimer: 0, label: '180', isExtra: true });
      }
      if (gameState.skills.extraBumpers >= 2) {
        bumpers.push({ x: 294, y: 155, radius: 19, hitTimer: 0, label: '180', isExtra: true });
      }

      if (isRemovedByGambler('bumper')) {
        bumpers = bumpers.slice(0, 2);
      }
    }

    function isRemovedByGambler(kind) {
      return (gameState.gamblerRemoved || []).includes(kind);
    }

    buildBumpers();

    // Fionde laterali: assenti all'inizio, sbloccabili con l'abilità da $15
    let slingshots = [];

    function buildSlingshots() {
      slingshots = [];
      if (isRemovedByGambler('slingshot')) return;
      if ((gameState.skills.slingshotUnlock || 0) <= 0) return;
      // Coppia di fionde speculari rispetto al centro del tavolo
      slingshots = [
        { x1: 72, y1: 496, x2: 118, y2: 542, hitTimer: 0 },
        { x1: 352, y1: 496, x2: 306, y2: 542, hitTimer: 0 }
      ];
    }

    // Rampe: assenti all'inizio, sbloccabili con l'abilità da $15
    // Livello 1 = rampa grande a sinistra, Livello 2 = rampa corta a destra
    let ramps = [];

    function buildRamps() {
      ramps = [];
      if (isRemovedByGambler('ramp')) return;
      const rampLvl = gameState.skills.rampUnlock || 0;

      if (rampLvl >= 1) {
        ramps.push({
          id: 'left',
          entryX: 76,
          entryY: 360,
          entryRadius: 22,
          exitVx: 180,
          exitVy: 125,
          path: [
            { x: 76, y: 360 },
            { x: 52, y: 245 },
            { x: 62, y: 108 },
            { x: 128, y: 68 },
            { x: 204, y: 66 },
            { x: 248, y: 94 }
          ]
        });
      }

      if (rampLvl >= 2) {
        ramps.push({
          id: 'right',
          entryX: 366,
          entryY: 296,
          entryRadius: 18,
          exitVx: -170,
          exitVy: 130,
          path: [
            { x: 366, y: 296 },
            { x: 388, y: 240 },
            { x: 382, y: 190 },
            { x: 344, y: 154 },
            { x: 298, y: 136 }
          ]
        });
      }
    }

    buildSlingshots();
    buildRamps();

    // Ingranaggi nei buchi laterali del drain (abilità soldi)
    let spinners = [];

    function buildSpinners() {
      spinners = [];
      if ((gameState.skills.spinnerGears || 0) <= 0) return;
      spinners = [
        { x: 76, y: 582, radius: 13, angle: 0, spinVel: 0, cooldown: 0 },
        { x: 348, y: 582, radius: 13, angle: 0.6, spinVel: 0, cooldown: 0 }
      ];
    }

    buildSpinners();

    function rebuildTableObstacles() {
      buildSlingshots();
      buildRamps();
      buildSpinners();
      buildLaserBarriers();
    }

    const tunnel = {
      inX: 350,
      inY: 344,
      outX: 88,
      outY: 142,
      radius: 18
    };

    // Barriere laser generate progressivamente (da 1 a 4) in posizioni sicure sulla mappa
    let laserBarriers = [];
    let laserClock = 0;

    function buildLaserBarriers() {
      laserBarriers = [];

      // I laser compaiono solo dall'Ante IV in poi e aumentano gradualmente
      if (gameState.ante < 4) return;

      const anteStep = gameState.ante - 4;
      let baseCount = 1;
      if (anteStep >= 1) baseCount = 2;
      if (anteStep >= 2) baseCount = 3;
      if (anteStep >= 3) baseCount = 4;

      const removedBySkill = gameState.skills.laserDisabler || 0;
      const desiredCount = Math.max(0, Math.min(4, baseCount - removedBySkill));
      if (desiredCount <= 0) return;

      const len = 44;
      const maxAttempts = 160;

      for (let i = 0; i < desiredCount; i++) {
        let placed = null;

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
          const isHorizontal = Math.random() < 0.72;
          const cx = 92 + Math.random() * 238;
          const cy = 135 + Math.random() * 340;
          const x1 = isHorizontal ? cx - len * 0.5 : cx;
          const y1 = isHorizontal ? cy : cy - len * 0.5;
          const x2 = isHorizontal ? cx + len * 0.5 : cx;
          const y2 = isHorizontal ? cy : cy + len * 0.5;

          // Evita l'area superiore destra di uscita della pallina dalla corsia di lancio e la corsia stessa
          if (x2 > 342 && y1 < 185) continue;
          if (x2 > 372) continue;

          // Evita le palette e la zona inferiore del drain
          if (y2 > 495) continue;

          // Evita i portali di ingresso/uscita del tunnel e le rampe presenti
          const nearRamp = ramps.some((r) => {
            if (Math.hypot(cx - r.entryX, cy - r.entryY) < 46) return true;
            for (let pi = 0; pi < r.path.length - 1; pi++) {
              const cpR = closestPointOnSegment(cx, cy, r.path[pi].x, r.path[pi].y, r.path[pi + 1].x, r.path[pi + 1].y);
              if (Math.hypot(cx - cpR.x, cy - cpR.y) < 34) return true;
            }
            return false;
          });
          const dTunnelIn = Math.hypot(cx - tunnel.inX, cy - tunnel.inY);
          const dTunnelOut = Math.hypot(cx - tunnel.outX, cy - tunnel.outY);
          if (nearRamp || dTunnelIn < 44 || dTunnelOut < 44) continue;

          // Evita sovrapposizioni con qualsiasi fungo (inclusi i funghi extra)
          const overlapsBumper = bumpers.some((b) => {
            const cp = closestPointOnSegment(b.x, b.y, x1, y1, x2, y2);
            return Math.hypot(b.x - cp.x, b.y - cp.y) < b.radius + 20;
          });
          if (overlapsBumper) continue;

          // Evita che due laser si sovrappongano tra loro
          const overlapsOtherLaser = laserBarriers.some((other) => {
            const midOtherX = (other.x1 + other.x2) * 0.5;
            const midOtherY = (other.y1 + other.y2) * 0.5;
            return Math.hypot(cx - midOtherX, cy - midOtherY) < 62;
          });
          if (overlapsOtherLaser) continue;

          placed = {
            x1: Math.round(x1),
            y1: Math.round(y1),
            x2: Math.round(x2),
            y2: Math.round(y2),
            phaseOffset: Number((i * 1.15 + Math.random() * 0.9).toFixed(2)),
            period: Number((3.5 + Math.random() * 0.8).toFixed(2)),
            activeRatio: 0.42
          };
          break;
        }

        if (placed) {
          laserBarriers.push(placed);
        }
      }
    }

    function getLaserState(laser) {
      const t = ((laserClock + laser.phaseOffset) % laser.period) / laser.period;
      const isFiring = t < laser.activeRatio;
      const isWarning = !isFiring && t > (1 - 0.18);
      return { isFiring, isWarning };
    }

    const walls = [
      { x1: 26, y1: 664, x2: 26, y2: 38 },
      { x1: 26, y1: 38, x2: 432, y2: 38 },
      { x1: 432, y1: 38, x2: 432, y2: 664 },
      { x1: 26, y1: 664, x2: 432, y2: 664 },
      { x1: 26, y1: 96, x2: 72, y2: 46 },
      { x1: 374, y1: 44, x2: 432, y2: 96 },
      { x1: 398, y1: 664, x2: 398, y2: 112 },
      // Imbuto continuo verso il drain: corridoi laterali allungati e a basso rimbalzo,
      // così la pallina scende nel drain invece di rimbalzare fuori verso il tavolo
      { x1: 26, y1: 552, x2: 56, y2: 592, restitution: 0.26 },
      { x1: 56, y1: 592, x2: 88, y2: 632, restitution: 0.2 },
      { x1: 88, y1: 632, x2: 114, y2: 661, restitution: 0.16 },
      { x1: 398, y1: 552, x2: 368, y2: 592, restitution: 0.26 },
      { x1: 368, y1: 592, x2: 336, y2: 632, restitution: 0.2 },
      { x1: 336, y1: 632, x2: 310, y2: 661, restitution: 0.16 },
      // Barriere inferiori che sorreggono le fionde (canale largo: la pallina passa)
      { x1: 64, y1: 512, x2: 64, y2: 552 },
      { x1: 64, y1: 552, x2: 88, y2: 584 },
      { x1: 360, y1: 512, x2: 360, y2: 552 },
      { x1: 360, y1: 552, x2: 336, y2: 584 }
    ];

    let pellets = [];
    let goldSpheres = [];
    let greenSpheres = [];
    let particles = [];
    let floatingTexts = [];
    let shockwaves = [];
    let ballTrail = [];
    let hitstopTimer = 0;

    function initCollectibles() {
      pellets = [];
      goldSpheres = [];
      greenSpheres = [];

      const pelletCoords = [
        { x: 132, y: 84 }, { x: 182, y: 80 }, { x: 242, y: 80 }, { x: 294, y: 92 },
        { x: 212, y: 116 },
        { x: 116, y: 192 }, { x: 212, y: 224 }, { x: 308, y: 192 },
        { x: 56, y: 288 }, { x: 118, y: 274 }, { x: 306, y: 274 },
        { x: 212, y: 344 },
        { x: 162, y: 386 }, { x: 212, y: 386 }, { x: 262, y: 386 },
        { x: 142, y: 424 }, { x: 212, y: 424 }, { x: 282, y: 424 },
        { x: 176, y: 472 }, { x: 248, y: 472 },
        { x: 40, y: 508 }, { x: 40, y: 536 },
        { x: 382, y: 508 }, { x: 382, y: 536 },
        { x: 82, y: 564 }, { x: 342, y: 564 }
      ];

      pelletCoords.forEach((pos) => {
        pellets.push({
          x: pos.x,
          y: pos.y,
          radius: 4.5,
          cooldown: 0,
          pulse: Math.random() * Math.PI * 2
        });
      });

      const goldCoords = [
        { x: 142, y: 122 },
        { x: 282, y: 122 },
        { x: 326, y: 162 },
        { x: 120, y: 356 },
        { x: 304, y: 386 }
      ];

      goldCoords.forEach((pos) => {
        goldSpheres.push({
          x: pos.x,
          y: pos.y,
          radius: 8,
          cooldown: 0,
          pulse: Math.random() * Math.PI * 2
        });
      });

      // Abilità "Pioggia di Sfere" / "Vena Aurea": collezionabili extra sul tavolo
      const extraPelletSpots = [
        { x: 92, y: 122 }, { x: 332, y: 122 }, { x: 212, y: 168 },
        { x: 80, y: 214 }, { x: 344, y: 214 }, { x: 212, y: 262 },
        { x: 92, y: 322 }, { x: 332, y: 322 }, { x: 176, y: 332 },
        { x: 248, y: 332 }, { x: 130, y: 500 }, { x: 294, y: 500 }
      ];
      const pelletBonus = Math.min(extraPelletSpots.length, (gameState.skills.pelletOverflow || 0) * 4);
      for (let i = 0; i < pelletBonus; i++) {
        const pos = extraPelletSpots[i];
        pellets.push({ x: pos.x, y: pos.y, radius: 4.5, cooldown: 0, pulse: Math.random() * Math.PI * 2 });
      }

      const extraGoldSpots = [
        { x: 212, y: 196 }, { x: 212, y: 300 },
        { x: 96, y: 420 }, { x: 328, y: 420 }
      ];
      const goldBonus = Math.min(extraGoldSpots.length, (gameState.skills.goldRush || 0) * 2);
      for (let i = 0; i < goldBonus; i++) {
        const pos = extraGoldSpots[i];
        goldSpheres.push({ x: pos.x, y: pos.y, radius: 8, cooldown: 0, pulse: Math.random() * Math.PI * 2 });
      }

      const hasGreenSkills =
        gameState.skills.greenOrbsUnlock >= 1 ||
        gameState.skills.greenMultiball >= 1 ||
        gameState.skills.giantGreenBall >= 1;

      if (hasGreenSkills) {
        const greenCoords = [
          { x: 212, y: 116 },
          { x: 108, y: 256 },
          { x: 314, y: 256 }
        ];
        if (gameState.skills.greenOrbsUnlock >= 2 || gameState.skills.greenMultiball >= 2 || gameState.skills.giantGreenBall >= 2) {
          greenCoords.push({ x: 162, y: 350 }, { x: 262, y: 350 });
        }

        greenCoords.forEach((pos) => {
          greenSpheres.push({
            x: pos.x,
            y: pos.y,
            radius: 9,
            cooldown: 0,
            pulse: Math.random() * Math.PI * 2
          });
        });
      }
    }

    function resetBallToPlunger() {
      ball.x = 415;
      ball.y = 572;
      ball.vx = 0;
      ball.vy = 0;
      ball.inLane = true;
      ball.waitingOnPlunger = true;
      ball.inTunnel = false;
      ball.tunnelTimer = 0;
      ball.onRamp = false;
      ball.rampProgress = 0;
      ball.stallTimer = 0;
      ball.undeadActive = false;
      ball.overheatBursting = false;
      ball.heatWarned = false;
      setGiantBallState(false);
      extraBalls = [];
      plunger.pull = 0;
      plunger.charging = false;
      ballTrail = [];
    }

    function spawnGreenMultiballs() {
      const mbLvl = gameState.skills.greenMultiball;
      if (mbLvl <= 0) return;

      const maxExtra = mbLvl === 1 ? 1 : 2;
      const needed = maxExtra - extraBalls.length;
      if (needed <= 0) return;

      for (let i = 0; i < needed; i++) {
        const spreadAngle = -Math.PI / 2 + (i === 0 ? -0.45 : 0.45);
        const spd = 460 + Math.random() * 90;
        extraBalls.push({
          x: ball.x + (i === 0 ? -10 : 10),
          y: ball.y - 6,
          vx: Math.cos(spreadAngle) * spd,
          vy: Math.sin(spreadAngle) * spd,
          radius: 7.5,
          trail: []
        });
      }

      const totalActive = 1 + extraBalls.length;
      showBanner(`MULTIPALLA VERDE! (${totalActive} PALLE)`);
      spawnShockwave(ball.x, ball.y, '#4ade80', 54);
      spawnParticles(ball.x, ball.y, '#4ade80', 22);
    }

    function releasePlunger() {
      if (gameState.phase !== 'PLAYING') return;
      if (!ball.waitingOnPlunger && !plunger.charging) return;

      captureLastShotSnapshot();

      const power = Math.max(0.2, plunger.pull / plunger.maxPull);
      const launch = evaluatePerfectLaunch(power, gameState.skills.perfectLaunch || 0);
      plunger.pull = 0;
      plunger.charging = false;
      ball.waitingOnPlunger = false;
      ball.inLane = true;
      ball.vy = -(720 + power * 680) * (1 + launch.forceBonus);
      ball.vx = 0;

      audio.playLaunch(power);

      if (launch.perfect) {
        addChips(launch.chips, ball.x - 14, ball.y - 12, '#fde047');
        spawnShockwave(ball.x, ball.y + 6, '#fde047', 58);
        spawnShockwave(ball.x, ball.y + 6, '#ffffff', 32);
        spawnParticles(ball.x, ball.y + 8, '#fde047', 20);
        spawnFloatingText(ball.x - 10, ball.y - 34, 'SLANCIO PERFETTO!', '#fde047');
        flashSkillProc('#f3d98a', 0.5);
        audio.playPerfectTiming();
        showBanner('SLANCIO PERFETTO!');
      } else {
        showBanner('PALLINA LANCIATA!');
      }
      spawnParticles(ball.x, ball.y + 8, '#d4ad63', 8);
    }

    function getIncandescenceRatio() {
      // Con CONGELAMENTO il nucleo è bloccato: niente calore né particelle
      if (gameState.skills.freezeBall > 0) return 0;
      const enc = getCurrentEncounter();
      const target = Math.max(1, Number(enc?.target) || 1);
      const liveTotal = Math.max(0, getLiveRoundTotal());

      // Inizio ancora più dolce e precoce (dal 4% dell'obiettivo) con esponente morbido
      const rawGoalProgress = Math.max(0, Math.min(1, liveTotal / target));
      const goalHeat = rawGoalProgress > 0.04
        ? Math.pow((rawGoalProgress - 0.04) / 0.96, 1.35)
        : 0;

      const multHeat = gameState.mult > 1
        ? Math.pow(Math.max(0, Math.min(1, (gameState.mult - 1) / (getOverheatThreshold() - 1))), 1.3)
        : 0;

      return Math.max(0, Math.min(1, Math.max(goalHeat, multHeat)));
    }

    function spawnGradualHeatParticles(ratio) {
      if (ratio <= 0.01) return;
      if (ball.waitingOnPlunger || ball.inTunnel || gameState.ballDraining || ball.overheatBursting || gameState.finishExploded) {
        return;
      }

      // Densità di particelle a crescita continua fin dai primissimi punti
      const spawnChance = Math.min(0.98, 0.08 + Math.pow(ratio, 0.85) * 0.9);
      if (Math.random() > spawnChance) return;

      const burstCount = ratio < 0.15 ? 1 : (ratio < 0.35 ? 1 + (Math.random() < 0.45 ? 1 : 0) : (ratio < 0.65 ? 2 : 3));
      for (let i = 0; i < burstCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spreadR = ball.radius * (0.35 + Math.random() * (0.4 + ratio * 0.7));
        const px = ball.x + Math.cos(angle) * spreadR;
        const py = ball.y + Math.sin(angle) * spreadR;

        let color = '#9ca3af';
        let vx = (Math.random() - 0.5) * (14 + ratio * 54);
        let vy = -14 - Math.random() * (20 + ratio * 96);
        let size = 2;

        if (ratio < 0.14) {
          const warmEmberPalette = ['#78716c', '#991b1b', '#b91c1c', '#9a3412'];
          color = warmEmberPalette[Math.floor(Math.random() * warmEmberPalette.length)];
          size = 1.8;
        } else if (ratio < 0.32) {
          const lowHeatPalette = ['#b91c1c', '#dc2626', '#c2410c', '#ea580c'];
          color = lowHeatPalette[Math.floor(Math.random() * lowHeatPalette.length)];
          size = 2;
        } else if (ratio < 0.55) {
          const midLowPalette = ['#dc2626', '#ea580c', '#f97316', '#fb923c'];
          color = midLowPalette[Math.floor(Math.random() * midLowPalette.length)];
          size = 2 + (Math.random() < 0.35 ? 1 : 0);
        } else if (ratio < 0.78) {
          const midHighPalette = ['#f97316', '#fb923c', '#f59e0b', '#facc15'];
          color = midHighPalette[Math.floor(Math.random() * midHighPalette.length)];
          size = 2 + (Math.random() < 0.65 ? 1 : 0);
        } else {
          const peakHeatPalette = ['#f97316', '#facc15', '#fef08a', '#fef9c3', '#ffffff'];
          color = peakHeatPalette[Math.floor(Math.random() * peakHeatPalette.length)];
          size = 2 + Math.floor(Math.random() * 3);
        }

        const maxLife = 0.2 + ratio * 0.42 + Math.random() * 0.16;
        particles.push({
          x: px,
          y: py,
          vx,
          vy,
          life: maxLife,
          maxLife,
          color,
          size
        });
      }
    }

    function triggerOverheatExplosion() {
      if (gameState.skills.freezeBall > 0) return; // nucleo congelato: niente fusione
      if (ball.overheatBursting || gameState.roundFinishing || gameState.ballDraining || gameState.phase !== 'PLAYING') return;
      ball.overheatBursting = true;

      const exX = ball.x;
      const exY = ball.y;
      ball.vx = 0;
      ball.vy = 0;

      const heatLvl = gameState.skills.overheatCore || 0;
      const blastRadius = heatLvl > 0 ? 120 + heatLvl * 38 : 86;

      audio.playBallExplosion();
      spawnShockwave(exX, exY, '#fde047', blastRadius);
      spawnShockwave(exX, exY, '#ef4444', Math.round(blastRadius * 0.68));
      spawnParticles(exX, exY, '#fde047', 28);
      spawnParticles(exX, exY, '#fb923c', 22);
      spawnParticles(exX, exY, '#ef4444', 18);
      spawnFloatingText(exX, exY - 18, 'FUSA PER CALORE!', '#fde047');

      if (heatLvl > 0) {
        // Detonazione: il 50x diventa punti e il raggio raccoglie le sfere vicine
        let swept = 0;
        pellets.forEach((p) => {
          if (p.cooldown > 0) return;
          if (Math.hypot(p.x - exX, p.y - exY) < blastRadius) {
            p.cooldown = 4.2;
            swept++;
            gameState.spheresCollectedRun++;
            addChips(120 * heatLvl, p.x, p.y - 8, '#fde047');
          }
        });
        goldSpheres.forEach((g) => {
          if (g.cooldown > 0) return;
          if (Math.hypot(g.x - exX, g.y - exY) < blastRadius) {
            g.cooldown = 6;
            swept++;
            addChips(220 * heatLvl, g.x, g.y - 8, '#fbbf24');
          }
        });

        const meltBonus = 50 * Math.round(gameState.mult) * heatLvl;
        addChips(meltBonus, exX, exY - 30, '#fde047', `MELTDOWN +${meltBonus.toLocaleString('it-IT')}`);
        spawnFloatingText(exX, exY - 46, `DETONAZIONE x${swept}`, '#fbbf24');
        spawnShockwave(exX, exY, '#fbbf24', blastRadius + 24);
      }

      setTimeout(() => {
        if (gameState.phase !== 'PLAYING') return;
        ball.overheatBursting = false;
        handleBallDrain('PALLA SCOPPIATA PER INCANDESCENZA!');
      }, 280);
    }

    /**
     * Gestione surriscaldamento: avviso prima della soglia e fusione alla soglia.
     */
    function checkOverheatState() {
      if (gameState.skills.freezeBall > 0) return; // congelato: nessun avviso né fusione
      if (ball.waitingOnPlunger || ball.inTunnel || ball.overheatBursting) return;
      const thr = getOverheatThreshold();
      if (gameState.mult >= thr) {
        triggerOverheatExplosion();
        return;
      }
      if (gameState.mult >= thr - 15 && !ball.heatWarned) {
        ball.heatWarned = true;
        audio.playMechanicalClick(0.9);
        showBanner(tr('SURRISCALDAMENTO: a {0}x Molt la pallina si fonde!', thr));
      }
    }

    function addMult(amount, x, y, color = '#ff9999') {
      const finalMult = Math.round(amount);
      if (finalMult === 0) return;
      const prevMult = gameState.mult;
      gameState.mult = Math.max(1, gameState.mult + finalMult);
      const sign = finalMult >= 0 ? '+' : '';
      spawnFloatingText(x, y - 12, `${sign}${finalMult}x`, color);
      triggerScoreBoxPop('mult-box', 'mult-delta', `${sign}${finalMult}x`);
      updateMultiplierVisuals(true);
      triggerTotalScoreEffect('surge');
      updateHUD();

      // Il Boss Finale si arrabbia anche quando il moltiplicatore fa un balzo
      if (finalMult >= 2) {
        triggerBossAnger();
      }

      if (finalMult > 0) {
        const hitCulmination =
          (prevMult < 8 && gameState.mult >= 8) ||
          (prevMult < 12 && gameState.mult >= 12) ||
          (prevMult < 15 && gameState.mult >= 15);

        if (hitCulmination) {
          audio.playComboCulmination();
          spawnShockwave(x, y, '#fde047', 58);
          spawnParticles(x, y, '#fde047', 16);
        } else {
          audio.playMultStepSound(gameState.mult);
        }
      }

      if (gameState.mult >= getOverheatThreshold() && !ball.waitingOnPlunger && !ball.inTunnel) {
        triggerOverheatExplosion();
      } else {
        checkOverheatState();
      }
    }

    /**
     * Aggiunge un moltiplicatore frazionario (es. +0,25x) mantenendo i decimali.
     */
    function addMultFraction(amount, x, y, color = '#e6b7a1') {
      if (!amount) return;
      const prevMult = gameState.mult;
      gameState.mult = Math.max(1, Math.round((gameState.mult + amount) * 100) / 100);
      const label = `+${amount.toString().replace('.', ',')}x`;
      spawnFloatingText(x, y - 12, label, color);
      triggerScoreBoxPop('mult-box', 'mult-delta', label);
      updateMultiplierVisuals(true);
      updateHUD();
      if (Math.floor(prevMult) !== Math.floor(gameState.mult)) {
        audio.playMultStepSound(Math.floor(gameState.mult));
      }
      checkOverheatState();
    }

    function updateMultiplierVisuals(pulse = false) {
      const m = gameState.mult;
      let tierClass = 'mult-tier-1';
      let tagText = 'BASE';
      let numColor = '#f5e1e1';

      if (m >= 15) {
        tierClass = 'mult-tier-4';
        tagText = 'MAX';
        numColor = '#fde047';
      } else if (m >= 8) {
        tierClass = 'mult-tier-3';
        tagText = 'OVER';
        numColor = '#f5d0fe';
      } else if (m >= 4) {
        tierClass = 'mult-tier-2';
        tagText = 'COMBO';
        numColor = '#fecdd3';
      }

      const multBox = document.getElementById('mult-box');
      const mobileMultBox = document.getElementById('mobile-mult-box');
      const mobileCardMultBox = document.getElementById('mobile-card-mult-box');
      const mobileSideMultBox = document.getElementById('mobile-side-mult-box');

      [multBox, mobileMultBox, mobileCardMultBox, mobileSideMultBox].forEach((box) => {
        if (!box) return;
        box.classList.remove('mult-tier-1', 'mult-tier-2', 'mult-tier-3', 'mult-tier-4');
        box.classList.add(tierClass);
        if (pulse) {
          box.classList.remove('mult-box-pulse');
          void box.offsetWidth;
          box.classList.add('mult-box-pulse');
        }
      });

      const tagEl = document.getElementById('mult-tier-tag');
      if (tagEl) {
        tagEl.textContent = tagText;
        tagEl.style.color = m >= 15 ? '#fde047' : (m >= 8 ? '#e879f9' : (m >= 4 ? '#fb7185' : '#a66b6b'));
      }

      if (pulse) {
        const sweep = document.getElementById('mult-sweep-bar');
        if (sweep) {
          sweep.classList.remove('mult-sweep-active');
          void sweep.offsetWidth;
          sweep.classList.add('mult-sweep-active');
        }
        const xBadge = document.getElementById('x-operator-badge');
        if (xBadge) {
          xBadge.classList.remove('x-operator-kick');
          void xBadge.offsetWidth;
          xBadge.classList.add('x-operator-kick');
        }
      }

      const hudMultEl = document.getElementById('hud-mult');
      const mobMultEl = document.getElementById('mobile-hud-mult');
      const mobCardMultEl = document.getElementById('mobile-card-mult');
      const sideMultEl = document.getElementById('mobile-side-mult');

      if (hudMultEl) hudMultEl.style.color = numColor;
      if (mobMultEl) mobMultEl.style.color = m >= 4 ? numColor : '#fde047';
      if (mobCardMultEl) mobCardMultEl.style.color = m >= 4 ? numColor : '#fde047';
      if (sideMultEl) sideMultEl.style.color = m >= 4 ? numColor : '#fde047';

      const boost = pulse ? 0.24 : 0;
      applyDynamicNumberScale(hudMultEl, m, 'mult', boost);
      applyDynamicNumberScale(mobMultEl, m, 'mult', boost * 0.75);
      applyDynamicNumberScale(mobCardMultEl, m, 'mult', boost * 0.75);
      applyDynamicNumberScale(sideMultEl, m, 'mult', boost * 0.75);
    }

    function triggerScoreBoxPop(boxId, deltaId, text) {
      const box = document.getElementById(boxId);
      const delta = document.getElementById(deltaId);
      if (box && boxId === 'chips-box') {
        box.classList.remove('score-pop-blue');
        void box.offsetWidth;
        box.classList.add('score-pop-blue');
      }
      if (delta && text) {
        delta.textContent = text;
        delta.classList.remove('delta-anim');
        void delta.offsetWidth;
        delta.classList.add('delta-anim');
      }
    }

    function triggerTotalScoreEffect(mode = 'surge', label = '') {
      const box = document.getElementById('total-score-box');
      const badge = document.getElementById('total-score-bank-badge');

      if (box) {
        box.classList.remove('total-score-surge', 'total-score-bank');
        void box.offsetWidth;
        box.classList.add(mode === 'bank' ? 'total-score-bank' : 'total-score-surge');
      }
      if (badge && label) {
        badge.textContent = label;
        badge.classList.remove('delta-anim');
        void badge.offsetWidth;
        badge.classList.add('delta-anim');
      }
    }

    function getLiveRoundTotal() {
      return gameState.bankedScore + (gameState.chips * gameState.mult);
    }

    function applyDynamicNumberScale(el, value, mode = 'score', popBoost = 0) {
      if (!el) return;
      const numVal = Math.max(0, Number(value) || 0);
      let baseScale = 1.0;

      if (mode === 'mult') {
        baseScale = 1.0 + Math.min(0.45, Math.log10(numVal + 1) * 0.24);
      } else {
        baseScale = 1.0 + Math.min(0.32, Math.log10(numVal + 1) * 0.08);
      }

      // Numeri lunghi (tante cifre) vengono rimpiccioliti per restare nel riquadro
      const textLen = String(el.textContent || '').length;
      if (textLen > 4) {
        baseScale *= Math.max(0.68, 1 - (textLen - 4) * 0.07);
      }

      const roundedBase = Number(baseScale.toFixed(2));
      const roundedBoost = Number(popBoost.toFixed(2));
      const targetScale = roundedBase + roundedBoost;
      el.style.transform = `translateZ(0) scale(${targetScale})`;

      if (popBoost > 0) {
        if (el._scaleResetTimer) {
          clearTimeout(el._scaleResetTimer);
        }
        el._scaleResetTimer = setTimeout(() => {
          el.style.transform = `translateZ(0) scale(${roundedBase})`;
        }, 150);
      }
    }

    function addChips(amount, x, y, color = '#7cc4ff', labelOverride = null) {
      let finalAmt = Math.round(amount);

      if (gameState.activeGreenPower && gameState.activeGreenPower.id === 'LUCKY_BALL') {
        finalAmt *= 2;
      }

      if (gameState.skills.luckyBallCrown > 0) {
        const critChance = gameState.skills.luckyBallCrown * 0.2;
        if (Math.random() < critChance) {
          finalAmt *= 2;
          color = '#fde047';
          spawnFloatingText(x, y - 16, 'FORTUNA 2X!', '#fde047');
        }
      }

      gameState.chips = Math.max(0, gameState.chips + finalAmt);
      const sign = finalAmt >= 0 ? '+' : '';
      const formatted = finalAmt.toLocaleString('it-IT');
      spawnFloatingText(x, y, labelOverride || `${sign}${formatted}`, color);
      triggerScoreBoxPop('chips-box', 'chips-delta', `${sign}${formatted}`);
      applyDynamicNumberScale(document.getElementById('hud-chips'), gameState.chips, 'score', 0.14);
      applyDynamicNumberScale(document.getElementById('mobile-hud-chips'), gameState.chips, 'score', 0.1);
      applyDynamicNumberScale(document.getElementById('mobile-card-chips'), gameState.chips, 'score', 0.1);
      if (Math.abs(finalAmt) >= 250) {
        triggerTotalScoreEffect('surge');
      }
      // Buon tiro: il Boss Finale si arrabbia e urla
      if (finalAmt >= 250) {
        triggerBossAnger();
      }
      updateHUD();
    }

    function bankCurrentShotScore() {
      const shotGain = gameState.chips * gameState.mult;
      if (shotGain > 0) {
        gameState.bankedScore += shotGain;
        audio.playCarriageReturn();
        triggerTotalScoreEffect('bank', `A-CAPO +${fmtScore(shotGain)}`);
      } else {
        audio.playMechanicalClick(0.85);
      }

      gameState.chips = 0;
      const cashMultBonus = Math.floor(gameState.money / 15) * (gameState.skills.goldenBailout || 0);
      gameState.mult = 1 + (gameState.skills.royalMultiplier * 3) + cashMultBonus;
      gameState.pelletComboCounter = 0;
      updateMultiplierVisuals(false);
      updateHUD();
      return shotGain;
    }

    /**
     * Arrotonda per eccesso e formatta un punteggio senza decimali (niente virgola).
     */
    function fmtScore(value) {
      return Math.max(0, Math.ceil(Number(value) || 0)).toLocaleString('it-IT');
    }

    /**
     * Formatta i numeri molto grandi in forma compatta (es. 1,25M) così
     * restano sempre leggibili dentro i riquadri dell'HUD.
     */
    function formatCompactNum(value) {
      const n = Math.max(0, Math.ceil(Number(value) || 0));
      if (n < 100000) return n.toLocaleString('it-IT');
      const trim = (v) => v.toFixed(2).replace('.', ',').replace(/,?0+$/, '');
      if (n >= 1e9) return `${trim(n / 1e9)}B`;
      if (n >= 1e6) return `${trim(n / 1e6)}M`;
      return `${Math.round(n / 1e3)}K`;
    }

    /**
     * Adatta il numero del punteggio totale al riquadro senza farlo "ballare":
     * nessun pop, solo una scala basata sul numero di caratteri.
     */
    function fitTotalScoreNumber(el, text) {
      if (!el) return;
      const len = String(text || '').length;
      const scale = len <= 4 ? 1 : Math.max(0.6, 1 - (len - 4) * 0.08);
      el.style.transform = `translateZ(0) scale(${scale.toFixed(2)})`;
    }

    function updateAnimatedScoreDisplay(dt) {
      const realTotal = getLiveRoundTotal();
      if (gameState.displayedTotalScore !== realTotal) {
        const diff = realTotal - gameState.displayedTotalScore;
        const step = Math.sign(diff) * Math.max(1, Math.ceil(Math.abs(diff) * Math.min(1, dt * 14)));
        gameState.displayedTotalScore += step;
        const formatted = formatCompactNum(gameState.displayedTotalScore);
        const totalEl = document.getElementById('hud-total-score');
        if (totalEl) {
          totalEl.textContent = formatted;
          fitTotalScoreNumber(totalEl, formatted);
        }
        const mobCardTotalEl = document.getElementById('mobile-card-total-score');
        if (mobCardTotalEl) {
          mobCardTotalEl.textContent = formatted;
        }
      }
    }

    function updateObjectiveBattery(progress) {
      const battery = document.getElementById('objective-battery');
      if (!battery) return;

      const pct = Math.max(0, Math.min(1, progress));
      const cells = battery.querySelectorAll('.battery-cell');
      const total = cells.length;
      const litCount = pct <= 0 ? 0 : Math.max(1, Math.round(pct * total));

      cells.forEach((cell, i) => {
        const shouldLight = i < litCount;
        const isLit = cell.classList.contains('lit');
        if (shouldLight && !isLit) {
          cell.classList.add('lit', 'flash');
          setTimeout(() => cell.classList.remove('flash'), 240);
          battery.classList.add('charging');
          clearTimeout(battery._chargeTimer);
          battery._chargeTimer = setTimeout(() => battery.classList.remove('charging'), 620);
        } else if (!shouldLight && isLit) {
          cell.classList.remove('lit');
        }
      });

      battery.classList.toggle('full', pct >= 1);
      battery.style.opacity = pct <= 0 ? '0.75' : '1';
    }

    function updateHUD() {
      const enc = getCurrentEncounter();
      const totalScore = getLiveRoundTotal();

      updateObjectiveBattery(totalScore / enc.target);

      // Attiva la sequenza slow-motion + zoom + esplosione appena si raggiunge l'obiettivo
      if (gameState.phase === 'PLAYING' && !gameState.roundFinishing && totalScore >= enc.target) {
        triggerBossAnger(true);
        triggerRoundVictorySlowMo(enc);
      }

      const chipsStr = formatCompactNum(gameState.chips);
      const multStr = gameState.mult.toLocaleString('it-IT');
      const ballsLeft = Math.max(0, gameState.ballsRemaining);

      document.getElementById('hud-chips').textContent = chipsStr;
      document.getElementById('hud-mult').textContent = multStr;

      const hudBallsEl = document.getElementById('hud-balls');
      const hudBallsBox = document.getElementById('hud-balls-box');
      const mobHudBallsEl = document.getElementById('mobile-hud-balls');
      const mobBallsBox = document.getElementById('mobile-balls-box');

      if (hudBallsEl) {
        hudBallsEl.textContent = `${ballsLeft}`;
        if (ballsLeft === 1) {
          hudBallsEl.className = 'font-pixel font-bold text-3xl last-ball-warning leading-none mt-0.5';
          if (hudBallsBox) hudBallsBox.style.borderColor = '#7f1d1d';
        } else {
          hudBallsEl.className = 'font-pixel font-bold text-3xl text-[#8ab8de] leading-none mt-0.5';
          if (hudBallsBox) hudBallsBox.style.borderColor = '';
        }
      }

      if (mobHudBallsEl) {
        mobHudBallsEl.textContent = `${ballsLeft}`;
        if (ballsLeft === 1) {
          mobHudBallsEl.className = 'relative z-10 font-pixel font-bold text-xl last-ball-warning leading-none';
          if (mobBallsBox) mobBallsBox.style.borderColor = '#991b1b';
        } else {
          mobHudBallsEl.className = 'relative z-10 font-pixel font-bold text-xl text-[#8ab8de] leading-none';
          if (mobBallsBox) mobBallsBox.style.borderColor = '#35546e';
        }
      }

      const upPtsEl = document.getElementById('hud-upgrade-pts');
      if (upPtsEl) upPtsEl.textContent = gameState.upgradePoints;
      const crownsEl = document.getElementById('hud-crowns');
      if (crownsEl) crownsEl.textContent = gameState.crowns;
      document.getElementById('hud-money').textContent = `$${gameState.money}`;
      const maxAnteLabel = gameState.endlessMode ? '∞' : toRoman(enc.maxAnte);
      document.getElementById('hud-ante').textContent = `${toRoman(gameState.ante)}/${maxAnteLabel}`;
      document.getElementById('hud-manche').textContent = enc.onlyFinalBosses
        ? 'FINALE'
        : `${toRoman(gameState.manche)} / III`;

      // Aggiorna anche l'HUD compatto per telefono
      const mobChips = document.getElementById('mobile-hud-chips');
      const mobCardChips = document.getElementById('mobile-card-chips');
      const mobMult = document.getElementById('mobile-hud-mult');
      const mobCardMult = document.getElementById('mobile-card-mult');
      const sideMult = document.getElementById('mobile-side-mult');
      const mobMoney = document.getElementById('mobile-hud-money');
      const mobCardTotal = document.getElementById('mobile-card-total-score');
      if (mobChips) mobChips.textContent = chipsStr;
      if (mobCardChips) mobCardChips.textContent = chipsStr;
      if (mobMult) mobMult.textContent = `${multStr}x`;
      if (mobCardMult) mobCardMult.textContent = `${multStr}x`;
      if (sideMult) sideMult.textContent = `${multStr}x`;
      if (mobMoney) mobMoney.textContent = gameState.money;
      if (mobCardTotal && gameState.displayedTotalScore === totalScore) {
        mobCardTotal.textContent = fmtScore(totalScore);
      }

      applyDynamicNumberScale(document.getElementById('hud-chips'), gameState.chips, 'score', 0);
      applyDynamicNumberScale(mobChips, gameState.chips, 'score', 0);
      applyDynamicNumberScale(mobCardChips, gameState.chips, 'score', 0);
      updateMultiplierVisuals(false);

      document.getElementById('boss-tier-label').textContent = tr(enc.tierName);
      document.getElementById('boss-ante-roman').textContent = `ANTE ${enc.anteRoman}`;
      document.getElementById('boss-name').textContent = tr(enc.name);
      document.getElementById('boss-target').textContent = formatCompactNum(enc.target);
      document.getElementById('boss-reward-badge').textContent = enc.isFinalBoss
        ? (enc.hasDoubleMalus
          ? tr('PREMIO: +{0} PT & {1} SIGILLI ◆', enc.rewardPts, enc.rewardCrowns)
          : tr('PREMIO: +{0} PT & 1 SIGILLO ◆', enc.rewardPts))
        : tr('PREMIO: +{0} PT VITTORIA', enc.rewardPts);

      // Pulsante Salta Boss ($20)
      const skipBtn = document.getElementById('btn-skip-boss');
      if (skipBtn) {
        if (gameState.skipBossUnlocked && !gameState.skipBossUsedThisRun) {
          skipBtn.classList.remove('hidden');
          skipBtn.disabled = gameState.money < 20 || gameState.phase !== 'PLAYING';
          skipBtn.textContent = gameState.money >= 20
            ? tr('SALTA BOSS ($20)')
            : tr('SALTA BOSS ($20 - HAI ${0})', gameState.money);
        } else {
          skipBtn.classList.add('hidden');
        }
      }

      const badge = document.getElementById('boss-badge');
      const romanNumEl = document.getElementById('boss-roman-numeral');
      const badgeSub = document.getElementById('boss-badge-sub');
      const bossCard = document.getElementById('boss-card');
      const spriteCanvasEl = document.getElementById('boss-sprite-canvas');

      romanNumEl.textContent = enc.roman;
      romanNumEl.classList.remove('boss-roman-glow');
      canvas.classList.remove('boss-table-glow');

      if (enc.manche === 1) {
        bossCard.className = 'grit-box crt-bezel p-2.5 sm:p-3.5 border-[#3b2c1d] bg-[#0e0d0c]';
        badge.className = 'w-12 h-12 sm:w-[72px] sm:h-[72px] bg-[#142029] border-2 border-[#476478] shadow-[2px_2px_0_#000] flex flex-col items-center justify-center shrink-0 text-center';
        romanNumEl.className = 'font-pixel font-bold text-xl sm:text-3xl text-[#8ab4d0] leading-none';
        badgeSub.textContent = tr('BOSS');
        badgeSub.className = 'font-pixel text-[9px] sm:text-[11px] text-[#7a9bb0] leading-tight mt-1';
      } else if (enc.manche === 2) {
        bossCard.className = 'grit-box crt-bezel p-2.5 sm:p-3.5 border-[#5c4321] bg-[#120f0c]';
        badge.className = 'w-12 h-12 sm:w-[72px] sm:h-[72px] bg-[#261e13] border-2 border-[#8c6223] shadow-[2px_2px_0_#000] flex flex-col items-center justify-center shrink-0 text-center';
        romanNumEl.className = 'font-yellow-legible text-2xl sm:text-4xl text-[#fde047] leading-none';
        badgeSub.textContent = tr('BOSS');
        badgeSub.className = 'font-yellow-legible text-[10px] sm:text-xs text-[#facc15] leading-tight mt-1';
      } else {
        bossCard.className = 'grit-box crt-bezel p-2.5 sm:p-3.5 border-[#8f2424] bg-[#170b0b]';
        badge.className = 'w-12 h-12 sm:w-20 sm:h-20 bg-[#2e0d0d] border-2 border-[#dc2626] boss-roman-glow flex flex-col items-center justify-center shrink-0 text-center';
        romanNumEl.className = 'font-pixel font-bold text-xl sm:text-3xl text-[#ff4747] boss-roman-glow leading-none border-0 shadow-none';
        badgeSub.textContent = tr('FINALE');
        badgeSub.className = 'font-pixel text-[9px] sm:text-[11px] text-[#fca5a5] leading-tight mt-1';
        canvas.classList.add('boss-table-glow');
      }

      // Livello III: al posto del numero romano compare il volto pixel art del boss
      const showBossSprite = enc.isFinalBoss || bossBadgeTalkActive;
      romanNumEl.classList.toggle('hidden', showBossSprite);
      badgeSub.classList.toggle('hidden', showBossSprite);
      if (spriteCanvasEl) spriteCanvasEl.classList.toggle('hidden', !showBossSprite);

      // La vibrazione del quadrato sopravvive ai refresh dell'HUD
      if (bossSpriteState.angerTimer > 0) badge.classList.add('boss-badge-quake');

      const steps = [
        { el: document.getElementById('step-m1'), roman: 'I', num: 1, tone: 'step-blue' },
        { el: document.getElementById('step-m2'), roman: 'II', num: 2, tone: 'step-orange' },
        { el: document.getElementById('step-m3'), roman: 'III', num: 3, tone: 'step-red' }
      ];
      steps.forEach((s) => {
        if (!s.el) return;
        s.el.classList.remove('is-off', 'is-future', 'is-done', 'is-current');
        s.el.classList.add('boss-step', s.tone);

        if (enc.onlyFinalBosses) {
          if (s.num < 3) {
            s.el.textContent = '—';
            s.el.classList.add('is-off');
          } else {
            s.el.textContent = 'III';
            s.el.classList.add('is-current');
          }
          return;
        }

        if (s.num < gameState.manche) {
          s.el.textContent = s.roman;
          s.el.classList.add('is-done');
        } else if (s.num === gameState.manche) {
          s.el.textContent = s.roman;
          s.el.classList.add('is-current');
        } else {
          s.el.textContent = s.roman;
          s.el.classList.add('is-future');
        }
      });

      const cursePillBtn = document.getElementById('btn-boss-curse-pill');
      if (cursePillBtn) {
        const modifier = getActiveBossModifier();
        if (modifier) {
          cursePillBtn.classList.remove('hidden');
          // Rende SEMPRE esplicito cosa il boss ha tolto (abilità disattivata / oggetti rubati)
          let pillText = modifier.name;
          const curEnc = getCurrentEncounter();
          const gimmickList = (curEnc && curEnc.gimmicks && curEnc.gimmicks.length)
            ? curEnc.gimmicks
            : (curEnc && curEnc.gimmick ? [curEnc.gimmick] : []);
          const hasTalentThief = gimmickList.some((g) => g.id === 'TALENT_THIEF');
          const hasGambler = gimmickList.some((g) => g.id === 'GAMBLER');
          if (hasTalentThief && gameState.disabledSkillId) {
            const disabledDef = SKILL_DEFINITIONS[gameState.disabledSkillId];
            if (disabledDef) pillText = tr('{0}: {1} DISATTIVATA', modifier.name, tr(disabledDef.title));
          } else if (hasGambler && (gameState.gamblerRemoved || []).length) {
            const stolenList = gameState.gamblerRemoved.map((k) => tr(GAMBLER_LABELS[k] || k)).join(', ');
            pillText = tr('{0}: RUBATO {1}', modifier.name, stolenList);
          }
          const curseTitleEl = document.getElementById('curse-title');
          if (curseTitleEl) {
            curseTitleEl.textContent = pillText;
            curseTitleEl.title = modifier.desc;
          }
          const modalCurseTitle = document.getElementById('curse-modal-title');
          const modalCurseDesc = document.getElementById('curse-modal-desc');
          if (modalCurseTitle) modalCurseTitle.textContent = tr(modifier.name);
          if (modalCurseDesc) modalCurseDesc.textContent = tr(modifier.desc);
        } else {
          cursePillBtn.classList.add('hidden');
        }
      }

      const powerBanner = document.getElementById('active-power-banner');
      if (powerBanner) {
        if (gameState.activeGreenPower) {
          powerBanner.classList.remove('hidden');
          powerBanner.classList.add('md:block');
          document.getElementById('active-power-name').textContent = tr(gameState.activeGreenPower.name);
          document.getElementById('active-power-timer').textContent = `${Math.max(0, gameState.activeGreenPower.timer).toFixed(1)}s`;
        } else {
          powerBanner.classList.add('hidden');
          powerBanner.classList.remove('md:block');
        }
      }

      renderMobilePerkHourglasses();

      // I testi appena scritti nell'HUD potrebbero essere in italiano:
      // ri-applica le traduzioni (debounce) se la lingua non è l'italiano.
      refreshI18n();
    }

    function renderMobilePerkHourglasses() {
      const container = document.getElementById('mobile-perk-hourglass-row');
      if (!container) return;

      const activePerks = [];

      if (gameState.activeGreenPower) {
        const gp = gameState.activeGreenPower;
        const maxDur = Math.max(1, gp.maxDuration || gp.duration || 10);
        const ratio = Math.max(0, Math.min(1, gp.timer / maxDur));
        activePerks.push({
          key: gp.id,
          icon: '',
          color: gp.ballTint || '#34d399',
          ratio,
          secs: Math.ceil(gp.timer)
        });
      }

      if (ball.giantActive && ball.giantSafetyTimer > 0) {
        const ratio = Math.max(0, Math.min(1, ball.giantSafetyTimer / 24.0));
        activePerks.push({
          key: 'GIANT_BALL',
          icon: '',
          color: '#4ade80',
          ratio,
          secs: Math.ceil(ball.giantSafetyTimer)
        });
      }

      if (activePerks.length === 0) {
        if (container.innerHTML !== '') container.innerHTML = '';
        return;
      }

      container.innerHTML = activePerks.map((p) => {
        const emptyPct = Math.round((1 - p.ratio) * 100);
        return `
          <div class="relative w-9 h-9 bg-[#0c0b0a] border-2 shadow-[2px_2px_0_#000] overflow-hidden flex items-center justify-center shrink-0" style="border-color:${p.color}">
            <!-- Riempimento clessidra dal basso verso l'alto che si svuota col passare del tempo -->
            <div class="absolute inset-x-0 bottom-0 transition-all duration-100" style="height:${100 - emptyPct}%; background:${p.color}; opacity:0.32;"></div>
            <!-- Linea livello sabbia/clessidra -->
            <div class="absolute inset-x-0 h-[1.5px]" style="top:${emptyPct}%; background:${p.color}; opacity:0.85;"></div>
            <span class="relative z-10 text-sm leading-none drop-shadow-[0_1px_1px_#000]">${p.icon}</span>
            <span class="relative z-10 absolute bottom-0 right-0.5 font-pixel text-[8px] text-[#ffffff] leading-none drop-shadow-[1px_1px_0_#000]">${p.secs}</span>
          </div>
        `;
      }).join('');
    }

    function openRoundSummary(enc, totalScore, lastShotGain, wasSkipped = false) {
      gameState.phase = 'ROUND_SUMMARY';
      audio.playBossWin();
      audio.setBossMusicMode(false);
      recordBossVictory(enc);

      const spareBallsCount = (!wasSkipped && gameState.skills.spareBallsToPoints > 0)
        ? Math.max(0, gameState.ballsRemaining)
        : 0;
      const totalVictoryGain = enc.rewardPts + spareBallsCount;

      gameState.upgradePoints += totalVictoryGain;
      const crownGain = Number.isFinite(enc.rewardCrowns)
        ? enc.rewardCrowns
        : (enc.isFinalBoss ? 1 : 0);
      if (crownGain > 0) {
        gameState.crowns += crownGain;
      }
      updateHUD();

      document.getElementById('summary-boss-title').textContent = wasSkipped
        ? tr('BOSS {0}: {1} (SALTATO)', enc.roman, tr(enc.name))
        : tr('BOSS {0}: {1}', enc.roman, tr(enc.name));
      document.getElementById('summary-target').textContent = enc.target.toLocaleString('it-IT');
      document.getElementById('summary-score').textContent = wasSkipped ? tr('SALTATO (-$20)') : fmtScore(totalScore);
      document.getElementById('summary-formula').textContent = wasSkipped
        ? tr('CORRUZIONE PAGATA: BOSS SUPERATO CON $20')
        : tr('ULTIMO COLPO INCASSATO: +{0} · TOTALE: {1}', fmtScore(lastShotGain), fmtScore(totalScore));

      const container = document.getElementById('summary-balls-container');
      container.innerHTML = '';

      for (let i = 0; i < enc.rewardPts; i++) {
        const orb = document.createElement('div');
        orb.className = 'victory-orb-pop w-11 h-11 rounded-full bg-gradient-to-br from-[#fef08a] via-[#eab308] to-[#713f12] border-2 border-[#fffbeb] shadow-[0_0_12px_rgba(234,179,8,0.6),2px_2px_0_#000] flex items-center justify-center font-yellow-legible text-base text-[#1a1103]';
        orb.style.animationDelay = `${i * 0.14}s`;
        orb.textContent = '+1';
        container.appendChild(orb);
      }

      for (let i = 0; i < spareBallsCount; i++) {
        const spareOrb = document.createElement('div');
        spareOrb.className = 'victory-orb-pop w-11 h-11 rounded-full bg-gradient-to-br from-[#e0f2fe] via-[#38bdf8] to-[#1e3a8a] border-2 border-[#fde047] shadow-[0_0_14px_rgba(56,189,248,0.75),2px_2px_0_#000] flex items-center justify-center font-yellow-legible text-base text-[#ffffff]';
        spareOrb.style.animationDelay = `${(enc.rewardPts + i) * 0.14}s`;
        spareOrb.textContent = '+1';
        container.appendChild(spareOrb);
      }

      if (crownGain > 0) {
        const crownOrb = document.createElement('div');
        crownOrb.className = 'victory-orb-pop w-12 h-12 rounded-full bg-gradient-to-br from-[#fef08a] via-[#eab308] to-[#854d0e] border-2 border-[#ffffff] shadow-[0_0_16px_rgba(250,204,21,0.8),2px_2px_0_#000] flex items-center justify-center font-yellow-legible text-base text-[#1a1103]';
        crownOrb.style.animationDelay = `${totalVictoryGain * 0.14}s`;
        crownOrb.textContent = `◆ +${crownGain}`;
        container.appendChild(crownOrb);
      }

      const spareNote = spareBallsCount > 0
        ? tr(' (+{0} DA PALLINE RIMASTE)', spareBallsCount)
        : '';
      document.getElementById('summary-reward-text').textContent = crownGain > 1
        ? tr('+{0} PT VITTORIA{1} & +{2} SIGILLI ◆!', totalVictoryGain, spareNote, crownGain)
        : (crownGain === 1
          ? tr('+{0} PT VITTORIA{1} & +1 SIGILLO ◆!', totalVictoryGain, spareNote)
          : tr('+{0} PT VITTORIA{1}', totalVictoryGain, spareNote));

      saveRunToStorage();
      document.getElementById('modal-round-summary').classList.remove('hidden');
      refreshI18n(true);
    }

    function openAnteVictoryModal(enc, finalScore) {
      gameState.phase = 'ANTE_VICTORY';
      const diffCfg = getActiveDifficultyConfig();

      let newlyUnlockedLabel = null;
      if (gameState.difficulty === 'easy' && !difficultyProgress.unlocked.medium) {
        difficultyProgress.unlocked.medium = true;
        difficultyProgress.selected = 'medium';
        saveDifficultyProgress(difficultyProgress);
        newlyUnlockedLabel = 'DIFFICOLTÀ MEDIA SBLOCCATA!';
      } else if (gameState.difficulty === 'medium' && !difficultyProgress.unlocked.hard) {
        difficultyProgress.unlocked.hard = true;
        difficultyProgress.selected = 'hard';
        saveDifficultyProgress(difficultyProgress);
        newlyUnlockedLabel = 'DIFFICOLTÀ DIFFICILE SBLOCCATA!';
      }

      document.getElementById('ante-victory-title').textContent = tr('CONGRATULAZIONI!');
      document.getElementById('ante-victory-subtitle').textContent =
        tr('Hai completato tutte le {0} Ante in difficoltà {1}!', diffCfg.maxAnte, tr(diffCfg.label));
      document.getElementById('ante-victory-diff').textContent = tr(diffCfg.label);
      document.getElementById('ante-victory-score').textContent = fmtScore(finalScore);
      document.getElementById('ante-victory-resources').textContent =
        `$${gameState.money} · ${gameState.crowns} ◆ · ${gameState.upgradePoints} PT`;

      const unlockBox = document.getElementById('ante-victory-unlock-box');
      const unlockNameEl = document.getElementById('ante-victory-unlock-name');
      if (newlyUnlockedLabel && unlockBox && unlockNameEl) {
        unlockNameEl.textContent = newlyUnlockedLabel;
        unlockBox.classList.remove('hidden');
      } else if (unlockBox) {
        unlockBox.classList.add('hidden');
      }

      recordRunEnd(finalScore, enc);
      clearSavedRun();
      audio.playBossWin();
      document.getElementById('modal-ante-victory').classList.remove('hidden');

      // Pannello classifica globale: pubblica il record della run completata.
      if (window.PinballLeaderboard) {
        window.PinballLeaderboard.mount(document.getElementById('lb-panel-victory'), {
          score: finalScore,
          ante: enc.ante,
          difficulty: gameState.difficulty,
          spheres: gameState.spheresCollectedRun,
          money: gameState.money,
          crowns: gameState.crowns
        });
      }

      refreshI18n(true);
    }

    function triggerRoundVictorySlowMo(enc) {
      if (gameState.roundFinishing) return;
      gameState.roundFinishing = true;
      gameState.finishExploded = false;
      gameState.finishTimer = 0;
      gameState.finishCamScale = 1;
      gameState.finishFocusX = (!ball.waitingOnPlunger && !ball.inTunnel) ? ball.x : 212;
      gameState.finishFocusY = (!ball.waitingOnPlunger && !ball.inTunnel) ? ball.y : 280;
      flippers.forEach((f) => { f.pressed = false; });
      plunger.charging = false;
      showBanner('OBIETTIVO RAGGIUNTO!');

      setTimeout(() => {
        if (!gameState.roundFinishing || gameState.phase !== 'PLAYING') return;
        gameState.finishExploded = true;
        const exX = (!ball.waitingOnPlunger && !ball.inTunnel) ? ball.x : gameState.finishFocusX;
        const exY = (!ball.waitingOnPlunger && !ball.inTunnel) ? ball.y : gameState.finishFocusY;
        gameState.finishFocusX = exX;
        gameState.finishFocusY = exY;

        audio.playBallExplosion();
        spawnShockwave(exX, exY, '#fde047', 95);
        spawnShockwave(exX, exY, '#ef4444', 65);
        spawnParticles(exX, exY, '#fde047', 34);
        spawnParticles(exX, exY, '#ef4444', 24);
        spawnParticles(exX, exY, '#ffffff', 16);
        spawnFloatingText(exX, exY - 18, 'BOOM!', '#fde047');

        extraBalls = [];
        ballTrail = [];

        setTimeout(() => {
          if (gameState.phase !== 'PLAYING') return;
          const lastShotGain = bankCurrentShotScore();
          const finalTotal = getLiveRoundTotal();
          gameState.roundFinishing = false;
          gameState.finishExploded = false;
          gameState.finishCamScale = 1;
          openRoundSummary(enc, finalTotal, lastShotGain, false);
        }, 720);
      }, 920);
    }

    function skipCurrentBossWithCash() {
      if (gameState.phase !== 'PLAYING') return;
      if (!gameState.skipBossUnlocked || gameState.skipBossUsedThisRun) return;
      if (gameState.money < 20) return;

      gameState.money -= 20;
      gameState.skipBossUsedThisRun = true;
      gameState.ballDraining = false;
      extraBalls = [];
      audio.playCarriageReturn();
      const enc = getCurrentEncounter();
      openRoundSummary(enc, getLiveRoundTotal(), 0, true);
    }

    /**
     * =========================================================================
     * COSTELLAZIONE ABILITÀ PROGRESSIVA CON SELEZIONE, CONFERMA E RESET
     * =========================================================================
     */
    const newlyDiscoveredSkills = new Set();
    let runVictoryTree = null;
    // Rivelazione progressiva del ramo PT VITTORIA: mantiene al massimo N
    // abilità "nuove" visibili contemporaneamente per non sommergere il giocatore.
    let runVictoryReveal = null;
    const VICTORY_MAX_NEW_REVEALS = 3;
    // Abilità del pool vittoria la cui visibilità è gestita altrove (sblocchi di fionde/rampe).
    const VICTORY_SPECIAL_GATED = new Set(['slingshotOverdrive', 'rampMastery', 'spinnerTuning', 'perfectMomentum']);
    const pendingSkillLevels = {};

    function getEffectiveSkillLevel(skillId) {
      return (gameState.skills[skillId] || 0) + (pendingSkillLevels[skillId] || 0);
    }

    /**
     * Prezzo di un livello di abilità, normalizzato sulle tre valute.
     * La maggior parte delle abilità usa una sola valuta; CONGELAMENTO
     * (`currency: 'crownMoney'`) costa sia Sigilli sia soldi.
     */
    function getSkillPrice(def, lvl) {
      const price = { victory: 0, money: 0, crowns: 0 };
      if (!def) return price;
      if (def.currency === 'crownMoney') {
        price.crowns = def.sealCost || 0;
        price.money = def.moneyCost || 0;
        return price;
      }
      const cost = def.costs[lvl] || 0;
      if (def.currency === 'crown') price.crowns = cost;
      else if (def.currency === 'money') price.money = cost;
      else price.victory = cost;
      return price;
    }

    function canAffordSkill(def, lvl, totals) {
      const p = getSkillPrice(def, lvl);
      return totals.availVictory >= p.victory &&
        totals.availMoney >= p.money &&
        totals.availCrowns >= p.crowns;
    }

    function getPendingTotals() {
      let victorySpent = 0;
      let moneySpent = 0;
      let crownsSpent = 0;
      let totalSelectedCount = 0;

      Object.keys(pendingSkillLevels).forEach((skillId) => {
        const addCount = pendingSkillLevels[skillId] || 0;
        if (addCount <= 0) return;
        const def = SKILL_DEFINITIONS[skillId];
        if (!def) return;
        const baseLvl = gameState.skills[skillId] || 0;
        for (let step = 0; step < addCount; step++) {
          const p = getSkillPrice(def, baseLvl + step);
          victorySpent += p.victory;
          moneySpent += p.money;
          crownsSpent += p.crowns;
          totalSelectedCount++;
        }
      });

      return {
        victorySpent,
        moneySpent,
        crownsSpent,
        totalSelectedCount,
        availVictory: Math.max(0, gameState.upgradePoints - victorySpent),
        availMoney: Math.max(0, gameState.money - moneySpent),
        availCrowns: Math.max(0, gameState.crowns - crownsSpent)
      };
    }

    function hasAnyAffordableVisibleSkill() {
      const totals = getPendingTotals();
      return Object.keys(SKILL_DEFINITIONS).some((id) => {
        if (!isSkillVisible(id)) return false;
        const def = SKILL_DEFINITIONS[id];
        const effLvl = getEffectiveSkillLevel(id);
        if (effLvl >= def.maxLevel) return false;
        return canAffordSkill(def, effLvl, totals);
      });
    }

    function clearPendingSkillSelections() {
      Object.keys(pendingSkillLevels).forEach((k) => {
        delete pendingSkillLevels[k];
      });
    }

    // Stato pan & zoom della costellazione delle abilità
    const treeViewport = {
      scale: 1,
      panX: 0,
      panY: 0,
      dragging: false,
      movedDuringGesture: false,
      startX: 0,
      startY: 0,
      lastPanX: 0,
      lastPanY: 0,
      pinching: false,
      pinchStartDist: 0,
      pinchStartScale: 1,
      pinchMidX: 0,
      pinchMidY: 0,
      pinchStartPanX: 0,
      pinchStartPanY: 0
    };

    function applyTreeViewportTransform() {
      const stage = document.getElementById('tree-zoom-stage');
      const zoomLabel = document.getElementById('tree-zoom-label');
      if (stage) {
        stage.style.transform = `translate3d(${treeViewport.panX.toFixed(1)}px, ${treeViewport.panY.toFixed(1)}px, 0) scale(${treeViewport.scale.toFixed(3)})`;
      }
      if (zoomLabel) {
        zoomLabel.textContent = `${Math.round(treeViewport.scale * 100)}%`;
      }
    }

    function resetTreeViewport() {
      const wrapper = document.getElementById('tree-canvas-wrapper');
      const availW = wrapper ? Math.max(320, wrapper.clientWidth - 28) : window.innerWidth;
      const availH = wrapper ? Math.max(280, wrapper.clientHeight - 28) : window.innerHeight;
      const fit = Math.min(availW / 1120, availH / 880);
      treeViewport.scale = Math.max(0.4, Math.min(1, fit));
      treeViewport.panX = 0;
      treeViewport.panY = 0;
      treeViewport.dragging = false;
      treeViewport.pinching = false;
      treeViewport.movedDuringGesture = false;
      applyTreeViewportTransform();
    }

    function generateRandomizedVictoryTree() {
      const allVictoryPool = [
        'densePellets', 'rustedMint', 'slingshotOverdrive',
        'pelletSynergy', 'tunnelEcho', 'goldMagnet', 'rampMastery', 'pocketInterest',
        'goldenMultiplier', 'bumperPower', 'flipperFrenzy', 'spareBallsToPoints',
        'comboGears', 'chainSpark', 'ballSaver', 'skipBoss', 'hotCore',
        'pelletOverflow', 'goldRush', 'bumperMult', 'overheatCore', 'spinnerTuning', 'perfectMomentum', 'perfectLaunch'
      ];

      // Mescolamento Fisher-Yates completo dell'intero pool
      for (let i = allVictoryPool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allVictoryPool[i], allVictoryPool[j]] = [allVictoryPool[j], allVictoryPool[i]];
      }

      // Struttura rami variabile ad ogni run (24 nodi divisi su 4 livelli dopo la radice)
      const branchLayouts = [
        [6, 6, 6, 6],
        [5, 6, 6, 7],
        [4, 6, 7, 7],
        [4, 5, 7, 8]
      ];
      const chosenLayout = branchLayouts[Math.floor(Math.random() * branchLayouts.length)];

      const tiers = [['extraBalls']];
      let cursor = 0;
      chosenLayout.forEach((count) => {
        tiers.push(allVictoryPool.slice(cursor, cursor + count));
        cursor += count;
      });
      if (cursor < allVictoryPool.length) {
        tiers[tiers.length - 1].push(...allVictoryPool.slice(cursor));
      }

      const parents = {};
      const edges = [];

      // La radice fissa è sempre extraBalls, che sblocca il primo ventaglio casuale
      tiers[1].forEach((id) => {
        parents[id] = ['extraBalls'];
        edges.push(['extraBalls', id]);
      });

      // Collega ogni livello successivo a genitori casuali del livello precedente
      for (let t = 2; t < tiers.length; t++) {
        const prevTier = tiers[t - 1];
        const currTier = tiers[t];

        currTier.forEach((id, idx) => {
          const parent1 = prevTier[idx % prevTier.length];
          const parent2 = prevTier[Math.floor(Math.random() * prevTier.length)];
          const chosenParents = parent1 === parent2 ? [parent1] : [parent1, parent2];
          parents[id] = chosenParents;
          chosenParents.forEach((pId) => {
            edges.push([pId, id]);
          });
        });
      }

      runVictoryTree = { tiers, parents, edges };
      runVictoryReveal = new Set(['extraBalls']);
      return runVictoryTree;
    }

    function ensureVictoryTree() {
      if (!runVictoryTree) {
        generateRandomizedVictoryTree();
      }
      return runVictoryTree;
    }

    /**
     * Ricalcola quali abilità del ramo PT VITTORIA sono rivelate.
     * Regola: le abilità possedute sono sempre visibili; tra le abilità nuove
     * (mai comprate) se ne mostrano al massimo VICTORY_MAX_NEW_REVEALS alla volta,
     * partendo dalle più economiche. Comprare un'abilità libera uno slot e ne
     * rivela una nuova: così il giocatore ha il tempo di leggere una alla volta.
     */
    function refreshVictoryReveal() {
      const vTree = ensureVictoryTree();
      if (!runVictoryReveal) runVictoryReveal = new Set();

      const allVictory = ['extraBalls', ...Object.keys(vTree.parents)];
      // Possedute e radice sempre rivelate.
      allVictory.forEach((id) => {
        if (id === 'extraBalls' || getEffectiveSkillLevel(id) > 0) runVictoryReveal.add(id);
      });

      const countNewRevealed = () => {
        let n = 0;
        runVictoryReveal.forEach((id) => {
          if (id === 'extraBalls' || VICTORY_SPECIAL_GATED.has(id)) return;
          if (getEffectiveSkillLevel(id) <= 0) n++;
        });
        return n;
      };

      const tierOf = {};
      vTree.tiers.forEach((ids, tIdx) => ids.forEach((id) => { tierOf[id] = tIdx; }));

      // Candidate: non ancora rivelate, non possedute, con almeno un genitore attivo.
      const candidates = allVictory.filter((id) => {
        if (id === 'extraBalls') return false;
        if (VICTORY_SPECIAL_GATED.has(id)) return false;
        if (runVictoryReveal.has(id)) return false;
        if (getEffectiveSkillLevel(id) > 0) return false;
        const def = SKILL_DEFINITIONS[id];
        if (!def) return false;
        const parents = vTree.parents[id] || [];
        return parents.some((p) => getEffectiveSkillLevel(p) > 0);
      });

      candidates.sort((a, b) => {
        const ca = SKILL_DEFINITIONS[a].costs[getEffectiveSkillLevel(a)] || 0;
        const cb = SKILL_DEFINITIONS[b].costs[getEffectiveSkillLevel(b)] || 0;
        if (ca !== cb) return ca - cb;
        const ta = tierOf[a] ?? 99;
        const tb = tierOf[b] ?? 99;
        return ta - tb;
      });

      let budget = VICTORY_MAX_NEW_REVEALS - countNewRevealed();
      for (const id of candidates) {
        if (budget <= 0) break;
        runVictoryReveal.add(id);
        budget--;
      }
    }

    function isSkillVisible(skillId) {
      const def = SKILL_DEFINITIONS[skillId];
      if (!def) return false;
      if (getEffectiveSkillLevel(skillId) > 0) return true;

      // CONGELAMENTO rimuove del tutto NUCLEO INCANDESCENTE (conflitto)
      if (skillId === 'overheatCore' && (gameState.skills.freezeBall || 0) > 0) return false;

      // CONGELAMENTO: compare solo dopo aver raggiunto 10.000.000 di Punti
      if (def.currency === 'crownMoney') {
        return hasReachedFreezeUnlockScore();
      }

      if (def.currency === 'crown') {
        const sealUnlocked = gameState.crowns > 0 ||
          getEffectiveSkillLevel('greenOrbsUnlock') > 0 ||
          getEffectiveSkillLevel('royalMultiplier') > 0;
        if (!sealUnlocked) return false;

        if (skillId === 'greenOrbsUnlock' || skillId === 'royalMultiplier') return true;
        if (skillId === 'greenPowerMastery' || skillId === 'greenMultiball') {
          return getEffectiveSkillLevel('greenOrbsUnlock') > 0;
        }
        if (skillId === 'luckyBallCrown' || skillId === 'multiballEcho') {
          return getEffectiveSkillLevel('royalMultiplier') > 0;
        }
        if (skillId === 'giantGreenBall' || skillId === 'cosmicOrbit') {
          return getEffectiveSkillLevel('greenMultiball') > 0;
        }
        if (skillId === 'perfectTiming') {
          return getEffectiveSkillLevel('royalMultiplier') > 0;
        }
        if (skillId === 'dragonBreath') {
          return getEffectiveSkillLevel('luckyBallCrown') > 0;
        }
        if (skillId === 'phoenixRebirth') {
          return getEffectiveSkillLevel('multiballEcho') > 0;
        }
        return false;
      }

      if (def.currency === 'money') {
        const cashUnlocked = gameState.money >= 8 ||
          getEffectiveSkillLevel('slingshotUnlock') > 0 ||
          getEffectiveSkillLevel('rampUnlock') > 0 ||
          getEffectiveSkillLevel('ironBall') > 0 ||
          getEffectiveSkillLevel('extraBumpers') > 0 ||
          getEffectiveSkillLevel('undeadResurrection') > 0 ||
          getEffectiveSkillLevel('heavyCaliber') > 0 ||
          getEffectiveSkillLevel('goldenBailout') > 0 ||
          getEffectiveSkillLevel('laserDisabler') > 0;
        if (!cashUnlocked) return false;

        if (skillId === 'slingshotUnlock' || skillId === 'rampUnlock' || skillId === 'spinnerGears') return true;
        if (skillId === 'ironBall') return getEffectiveSkillLevel('rampUnlock') > 0;
        if (skillId === 'extraBumpers' || skillId === 'undeadResurrection') return true;
        if (skillId === 'heavyCaliber') return getEffectiveSkillLevel('extraBumpers') > 0;
        if (skillId === 'goldenBailout') return getEffectiveSkillLevel('undeadResurrection') > 0;
        if (skillId === 'laserDisabler') {
          // Ha senso solo quando i laser sono attivi (dall'Ante IV in poi)
          return gameState.ante >= 4 &&
            (getEffectiveSkillLevel('heavyCaliber') > 0 || getEffectiveSkillLevel('goldenBailout') > 0);
        }
        return false;
      }

      // I potenziamenti delle fionde e delle rampe compaiono solo se l'elemento
      // è stato prima acquistato (controllo richiesto esplicitamente)
      if (skillId === 'slingshotOverdrive') return getEffectiveSkillLevel('slingshotUnlock') > 0;
      if (skillId === 'rampMastery') return getEffectiveSkillLevel('rampUnlock') > 0;
      if (skillId === 'spinnerTuning') return getEffectiveSkillLevel('spinnerGears') > 0;
      if (skillId === 'perfectMomentum') return getEffectiveSkillLevel('perfectTiming') > 0;

      const vTree = ensureVictoryTree();
      if (skillId === 'extraBalls') return true;
      if (getEffectiveSkillLevel(skillId) > 0) return true;
      if (!runVictoryReveal) refreshVictoryReveal();
      return runVictoryReveal.has(skillId);
    }

    function updateTreeTooltip(skillId) {
      const def = SKILL_DEFINITIONS[skillId];
      if (!def) return;
      const confirmedLvl = gameState.skills[skillId] || 0;
      const pendingLvl = pendingSkillLevels[skillId] || 0;
      const effLvl = confirmedLvl + pendingLvl;
      const isMax = effLvl >= def.maxLevel;
      const cost = isMax ? 0 : def.costs[effLvl];
      const currLabel = def.currency === 'crown' ? tr('SIGILLO ◆') : (def.currency === 'money' ? '$' : tr('PT VITTORIA'));

      const titleEl = document.getElementById('tooltip-title');
      if (titleEl) {
        const pendingTag = pendingLvl > 0 ? tr(' [+{0} IN CODA]', pendingLvl) : '';
        titleEl.textContent = `${tr(def.title)} (${effLvl}/${def.maxLevel})${pendingTag}`;
        titleEl.className = 'font-yellow-legible text-base sm:text-xl';
        titleEl.style.color = def.accent || '#fde047';
      }

      const badge = document.getElementById('tooltip-cost-badge');
      if (badge) {
        if (isMax) {
          badge.textContent = tr('POTENZIAMENTO MAX');
          badge.className = 'font-yellow-legible text-xs sm:text-sm px-3 py-1 bg-[#12261c] border border-[#2a7a58] text-[#59b38c]';
          badge.style.border = '';
          badge.style.color = '';
        } else {
          if (def.currency === 'crownMoney') {
            badge.textContent = tr('COSTO: {0} ◆ + ${1}', def.sealCost || 0, def.moneyCost || 0);
          } else {
            badge.textContent = def.currency === 'money' ? tr('COSTO: ${0}', cost) : tr('COSTO: {0} {1}', cost, currLabel);
          }
          badge.className = 'font-yellow-legible text-xs sm:text-sm px-3 py-1 bg-[#14120f]';
          badge.style.border = `1px solid ${def.accent || '#8c6223'}`;
          badge.style.color = def.accent || '#fde047';
        }
      }

      const descEl = document.getElementById('tooltip-desc');
      if (descEl) {
        descEl.innerHTML = def.desc(effLvl, isMax);
      }
    }

    function toggleSelectSkill(skillId) {
      const def = SKILL_DEFINITIONS[skillId];
      if (!def) return;
      const confirmedLvl = gameState.skills[skillId] || 0;
      const pendingLvl = pendingSkillLevels[skillId] || 0;
      const effLvl = confirmedLvl + pendingLvl;
      if (effLvl >= def.maxLevel) {
        audio.playMechanicalClick(0.75);
        return;
      }

      // CONGELAMENTO e NUCLEO INCANDESCENTE sono in conflitto: mai insieme.
      if (skillId === 'overheatCore' && getEffectiveSkillLevel('freezeBall') > 0) {
        audio.playMechanicalClick(0.6);
        showBanner(tr('CONGELAMENTO ATTIVO: NUCLEO INCANDESCENTE NON DISPONIBILE'));
        return;
      }
      if (skillId === 'freezeBall' && (pendingSkillLevels.overheatCore || 0) > 0) {
        // Il congelamento annulla la selezione in coda del nucleo esplosivo.
        delete pendingSkillLevels.overheatCore;
      }

      const totals = getPendingTotals();
      const canAfford = canAffordSkill(def, effLvl, totals);

      if (!canAfford) {
        audio.playMechanicalClick(0.6);
        showBanner('RISORSE INSUFFICIENTI!');
        return;
      }

      const previouslyVisible = new Set(Object.keys(SKILL_DEFINITIONS).filter((id) => isSkillVisible(id)));
      pendingSkillLevels[skillId] = pendingLvl + 1;
      refreshVictoryReveal();

      Object.keys(SKILL_DEFINITIONS).forEach((id) => {
        if (!previouslyVisible.has(id) && isSkillVisible(id)) {
          newlyDiscoveredSkills.add(id);
        }
      });

      renderSkillTree();
      updateTreeTooltip(skillId);
    }

    function confirmPendingSkills() {
      const totals = getPendingTotals();
      if (totals.totalSelectedCount <= 0) return;

      if (
        gameState.upgradePoints < totals.victorySpent ||
        gameState.money < totals.moneySpent ||
        gameState.crowns < totals.crownsSpent
      ) {
        audio.playMechanicalClick(0.6);
        showBanner('RISORSE INSUFFICIENTI!');
        return;
      }

      gameState.upgradePoints -= totals.victorySpent;
      gameState.money -= totals.moneySpent;
      gameState.crowns -= totals.crownsSpent;

      Object.keys(pendingSkillLevels).forEach((skillId) => {
        const addCount = pendingSkillLevels[skillId] || 0;
        if (addCount <= 0) return;
        const def = SKILL_DEFINITIONS[skillId];
        if (!def) return;

        gameState.skills[skillId] = Math.min(def.maxLevel, (gameState.skills[skillId] || 0) + addCount);

        if (skillId === 'freezeBall' && gameState.skills.freezeBall > 0) {
          // CONGELAMENTO e NUCLEO INCANDESCENTE sono incompatibili: il nucleo
          // esplosivo viene rimosso e i PT investiti vengono rimborsati.
          const ohLvl = gameState.skills.overheatCore || 0;
          if (ohLvl > 0) {
            const ohDef = SKILL_DEFINITIONS.overheatCore;
            let refund = 0;
            for (let i = 0; i < ohLvl; i++) refund += ohDef.costs[i] || 0;
            gameState.upgradePoints += refund;
            gameState.skills.overheatCore = 0;
            delete pendingSkillLevels.overheatCore;
            showBanner(tr('CONGELAMENTO ATTIVATO: NUCLEO INCANDESCENTE RIMOSSO (+{0} PT)', refund), 2800);
          }
        }

        if (skillId === 'extraBalls') {
          const diffBonusBalls = getActiveDifficultyConfig().bonusStartBalls || 0;
          gameState.maxBallsPerRound = 1 + diffBonusBalls + gameState.skills.extraBalls;
          gameState.ballsRemaining = Math.min(gameState.maxBallsPerRound, gameState.ballsRemaining + addCount);
        } else if (skillId === 'extraBumpers') {
          buildBumpers();
          buildLaserBarriers();
        } else if (skillId === 'slingshotUnlock' || skillId === 'rampUnlock' || skillId === 'spinnerGears') {
          rebuildTableObstacles();
        } else if (skillId === 'pelletOverflow' || skillId === 'goldRush') {
          initCollectibles();
        } else if (skillId === 'laserDisabler') {
          buildLaserBarriers();
        } else if (skillId === 'skipBoss' && gameState.skills.skipBoss > 0) {
          gameState.skipBossUnlocked = true;
        }
      });

      clearPendingSkillSelections();
      audio.playUpgrade();
      showBanner(`${totals.totalSelectedCount} ABILITÀ CONFERMATE!`);
      updateHUD();
      renderSkillTree();
      saveRunToStorage();
    }

    function refundOrDeselectSkill(skillId) {
      const def = SKILL_DEFINITIONS[skillId];
      if (!def) return;

      const pendingLvl = pendingSkillLevels[skillId] || 0;
      if (pendingLvl > 0) {
        if (pendingLvl === 1) {
          delete pendingSkillLevels[skillId];
        } else {
          pendingSkillLevels[skillId] = pendingLvl - 1;
        }
        audio.playMechanicalClick(0.85);
        renderSkillTree();
        updateTreeTooltip(skillId);
        return;
      }

      const confirmedLvl = gameState.skills[skillId] || 0;
      if (confirmedLvl <= 0) return;

      const refund = getSkillPrice(def, confirmedLvl - 1);
      gameState.skills[skillId] = confirmedLvl - 1;
      gameState.upgradePoints += refund.victory;
      gameState.money += refund.money;
      gameState.crowns += refund.crowns;

      if (skillId === 'extraBalls') {
        const diffBonusBalls = getActiveDifficultyConfig().bonusStartBalls || 0;
        gameState.maxBallsPerRound = 1 + diffBonusBalls + gameState.skills.extraBalls;
        gameState.ballsRemaining = Math.min(gameState.maxBallsPerRound, Math.max(1, gameState.ballsRemaining - 1));
      } else if (skillId === 'extraBumpers') {
        buildBumpers();
        buildLaserBarriers();
      } else if (skillId === 'slingshotUnlock' || skillId === 'rampUnlock' || skillId === 'spinnerGears') {
        rebuildTableObstacles();
      } else if (skillId === 'pelletOverflow' || skillId === 'goldRush') {
        initCollectibles();
      } else if (skillId === 'laserDisabler') {
        buildLaserBarriers();
      } else if (skillId === 'skipBoss' && gameState.skills.skipBoss === 0 && !gameState.skipBossUsedThisRun) {
        gameState.skipBossUnlocked = false;
      }

      audio.playCoin();
      const refundLabel = [
        refund.victory > 0 ? `${refund.victory} PT` : '',
        refund.crowns > 0 ? `${refund.crowns} ◆` : '',
        refund.money > 0 ? `$${refund.money}` : ''
      ].filter(Boolean).join(' + ');
      showBanner(`ABILITÀ RESETTATA: +${refundLabel}`);
      updateHUD();
      renderSkillTree();
      updateTreeTooltip(skillId);
      saveRunToStorage();
    }

    // =====================================================================
    // MERCATO NERO (solo difficoltà MEDIA): compra Sigilli e maxa le abilità con i soldi
    // =====================================================================
    const BLACK_MARKET_SEAL_PRICE = 50;
    const BLACK_MARKET_PRICE_PER_LEVEL = 40;
    let blackMarketOffers = [];

    function isBlackMarketAvailable() {
      // Attivo in difficoltà Media e Difficile; bloccato in Facile
      return gameState.difficulty === 'medium' || gameState.difficulty === 'hard';
    }

    const BM_INTRO_KEY = 'pinball_bm_intro_seen_v1';
    // Tutorial guidato del Mercato Nero in due tappe:
    //   button -> pulsante MERCATO NERO nell'albero abilità
    //   panel  -> schermata interna (acquisto Sigillo + offerte abilità)
    const BM_TUT_KEY = 'pinball_bm_tutorial_v2';
    let bmZoomTimer = null;
    let bmPanelTimer = null;

    function loadBmTutorialFlags() {
      try {
        const raw = localStorage.getItem(BM_TUT_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch (e) {
        return {};
      }
    }

    function markBmTutorialSeen(key) {
      if (!key) return;
      try {
        const flags = loadBmTutorialFlags();
        flags[key] = 1;
        localStorage.setItem(BM_TUT_KEY, JSON.stringify(flags));
      } catch (e) {}
    }

    function bmIntroSeen() { try { return localStorage.getItem(BM_INTRO_KEY) === '1'; } catch (e) { return false; } }
    function markBmIntroSeen() { try { localStorage.setItem(BM_INTRO_KEY, '1'); } catch (e) {} }
    function showBmIntro() { const m = document.getElementById('modal-bm-intro'); if (m) m.classList.remove('hidden'); }
    function hideBmIntro() { const m = document.getElementById('modal-bm-intro'); if (m) m.classList.add('hidden'); markBmIntroSeen(); }

    function refreshBlackMarketButton() {
      const bmBtn = document.getElementById('btn-open-black-market');
      if (!bmBtn) return;
      bmBtn.classList.remove('hidden');
      const locked = !isBlackMarketAvailable();
      bmBtn.dataset.locked = locked ? '1' : '0';
      bmBtn.style.filter = locked ? 'grayscale(1) brightness(0.7)' : '';
      bmBtn.style.opacity = locked ? '0.55' : '1';
    }

    function showBlackMarketLockedHint() {
      showBanner(tp('MERCATO NERO BLOCCATO: disponibile solo in MEDIA e DIFFICILE!', 'BLACK MARKET LOCKED: available in MEDIUM and HARD only!'));
    }

    function pickupBlackMarketOffers() {
      const owned = Object.keys(SKILL_DEFINITIONS).filter((id) => {
        const def = SKILL_DEFINITIONS[id];
        const lvl = gameState.skills[id] || 0;
        // CONGELAMENTO è speciale (Sigilli + soldi): non entra nel mercato nero
        return def && def.currency !== 'crownMoney' && lvl > 0 && lvl < def.maxLevel;
      });
      for (let i = owned.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [owned[i], owned[j]] = [owned[j], owned[i]];
      }
      return owned.slice(0, 3);
    }

    // Texture a puntini (dithering) per lo sfondo della scena
    let bmDitherTile = null;
    function bmGetDitherTile() {
      if (bmDitherTile) return bmDitherTile;
      const c = document.createElement('canvas');
      c.width = 32;
      c.height = 32;
      const x = c.getContext('2d');
      if (!x) return c;
      x.fillStyle = 'rgba(150,150,150,0.085)';
      for (let j = 0; j < 32; j += 2) {
        for (let i = 0; i < 32; i += 2) {
          if (((i * 5 + j * 11) % 7) < 2) x.fillRect(i, j, 1, 1);
        }
      }
      bmDitherTile = c;
      return c;
    }

    // Mano scheletrica: palmo con nocche, 4 dita ossute a 3 falangi e pollice
    function bmDrawSkeletalHand(ctx, px, py, mirror, t) {
      const bone = '#e4e0d3';
      const hi = '#f4f1e8';
      const shade = '#a9a396';
      const joint = '#4c4840';
      const dir = mirror ? -1 : 1;

      // palmo
      ctx.fillStyle = bone;
      ctx.beginPath();
      ctx.moveTo(px + 4, py);
      ctx.lineTo(px + 16, py);
      ctx.quadraticCurveTo(px + 18, py + 5, px + 17, py + 10);
      ctx.lineTo(px + 3, py + 10);
      ctx.quadraticCurveTo(px + 2, py + 5, px + 4, py);
      ctx.closePath();
      ctx.fill();
      // luce sul dorso della mano
      ctx.fillStyle = hi;
      ctx.fillRect(px + 5, py + 1, 9, 1);
      // nocche
      for (let k = 0; k < 4; k++) {
        ctx.fillStyle = shade;
        ctx.fillRect(px + 3 + k * 4, py + 8, 2, 2);
      }

      // dita lunghe, di lunghezza diversa, con articolazioni
      const fscale = [0.86, 1.0, 0.94, 0.72];
      for (let f = 0; f < 4; f++) {
        const baseX = px + 4 + f * 3.4;
        const spread = (f - 1.5) * 2.3 * dir;
        const wob = Math.sin(t * 1.8 + f * 1.9) * 0.8;
        let x = baseX;
        let y = py + 10;
        for (let s = 0; s < 3; s++) {
          const segLen = Math.max(3, Math.round(7 * fscale[f] * (s === 2 ? 0.85 : 1)));
          const nx = x + spread * 0.35 + wob * 0.5 + dir * 0.3;
          const ny = y + segLen;
          ctx.fillStyle = bone;
          ctx.fillRect(Math.round(x), Math.round(y), 2, segLen);
          ctx.fillStyle = shade;
          ctx.fillRect(Math.round(x), Math.round(y), 1, segLen);
          ctx.fillStyle = joint;
          ctx.fillRect(Math.round(x), Math.round(ny) - 1, 2, 1);
          x = nx;
          y = ny;
        }
        ctx.fillStyle = bone;
        ctx.fillRect(Math.round(x), Math.round(y), 1, 2);
      }

      // pollice angolato
      const tx = px + (mirror ? 15 : 1);
      ctx.fillStyle = bone;
      ctx.fillRect(tx, py + 3, 2, 6);
      ctx.fillStyle = joint;
      ctx.fillRect(tx, py + 9, 2, 1);
      ctx.fillStyle = bone;
      ctx.fillRect(tx + dir * 2, py + 9, 2, 6);
      ctx.fillStyle = shade;
      ctx.fillRect(tx + dir * 2, py + 9, 1, 6);
    }

    // Scena animata (t in secondi, openP = apertura valigetta 0..1), bianco e nero.
    // DEPRECATED: vecchia scena disegnata a mano, non più usata (ora il Mercato Nero
    // mostra la pixel art statica assets/mercato-nero.png). Tenuta solo come riferimento.
    function drawBlackMarketScene(t = 0, openP = 0) {
      const canvas = document.getElementById('bm-scene-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const W = canvas.width, H = canvas.height;
      ctx.imageSmoothingEnabled = false;

      // --- Sfondo: quasi nero, vignettatura forte ---
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);
      const g = ctx.createRadialGradient(W / 2, H * 0.42, 20, W / 2, H * 0.42, W * 0.95);
      g.addColorStop(0, 'rgba(16,16,16,0.95)');
      g.addColorStop(0.5, 'rgba(7,7,7,0.98)');
      g.addColorStop(1, '#000000');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // texture a puntini (dithering)
      const pat = ctx.createPattern(bmGetDitherTile(), 'repeat');
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, W, H);
      }
      // ombreggiatura diagonale
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      for (let i = 0; i < 8; i++) {
        const x = 4 + i * 30;
        ctx.save();
        ctx.translate(x, 0);
        ctx.rotate(-0.5);
        ctx.fillRect(0, 0, 6, 90 + ((i * 19) % 60));
        ctx.restore();
      }

      const bob = Math.sin(t * 1.5) * 1.3;
      const sway = Math.sin(t * 0.8) * 0.8;

      // alone debole dietro la figura: appena stacca la silhouette
      const halo = ctx.createRadialGradient(120, 126, 8, 120, 126, 110);
      halo.addColorStop(0, 'rgba(46,46,46,0.45)');
      halo.addColorStop(0.55, 'rgba(20,20,20,0.28)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, 266);

      // --- Veste dell'incappucciato ---
      ctx.save();
      ctx.translate(sway, bob);
      ctx.fillStyle = '#101010';
      ctx.beginPath();
      ctx.moveTo(52, 300);
      ctx.quadraticCurveTo(44, 210, 58, 160);
      ctx.quadraticCurveTo(64, 128, 92, 116);
      ctx.lineTo(148, 116);
      ctx.quadraticCurveTo(176, 128, 182, 160);
      ctx.quadraticCurveTo(196, 210, 188, 300);
      ctx.closePath();
      ctx.fill();
      // pieghe lunghe della veste
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const fx = 66 + i * 27;
        ctx.beginPath();
        ctx.moveTo(fx, 170);
        ctx.quadraticCurveTo(fx + (i - 2) * 5, 232, fx + (i - 2) * 12, 298);
        ctx.stroke();
      }
      // spalle / manto
      ctx.fillStyle = '#171717';
      ctx.beginPath();
      ctx.moveTo(82, 122);
      ctx.quadraticCurveTo(120, 104, 158, 122);
      ctx.quadraticCurveTo(174, 150, 160, 182);
      ctx.quadraticCurveTo(120, 196, 80, 182);
      ctx.quadraticCurveTo(66, 150, 82, 122);
      ctx.closePath();
      ctx.fill();
      // bordo illuminato delle spalle
      ctx.strokeStyle = 'rgba(110,110,110,0.20)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(82, 124);
      ctx.quadraticCurveTo(120, 105, 158, 124);
      ctx.stroke();
      // pieghe del manto
      ctx.strokeStyle = '#212121';
      [102, 120, 138].forEach((fx, i) => {
        ctx.beginPath();
        ctx.moveTo(fx, 130);
        ctx.quadraticCurveTo(fx + (i - 1) * 5, 156, fx + (i - 1) * 9, 184);
        ctx.stroke();
      });
      // cappuccio grande, calcato sulla testa
      ctx.fillStyle = '#181818';
      ctx.beginPath();
      ctx.moveTo(84, 134);
      ctx.lineTo(80, 84);
      ctx.quadraticCurveTo(82, 44, 120, 38);
      ctx.quadraticCurveTo(158, 44, 160, 84);
      ctx.lineTo(156, 134);
      ctx.quadraticCurveTo(120, 148, 84, 134);
      ctx.closePath();
      ctx.fill();
      // luce sul bordo del cappuccio
      ctx.strokeStyle = 'rgba(130,130,130,0.30)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(84, 132);
      ctx.lineTo(80, 84);
      ctx.quadraticCurveTo(82, 44, 120, 38);
      ctx.quadraticCurveTo(158, 44, 160, 84);
      ctx.stroke();
      // vuoto del volto
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.moveTo(90, 126);
      ctx.quadraticCurveTo(88, 70, 120, 58);
      ctx.quadraticCurveTo(152, 70, 150, 126);
      ctx.quadraticCurveTo(120, 140, 90, 126);
      ctx.closePath();
      ctx.fill();
      // ombra netta dentro il cappuccio
      ctx.strokeStyle = 'rgba(0,0,0,0.95)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(93, 124);
      ctx.quadraticCurveTo(91, 74, 120, 62);
      ctx.quadraticCurveTo(149, 74, 147, 124);
      ctx.stroke();
      // ombra delle braccia che affondano nella veste
      ctx.fillStyle = 'rgba(0,0,0,0.40)';
      ctx.beginPath();
      ctx.ellipse(78, 192, 27, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(162, 192, 27, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // --- Tavolo in legno (assi in prospettiva) ---
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(24, 246); ctx.lineTo(216, 246); ctx.lineTo(240, 294); ctx.lineTo(0, 294);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = '#1a1815';
      ctx.fillRect(0, 240, W, 56);
      // luce dall'alto: più chiara verso il bordo posteriore
      const lg = ctx.createLinearGradient(0, 244, 0, 294);
      lg.addColorStop(0, 'rgba(172,165,150,0.80)');
      lg.addColorStop(0.35, 'rgba(112,106,96,0.45)');
      lg.addColorStop(1, 'rgba(8,8,7,0.10)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 240, W, 56);
      // assi del tavolo
      ctx.strokeStyle = 'rgba(18,16,14,0.75)';
      ctx.lineWidth = 1;
      [[250, 26, 214], [258, 18, 222], [268, 10, 230], [279, 4, 236], [288, 0, 240]].forEach(([ly, x0, x1]) => {
        ctx.beginPath(); ctx.moveTo(x0, ly); ctx.lineTo(x1, ly); ctx.stroke();
      });
      // venature e graffi
      ctx.strokeStyle = 'rgba(30,27,23,0.5)';
      for (let i = 0; i < 10; i++) {
        const gx = 10 + i * 23;
        ctx.beginPath();
        ctx.moveTo(gx + 6, 247);
        ctx.quadraticCurveTo(gx, 268, gx + 4, 292);
        ctx.stroke();
      }
      // ombra della valigetta
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.beginPath();
      ctx.ellipse(120, 254, 64, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // bordo frontale del tavolo
      ctx.fillStyle = '#211e19';
      ctx.beginPath();
      ctx.moveTo(0, 294); ctx.lineTo(240, 294); ctx.lineTo(240, 306); ctx.lineTo(0, 306);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5b554a';
      ctx.fillRect(0, 294, 240, 1);
      ctx.fillStyle = '#6e685c';
      ctx.fillRect(0, 294, 240, 1);
      ctx.fillStyle = '#131210';
      ctx.fillRect(0, 300, 240, 2);
      // gambe
      ctx.fillStyle = '#15130f';
      ctx.fillRect(28, 306, 15, 14);
      ctx.fillRect(197, 306, 15, 14);
      ctx.fillStyle = '#332f28';
      ctx.fillRect(28, 306, 3, 14);
      ctx.fillRect(197, 306, 3, 14);
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.strokeRect(28, 306, 15, 14);
      ctx.strokeRect(197, 306, 15, 14);

      // --- Valigetta (il coperchio si apre) ---
      const cx0 = 64, cx1 = 176;
      const cBack = 222;      // cerniera (bordo posteriore)
      const cFront = 234;     // bordo anteriore
      const cBot = 256;
      const inset = 10;
      const ease = openP * openP * (3 - 2 * openP);

      // interno: nero assoluto
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.moveTo(cx0, cFront);
      ctx.lineTo(cx0 + inset, cBack);
      ctx.lineTo(cx1 - inset, cBack);
      ctx.lineTo(cx1, cFront);
      ctx.closePath();
      ctx.fill();

      // corpo (fronte)
      ctx.fillStyle = '#0d0d0d';
      ctx.beginPath();
      ctx.moveTo(cx0, cFront);
      ctx.lineTo(cx1, cFront);
      ctx.lineTo(cx1 - 3, cBot);
      ctx.lineTo(cx0 + 3, cBot);
      ctx.closePath();
      ctx.fill();
      // bordi con luce
      ctx.strokeStyle = '#6a6a6a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx0, cFront); ctx.lineTo(cx1, cFront);
      ctx.stroke();
      ctx.strokeStyle = '#3c3c3c';
      ctx.beginPath();
      ctx.moveTo(cx0, cFront); ctx.lineTo(cx0 + 3, cBot);
      ctx.moveTo(cx1, cFront); ctx.lineTo(cx1 - 3, cBot);
      ctx.moveTo(cx0 + 3, cBot); ctx.lineTo(cx1 - 3, cBot);
      ctx.stroke();
      // chiusure metalliche
      ctx.fillStyle = '#5e5e5e';
      ctx.fillRect(cx0 + 14, cFront + 8, 12, 9);
      ctx.fillRect(cx1 - 26, cFront + 8, 12, 9);
      ctx.fillStyle = '#8c8c8c';
      ctx.fillRect(cx0 + 17, cFront + 11, 6, 3);
      ctx.fillRect(cx1 - 23, cFront + 11, 6, 3);
      // maniglia
      ctx.strokeStyle = '#6a6a6a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc((cx0 + cx1) / 2, cBot - 2, 11, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = '#252525';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc((cx0 + cx1) / 2, cBot - 2, 11, Math.PI, 0);
      ctx.stroke();

      // coperchio (si apre ruotando all'indietro, leggermente inclinato)
      const freeLx = cx0 + 36 * ease, freeLy = cFront - 52 * ease;
      const freeRx = cx1 - 16 * ease, freeRy = cFront - 44 * ease;
      const hingeLx = cx0 + inset, hingeRx = cx1 - inset;
      ctx.fillStyle = '#0b0b0b';
      ctx.beginPath();
      ctx.moveTo(freeLx, freeLy);
      ctx.lineTo(freeRx, freeRy);
      ctx.lineTo(hingeRx, cBack);
      ctx.lineTo(hingeLx, cBack);
      ctx.closePath();
      ctx.fill();
      // luce sul bordo libero
      ctx.strokeStyle = '#6e6e6e';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(freeLx, freeLy); ctx.lineTo(freeRx, freeRy);
      ctx.stroke();
      ctx.strokeStyle = '#3e3e3e';
      ctx.beginPath();
      ctx.moveTo(freeLx, freeLy); ctx.lineTo(hingeLx, cBack);
      ctx.moveTo(freeRx, freeRy); ctx.lineTo(hingeRx, cBack);
      ctx.stroke();
      // interno del coperchio
      if (ease > 0.02) {
        ctx.fillStyle = `rgba(38,38,38,${0.95 * ease})`;
        ctx.beginPath();
        ctx.moveTo(freeLx + 3, freeLy + 3);
        ctx.lineTo(freeRx - 3, freeRy + 3);
        ctx.lineTo(hingeRx - 3, cBack - 2);
        ctx.lineTo(hingeLx + 3, cBack - 2);
        ctx.closePath();
        ctx.fill();
      }

      // --- Mani scheletriche ---
      // sinistra: afferra il bordo libero del coperchio
      bmDrawSkeletalHand(ctx, freeLx - 8 + 4 * ease, freeLy - 4, false, t);
      // destra: appoggiata sul bordo destro della valigetta
      bmDrawSkeletalHand(ctx, cx1 - 34, cFront - 12, true, t);

      // --- Pulviscolo animato (appena percettibile) ---
      ctx.fillStyle = 'rgba(190,190,190,0.09)';
      for (let i = 0; i < 14; i++) {
        const dx = (i * 37 + Math.sin(t * 0.6 + i * 1.3) * 8 + W) % W;
        const dy = (i * 53 + t * 10 + H) % H;
        ctx.fillRect(dx, dy, 1, 1);
      }
    }

    // Fondale attorno alla pixel art: prolunga il tavolo e crea le ombre laterali
    function drawBmRoom() {
      const c = document.getElementById('bm-room-canvas');
      if (!c) return;
      const w = c.clientWidth || window.innerWidth;
      const h = c.clientHeight || window.innerHeight;
      c.width = w;
      c.height = h;
      const x = c.getContext('2d');
      if (!x) return;

      // la pixel art è alta quanto lo schermo (360x640)
      const ry = (v) => (v / 640) * h;
      const tableTop = ry(468);
      const tableEdge = ry(502);
      const apronEnd = ry(519);
      const frontEnd = ry(543);

      // parete
      const wg = x.createLinearGradient(0, 0, 0, Math.max(1, tableTop));
      wg.addColorStop(0, '#030303');
      wg.addColorStop(1, '#080808');
      x.fillStyle = wg;
      x.fillRect(0, 0, w, tableTop);

      // piano del tavolo prolungato ai lati
      const tg = x.createLinearGradient(0, tableTop, 0, tableEdge);
      tg.addColorStop(0, '#3f3f3d');
      tg.addColorStop(0.4, '#5c5c58');
      tg.addColorStop(1, '#555550');
      x.fillStyle = tg;
      x.fillRect(0, tableTop, w, tableEdge - tableTop);

      // venature del legno
      x.strokeStyle = 'rgba(18,18,16,0.35)';
      x.lineWidth = 1;
      for (let i = 1; i <= 2; i++) {
        const ly = tableTop + ((tableEdge - tableTop) * i) / 3;
        x.beginPath(); x.moveTo(0, ly); x.lineTo(w, ly); x.stroke();
      }
      // bordo luminoso del tavolo
      x.fillStyle = '#8e8e84';
      x.fillRect(0, tableEdge - Math.max(1, h / 400), w, Math.max(1, h / 400));

      // fascia frontale in ombra
      x.fillStyle = '#212121';
      x.fillRect(0, tableEdge, w, apronEnd - tableEdge);
      x.fillStyle = '#0b0b0b';
      x.fillRect(0, apronEnd, w, frontEnd - apronEnd);
      x.fillStyle = '#171715';
      x.fillRect(0, apronEnd + (frontEnd - apronEnd) * 0.6, w, (frontEnd - apronEnd) * 0.4);

      // sotto il tavolo: buio
      x.fillStyle = '#030303';
      x.fillRect(0, frontEnd, w, h - frontEnd);

      // ombre morbide ai bordi (nascondono il passaggio immagine/fondale)
      const sh = x.createLinearGradient(0, 0, w, 0);
      sh.addColorStop(0, 'rgba(0,0,0,0.85)');
      sh.addColorStop(0.16, 'rgba(0,0,0,0)');
      sh.addColorStop(0.84, 'rgba(0,0,0,0)');
      sh.addColorStop(1, 'rgba(0,0,0,0.85)');
      x.fillStyle = sh;
      x.fillRect(0, tableTop, w, frontEnd - tableTop);
    }

    // Il fondale segue il ridimensionamento della finestra
    window.addEventListener('resize', () => {
      const m = document.getElementById('modal-black-market');
      if (m && !m.classList.contains('hidden')) drawBmRoom();
    });

    // Mercato Nero: immagine a schermo intero -> zoom nella valigetta -> interno + slot
    function openBlackMarket() {
      if (!isBlackMarketAvailable()) { showBlackMarketLockedHint(); return; }
      blackMarketOffers = pickupBlackMarketOffers();
      const modal = document.getElementById('modal-black-market');
      const panel = document.getElementById('bm-panel');
      const art = document.getElementById('bm-scene-art');
      if (!modal) return;
      modal.classList.remove('hidden');
      if (panel) { panel.style.opacity = '0'; panel.style.pointerEvents = 'none'; }
      if (art) { art.style.transition = 'none'; art.style.transform = 'scale(1)'; }
      clearTimeout(bmZoomTimer);
      clearTimeout(bmPanelTimer);
      // zoom verso l'interno della valigetta, fino ad entrare nel nero
      bmZoomTimer = setTimeout(() => {
        if (art) {
          art.style.transition = 'transform 1.2s cubic-bezier(.5,.02,.2,1)';
          art.style.transform = 'scale(3)';
        }
        bmPanelTimer = setTimeout(() => {
          renderBlackMarket();
          if (panel) { panel.style.opacity = '1'; panel.style.pointerEvents = 'auto'; }
          try { audio.playUpgrade(); } catch (e) {}
          // Navigazione con freccette / gamepad: parte dal primo slot
          navScope = 'bm';
          lastBmNavIndex = 0;
          requestAnimationFrame(initNavFocus);
          // Spiega il pannello interno la prima volta (acquisto Sigillo + offerte abilità).
          maybeShowBlackMarketPanelTutorial();
        }, 1200);
      }, 400);
    }

    function closeBlackMarket() {
      clearTimeout(bmZoomTimer);
      clearTimeout(bmPanelTimer);
      if (navScope === 'bm') {
        navScope = null;
        clearNavFocus();
      }
      lastBmNavIndex = 0;
      const modal = document.getElementById('modal-black-market');
      if (modal) modal.classList.add('hidden');
      const panel = document.getElementById('bm-panel');
      if (panel) { panel.style.opacity = '0'; panel.style.pointerEvents = 'none'; }
      const art = document.getElementById('bm-scene-art');
      if (art) { art.style.transition = 'none'; art.style.transform = 'scale(1)'; }
    }

    // Applica gli effetti immediati di un'abilità dopo aver cambiato il livello
    function applySkillEffect(skillId, delta = 1) {
      if (skillId === 'extraBalls') {
        const diffBonusBalls = getActiveDifficultyConfig().bonusStartBalls || 0;
        gameState.maxBallsPerRound = 1 + diffBonusBalls + gameState.skills.extraBalls;
        gameState.ballsRemaining = Math.min(gameState.maxBallsPerRound, gameState.ballsRemaining + delta);
      } else if (skillId === 'extraBumpers') {
        buildBumpers(); buildLaserBarriers();
      } else if (skillId === 'slingshotUnlock' || skillId === 'rampUnlock' || skillId === 'spinnerGears') {
        rebuildTableObstacles();
      } else if (skillId === 'pelletOverflow' || skillId === 'goldRush') {
        initCollectibles();
      } else if (skillId === 'laserDisabler') {
        buildLaserBarriers();
      } else if (skillId === 'skipBoss' && gameState.skills.skipBoss > 0) {
        gameState.skipBossUnlocked = true;
      }
    }

    function buySealWithMoney() {
      if (gameState.money < BLACK_MARKET_SEAL_PRICE) { audio.playMechanicalClick(0.6); return; }
      gameState.money -= BLACK_MARKET_SEAL_PRICE;
      gameState.crowns += 1;
      audio.playCoin();
      showBanner(tp('SIGILLO ACQUISTATO!', 'SEAL PURCHASED!'));
      updateHUD();
      saveRunToStorage();
      renderBlackMarket();
      renderSkillTree();
    }

    function buySkillToMaxWithMoney(skillId) {
      const def = SKILL_DEFINITIONS[skillId];
      if (!def) return;
      const cur = gameState.skills[skillId] || 0;
      if (cur >= def.maxLevel) return;
      const gained = def.maxLevel - cur;
      const cost = gained * BLACK_MARKET_PRICE_PER_LEVEL;
      if (gameState.money < cost) {
        audio.playMechanicalClick(0.6);
        showBanner(tp('SOLDI INSUFFICIENTI!', 'NOT ENOUGH CASH!'));
        return;
      }
      gameState.money -= cost;
      gameState.skills[skillId] = def.maxLevel;
      applySkillEffect(skillId, gained);
      audio.playUpgrade();
      const nm = tr(def.title);
      showBanner(tp(`${nm}: LIVELLO MASSIMO!`, `${nm}: MAX LEVEL!`));
      blackMarketOffers = blackMarketOffers.filter((id) => id !== skillId);
      updateHUD();
      saveRunToStorage();
      renderBlackMarket();
      renderSkillTree();
    }

    let bmMessageTimer = null;
    function flashBmMessage(msg) {
      const wallet = document.getElementById('bm-wallet');
      if (!wallet) return;
      wallet.textContent = msg;
      clearTimeout(bmMessageTimer);
      bmMessageTimer = setTimeout(() => { renderBlackMarket(); }, 1100);
    }

    function renderBlackMarket() {
      const wallet = document.getElementById('bm-wallet');
      const sealBtn = document.getElementById('bm-buy-seal');
      const offersEl = document.getElementById('bm-offers');
      if (wallet) {
        wallet.textContent = `$${gameState.money} · ${tp('SIGILLI', 'SEALS')} ${gameState.crowns}`;
      }
      if (sealBtn) {
        const can = gameState.money >= BLACK_MARKET_SEAL_PRICE;
        sealBtn.innerHTML = `<span>${tp('SIGILLO', 'SEAL')}</span><span class="text-[#e0bf74]">$${BLACK_MARKET_SEAL_PRICE}</span>`;
        sealBtn.disabled = !can;
        sealBtn.classList.toggle('bm-slot-off', !can);
        sealBtn.dataset.bmSlot = 'seal';
        sealBtn.dataset.bmIndex = '0';
      }
      if (offersEl) {
        offersEl.innerHTML = '';
        for (let i = 0; i < 3; i++) {
          const id = blackMarketOffers[i];
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.dataset.bmSlot = id ? 'offer' : 'empty';
          btn.dataset.bmIndex = String(i + 1);
          if (!id) {
            // Slot vuoto: resta selezionabile con freccette/gamepad
            btn.className = 'bm-slot bm-slot-empty aspect-[4/3] flex items-center justify-center px-2 text-center';
            btn.innerHTML = `<span class="font-pixel text-[9px] tracking-wider text-[#6b6458]">${tp('SLOT VUOTO', 'EMPTY SLOT')}</span>`;
            btn.addEventListener('click', () => {
              audio.playMechanicalClick(0.6);
              flashBmMessage(tp('SLOT VUOTO', 'EMPTY SLOT'));
            });
            offersEl.appendChild(btn);
            continue;
          }
          const def = SKILL_DEFINITIONS[id];
          const cur = gameState.skills[id] || 0;
          const gained = def.maxLevel - cur;
          const cost = gained * BLACK_MARKET_PRICE_PER_LEVEL;
          const can = gameState.money >= cost;
          btn.className = 'bm-slot aspect-[4/3] flex flex-col items-center justify-center gap-2 px-2 text-center' + (can ? '' : ' bm-slot-off');
          btn.innerHTML = `<span class="font-pixel text-[10px] leading-tight tracking-wider text-[#ded8c8]">${tr(def.title)}</span>`
            + `<span class="font-pixel text-[11px] text-[#d8b877]">$${cost}</span>`;
          btn.addEventListener('click', () => {
            const currentLvl = gameState.skills[id] || 0;
            const need = (def.maxLevel - currentLvl) * BLACK_MARKET_PRICE_PER_LEVEL;
            if (gameState.money < need) {
              audio.playMechanicalClick(0.6);
              flashBmMessage(tp('SOLDI INSUFFICIENTI!', 'NOT ENOUGH CASH!'));
              return;
            }
            buySkillToMaxWithMoney(id);
          });
          offersEl.appendChild(btn);
        }
        restoreBlackMarketNavFocus();
      }
    }

    function markSkillRead(skillId, btn) {
      if (!newlyDiscoveredSkills.has(skillId)) return;
      newlyDiscoveredSkills.delete(skillId);
      if (btn) {
        const badge = btn.querySelector('[data-new-badge]');
        if (badge) badge.remove();
        btn.classList.remove('node-newly-discovered');
        btn.classList.add('node-appear');
      }
    }

    function createSkillNodeElement(skillId, extraClasses = '') {
      const def = SKILL_DEFINITIONS[skillId];
      const confirmedLvl = gameState.skills[skillId] || 0;
      const pendingLvl = pendingSkillLevels[skillId] || 0;
      const effLvl = confirmedLvl + pendingLvl;
      const isMax = effLvl >= def.maxLevel;
      const totals = getPendingTotals();

      const canAfford = !isMax && canAffordSkill(def, effLvl, totals);
      const isNew = newlyDiscoveredSkills.has(skillId);
      const isUnaffordableGray = !isMax && !canAfford && pendingLvl === 0 && confirmedLvl === 0;
      const isPartiallyUnaffordable = !isMax && !canAfford && pendingLvl === 0 && confirmedLvl > 0;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.skillId = skillId;

      let borderClass = 'border-[#332f29] bg-[#12110f]';
      if (pendingLvl > 0) {
        borderClass = 'border-[#fde047] bg-[#211b0f]';
      } else if (isMax) {
        borderClass = 'border-[#2e8560] bg-[#0f1f18]';
      } else if (canAfford) {
        borderClass = 'node-available bg-[#171410]';
      }

      const grayClass = (isUnaffordableGray || isPartiallyUnaffordable) ? 'grayscale opacity-55' : '';
      const animClass = isNew ? 'node-newly-discovered' : 'node-appear';
      btn.className = `${animClass} ${grayClass} relative w-16 h-16 sm:w-[72px] sm:h-[72px] border-2 ${borderClass} shadow-[3px_3px_0_#000] flex flex-col items-center justify-center transition-transform hover:scale-110 focus:outline-none ${extraClasses}`;

      // Abilità non acquistabili: grigie e spente
      if (isUnaffordableGray || isPartiallyUnaffordable) {
        btn.style.filter = 'grayscale(1) brightness(0.7)';
        btn.style.opacity = '0.5';
      }

      if (pendingLvl > 0) {
        btn.style.borderColor = '#fde047';
        btn.style.boxShadow = '0 0 16px rgba(253, 224, 71, 0.72), 3px 3px 0 #000';
      } else if (def.accent && !isUnaffordableGray && !isPartiallyUnaffordable) {
        btn.style.borderColor = isMax ? def.accent : (canAfford ? def.accent : '#38322a');
        btn.style.boxShadow = (effLvl > 0 || canAfford)
          ? `0 0 12px ${def.glow || 'rgba(212,173,99,0.25)'}, 3px 3px 0 #000`
          : '3px 3px 0 #000';
      }

      const topBadgeHtml = pendingLvl > 0
        ? `<span class="absolute -top-2.5 px-1.5 py-0.5 bg-[#1f2912] border border-[#fde047] font-pixel text-[8px] text-[#fde047] tracking-wider leading-none">+${pendingLvl}</span>`
        : (isNew
          ? `<span data-new-badge class="absolute -top-2.5 px-1.5 py-0.5 bg-[#2e1010] border border-[#f87171] font-pixel text-[8px] text-[#fde047] tracking-wider leading-none">NUOVO</span>`
          : '');

      const resetBadgeHtml = effLvl > 0
        ? `<span data-reset-skill="${skillId}" title="Resetta abilità e rimborsa" class="absolute -top-2 -right-2 w-5 h-5 bg-[#2e1010] hover:bg-[#5c1919] border border-[#f87171] text-[#fca5a5] font-pixel text-[10px] flex items-center justify-center shadow-[1px_1px_0_#000] z-20">↺</span>`
        : '';

      btn.innerHTML = `
        ${topBadgeHtml}
        ${resetBadgeHtml}
        ${def.icon}
        <span class="absolute -bottom-2.5 px-1.5 py-0.5 bg-[#080807] border border-[#36312b] font-yellow-legible text-xs leading-none ${isMax ? 'text-[#59b38c]' : 'text-[#fde047]'}" style="${def.accent && !isMax && !isUnaffordableGray ? `color:${def.accent}` : ''}">
          ${isMax ? 'ATTIVO' : `LV ${effLvl}`}
        </span>
      `;

      btn.addEventListener('mouseenter', () => {
        markSkillRead(skillId, btn);
        updateTreeTooltip(skillId);
      });
      btn.addEventListener('focus', () => {
        markSkillRead(skillId, btn);
        updateTreeTooltip(skillId);
      });
      btn.addEventListener('click', (e) => {
        if (treeViewport.movedDuringGesture) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (e.target && e.target.dataset && e.target.dataset.resetSkill) {
          e.stopPropagation();
          refundOrDeselectSkill(skillId);
          return;
        }
        markSkillRead(skillId, btn);
        updateTreeTooltip(skillId);
        toggleSelectSkill(skillId);
      });
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        refundOrDeselectSkill(skillId);
      });

      return btn;
    }

    // Zoom con rotella del mouse, trascinamento e pinch-to-zoom touch nell'Albero delle Abilità
    const treeWrapperEl = document.getElementById('tree-canvas-wrapper');
    const btnResetTreeView = document.getElementById('btn-reset-tree-view');
    if (btnResetTreeView) {
      btnResetTreeView.addEventListener('click', (e) => {
        e.stopPropagation();
        audio.playMechanicalClick(1.0);
        resetTreeViewport();
      });
    }

    if (treeWrapperEl) {
      treeWrapperEl.addEventListener('wheel', (e) => {
        if (gameState.phase !== 'SKILL_TREE') return;
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.12 : -0.12;
        treeViewport.scale = Math.max(0.42, Math.min(2.1, treeViewport.scale + delta));
        applyTreeViewportTransform();
      }, { passive: false });

      // Gestione Mouse Desktop
      treeWrapperEl.addEventListener('mousedown', (e) => {
        if (gameState.phase !== 'SKILL_TREE') return;
        if (e.target.closest('#btn-reset-tree-view')) return;
        treeViewport.dragging = true;
        treeViewport.movedDuringGesture = false;
        treeViewport.startX = e.clientX;
        treeViewport.startY = e.clientY;
        treeViewport.lastPanX = treeViewport.panX;
        treeViewport.lastPanY = treeViewport.panY;
      });

      window.addEventListener('mousemove', (e) => {
        if (!treeViewport.dragging || gameState.phase !== 'SKILL_TREE') return;
        const dx = e.clientX - treeViewport.startX;
        const dy = e.clientY - treeViewport.startY;
        if (Math.hypot(dx, dy) > 6) {
          treeViewport.movedDuringGesture = true;
        }
        treeViewport.panX = treeViewport.lastPanX + dx;
        treeViewport.panY = treeViewport.lastPanY + dy;
        applyTreeViewportTransform();
      });

      window.addEventListener('mouseup', () => {
        treeViewport.dragging = false;
        setTimeout(() => {
          treeViewport.movedDuringGesture = false;
        }, 40);
      });

      // Gestione Touch Mobile (1 dito per spostarsi, 2 dita per pinch-to-zoom + pan fluido)
      treeWrapperEl.addEventListener('touchstart', (e) => {
        if (gameState.phase !== 'SKILL_TREE') return;
        if (e.target.closest('#btn-reset-tree-view')) return;

        if (e.touches.length === 1) {
          const t = e.touches[0];
          treeViewport.pinching = false;
          treeViewport.dragging = true;
          treeViewport.movedDuringGesture = false;
          treeViewport.startX = t.clientX;
          treeViewport.startY = t.clientY;
          treeViewport.lastPanX = treeViewport.panX;
          treeViewport.lastPanY = treeViewport.panY;
        } else if (e.touches.length >= 2) {
          e.preventDefault();
          const t1 = e.touches[0];
          const t2 = e.touches[1];
          treeViewport.dragging = false;
          treeViewport.pinching = true;
          treeViewport.movedDuringGesture = true;
          treeViewport.pinchStartDist = Math.max(10, Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY));
          treeViewport.pinchStartScale = treeViewport.scale;
          treeViewport.pinchMidX = (t1.clientX + t2.clientX) * 0.5;
          treeViewport.pinchMidY = (t1.clientY + t2.clientY) * 0.5;
          treeViewport.pinchStartPanX = treeViewport.panX;
          treeViewport.pinchStartPanY = treeViewport.panY;
        }
      }, { passive: false });

      treeWrapperEl.addEventListener('touchmove', (e) => {
        if (gameState.phase !== 'SKILL_TREE') return;
        e.preventDefault();

        if (e.touches.length === 1 && treeViewport.dragging && !treeViewport.pinching) {
          const t = e.touches[0];
          const dx = t.clientX - treeViewport.startX;
          const dy = t.clientY - treeViewport.startY;
          if (Math.hypot(dx, dy) > 8) {
            treeViewport.movedDuringGesture = true;
          }
          treeViewport.panX = treeViewport.lastPanX + dx;
          treeViewport.panY = treeViewport.lastPanY + dy;
          applyTreeViewportTransform();
        } else if (e.touches.length >= 2) {
          const t1 = e.touches[0];
          const t2 = e.touches[1];
          const currDist = Math.max(10, Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY));
          const currMidX = (t1.clientX + t2.clientX) * 0.5;
          const currMidY = (t1.clientY + t2.clientY) * 0.5;

          if (!treeViewport.pinching) {
            treeViewport.pinching = true;
            treeViewport.movedDuringGesture = true;
            treeViewport.pinchStartDist = currDist;
            treeViewport.pinchStartScale = treeViewport.scale;
            treeViewport.pinchMidX = currMidX;
            treeViewport.pinchMidY = currMidY;
            treeViewport.pinchStartPanX = treeViewport.panX;
            treeViewport.pinchStartPanY = treeViewport.panY;
            return;
          }

          const zoomFactor = currDist / treeViewport.pinchStartDist;
          const newScale = Math.max(0.42, Math.min(2.1, treeViewport.pinchStartScale * zoomFactor));
          const actualRatio = newScale / treeViewport.pinchStartScale;

          const rect = treeWrapperEl.getBoundingClientRect();
          const centerX = rect.left + rect.width * 0.5;
          const centerY = rect.top + rect.height * 0.5;

          const relMidX = treeViewport.pinchMidX - centerX;
          const relMidY = treeViewport.pinchMidY - centerY;

          treeViewport.scale = newScale;
          treeViewport.panX = (currMidX - treeViewport.pinchMidX) + relMidX - (relMidX - treeViewport.pinchStartPanX) * actualRatio;
          treeViewport.panY = (currMidY - treeViewport.pinchMidY) + relMidY - (relMidY - treeViewport.pinchStartPanY) * actualRatio;
          applyTreeViewportTransform();
        }
      }, { passive: false });

      const endTreeTouch = (e) => {
        if (gameState.phase !== 'SKILL_TREE') return;
        if (e.touches.length === 1) {
          // Passaggio fluido da 2 dita a 1 dito senza scatti
          const t = e.touches[0];
          treeViewport.pinching = false;
          treeViewport.dragging = true;
          treeViewport.startX = t.clientX;
          treeViewport.startY = t.clientY;
          treeViewport.lastPanX = treeViewport.panX;
          treeViewport.lastPanY = treeViewport.panY;
        } else if (e.touches.length === 0) {
          treeViewport.dragging = false;
          treeViewport.pinching = false;
          setTimeout(() => {
            treeViewport.movedDuringGesture = false;
          }, 60);
        }
      };

      treeWrapperEl.addEventListener('touchend', endTreeTouch, { passive: false });
      treeWrapperEl.addEventListener('touchcancel', endTreeTouch, { passive: false });
    }

    function drawTreeConnections() {
      const svg = document.getElementById('tree-connections-svg');
      const stage = document.getElementById('tree-zoom-stage');
      if (!svg || !stage) return;

      const stageRect = stage.getBoundingClientRect();
      const invScale = 1 / Math.max(0.2, treeViewport.scale);
      svg.innerHTML = '';

      const vTree = ensureVictoryTree();
      const pairs = [
        ...vTree.edges,
        ['greenOrbsUnlock', 'greenPowerMastery'],
        ['greenOrbsUnlock', 'greenMultiball'],
        ['royalMultiplier', 'luckyBallCrown'],
        ['royalMultiplier', 'multiballEcho'],
        ['greenMultiball', 'giantGreenBall'],
        ['greenMultiball', 'cosmicOrbit'],
        ['luckyBallCrown', 'dragonBreath'],
        ['multiballEcho', 'phoenixRebirth'],
        ['royalMultiplier', 'perfectTiming'],
        ['extraBumpers', 'heavyCaliber'],
        ['undeadResurrection', 'goldenBailout'],
        ['heavyCaliber', 'laserDisabler'],
        ['goldenBailout', 'laserDisabler'],
        ['rampUnlock', 'slingshotUnlock'],
        ['slingshotUnlock', 'spinnerGears'],
        ['rampUnlock', 'ironBall'],
        ['slingshotUnlock', 'extraBumpers'],
        ['undeadResurrection', 'ironBall']
      ];

      pairs.forEach(([fromId, toId]) => {
        if (!isSkillVisible(fromId) || !isSkillVisible(toId)) return;
        const fromEl = stage.querySelector(`[data-skill-id="${fromId}"]`);
        const toEl = stage.querySelector(`[data-skill-id="${toId}"]`);
        if (!fromEl || !toEl) return;

        const r1 = fromEl.getBoundingClientRect();
        const r2 = toEl.getBoundingClientRect();

        const x1 = (r1.left + r1.width / 2 - stageRect.left) * invScale;
        const y1 = (r1.top + r1.height / 2 - stageRect.top) * invScale;
        const x2 = (r2.left + r2.width / 2 - stageRect.left) * invScale;
        const y2 = (r2.top + r2.height / 2 - stageRect.top) * invScale;

        const targetDef = SKILL_DEFINITIONS[toId];
        const isCrownLink = targetDef?.currency === 'crown';
        const isMoneyLink = targetDef?.currency === 'money';
        const toEffLvl = getEffectiveSkillLevel(toId);
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x1);
        line.setAttribute('y1', y1);
        line.setAttribute('x2', x2);
        line.setAttribute('y2', y2);
        line.setAttribute('stroke', (toEffLvl > 0 && targetDef?.accent) ? targetDef.accent : (isMoneyLink ? '#2a7a58' : (isCrownLink ? '#8c6b23' : '#4a4339')));
        line.setAttribute('stroke-width', toEffLvl > 0 ? '3' : '2.5');
        line.setAttribute('stroke-dasharray', (isCrownLink || isMoneyLink) ? '5 4' : '4 3');
        svg.appendChild(line);
      });
    }

    function updateTreeActionButtons() {
      const totals = getPendingTotals();
      const confirmBtn = document.getElementById('btn-confirm-skills');
      const resetSelBtn = document.getElementById('btn-reset-pending-skills');
      const noMoreAffordable = !hasAnyAffordableVisibleSkill();

      if (confirmBtn) {
        if (totals.totalSelectedCount > 0) {
          confirmBtn.classList.remove('hidden');
          const spentParts = [];
          if (totals.victorySpent > 0) spentParts.push(`${totals.victorySpent} PT`);
          if (totals.moneySpent > 0) spentParts.push(`$${totals.moneySpent}`);
          if (totals.crownsSpent > 0) spentParts.push(`${totals.crownsSpent} ◆`);
          const spentSummary = spentParts.join(' · ');

          if (noMoreAffordable) {
            confirmBtn.textContent = `CONFERMA TUTTI GLI ACQUISTI (${spentSummary})`;
            confirmBtn.className = 'btn-blood px-4 py-2.5 font-yellow-legible text-xs sm:text-sm tracking-wider text-[#fde047] border-[#fde047] animate-pulse';
          } else {
            confirmBtn.textContent = `CONFERMA SELEZIONE (${totals.totalSelectedCount} · ${spentSummary})`;
            confirmBtn.className = 'btn-grit px-4 py-2.5 font-yellow-legible text-xs sm:text-sm tracking-wider text-[#59b38c] border-[#2a7a58] bg-[#0f1f18]';
          }
        } else {
          confirmBtn.classList.add('hidden');
        }
      }

      if (resetSelBtn) {
        if (totals.totalSelectedCount > 0) {
          resetSelBtn.classList.remove('hidden');
        } else {
          resetSelBtn.classList.add('hidden');
        }
      }
    }

    function renderSkillTree() {
      refreshVictoryReveal();
      const totals = getPendingTotals();
      document.getElementById('tree-points-display').textContent = totals.victorySpent > 0
        ? `${totals.availVictory} (-${totals.victorySpent})`
        : `${gameState.upgradePoints}`;
      document.getElementById('tree-money-display').textContent = totals.moneySpent > 0
        ? `$${totals.availMoney} (-$${totals.moneySpent})`
        : `$${gameState.money}`;
      document.getElementById('tree-crowns-display').textContent = totals.crownsSpent > 0
        ? `${totals.availCrowns} (-${totals.crownsSpent})`
        : `${gameState.crowns}`;

      const container = document.getElementById('skill-tree-nodes');
      container.innerHTML = '';

      // ===========================================================
      // COSTELLAZIONE A 3 RAMI: OGNI VALUTA PARTE DA UN'ABILITÀ BASE
      //   PT VITTORIA -> PALLINE INIZIALI
      //   SIGILLI     -> DECRETO REALE
      //   SOLDI       -> RAMPE (e FIONDE)
      // ===========================================================
      const STAGE_W = 1120;
      const STAGE_H = 880;
      const CX = 560;
      const CY = 390;
      const NODE_HALF = 36;
      const COL_DX = 92;
      const ROW_DY = 88;

      const stage = document.getElementById('tree-zoom-stage');
      if (stage) {
        stage.style.width = `${STAGE_W}px`;
        stage.style.height = `${STAGE_H}px`;
      }
      container.style.position = 'relative';
      container.style.display = 'block';
      container.style.width = `${STAGE_W}px`;
      container.style.height = `${STAGE_H}px`;
      container.style.padding = '0';

      const wrap = document.createElement('div');
      wrap.className = 'absolute inset-0';
      container.appendChild(wrap);

      const vTree = ensureVictoryTree();

      const placeNode = (id, x, y, extra = '') => {
        const el = createSkillNodeElement(id, extra);
        el.style.position = 'absolute';
        el.style.width = '72px';
        el.style.height = '72px';
        el.style.left = `${Math.round(x - NODE_HALF)}px`;
        el.style.top = `${Math.round(y - NODE_HALF)}px`;
        el.style.zIndex = '2';
        wrap.appendChild(el);
      };

      const addLabel = (text, x, y, colorClass) => {
        const lbl = document.createElement('div');
        lbl.className = `absolute pointer-events-none font-pixel text-[11px] tracking-[0.25em] ${colorClass}`;
        lbl.style.left = `${x}px`;
        lbl.style.top = `${y}px`;
        lbl.style.transform = 'translateX(-50%)';
        lbl.textContent = text;
        wrap.appendChild(lbl);
      };

      // Nucleo centrale decorativo
      const hub = document.createElement('div');
      hub.className = 'absolute pointer-events-none';
      hub.style.left = `${CX - 86}px`;
      hub.style.top = `${CY - 86}px`;
      hub.style.width = '172px';
      hub.style.height = '172px';
      hub.innerHTML = `
        <div class="absolute inset-0 rounded-full border border-[#3a352d]"></div>
        <div class="absolute inset-[18px] rounded-full border border-[#2e2a24]"></div>
        <div class="absolute inset-[42px] rounded-full border border-dashed border-[#4a4339]"></div>
        <div class="absolute inset-0 flex items-center justify-center">
          <span class="font-pixel text-[10px] tracking-[0.3em] text-[#8a8275]">NUCLEO</span>
        </div>`;
      wrap.appendChild(hub);

      // ---- RAMO PUNTI VITTORIA (a sinistra) ----
      addLabel('PT VITTORIA', CX - 260, 120, 'text-[#9aa7b4]');
      vTree.tiers.forEach((tierIds, tIdx) => {
        const visibleIds = tierIds.filter((id) => isSkillVisible(id));
        if (visibleIds.length === 0) return;
        const x = CX - 150 - tIdx * COL_DX;
        const totalH = (visibleIds.length - 1) * ROW_DY;
        visibleIds.forEach((id, i) => {
          const extra = (tIdx === 0 && visibleIds.length === 1) ? 'ring-2 ring-[#b9b1a4]/40' : '';
          placeNode(id, x, CY - totalH / 2 + i * ROW_DY, extra);
        });
      });

      // ---- RAMO SIGILLI (a destra) ----
      addLabel('SIGILLI ◆', CX + 260, 120, 'text-[#b0a17e]');
      const sealTiers = [
        ['greenOrbsUnlock', 'royalMultiplier'],
        ['greenPowerMastery', 'greenMultiball', 'luckyBallCrown', 'multiballEcho'],
        ['giantGreenBall', 'cosmicOrbit', 'dragonBreath', 'phoenixRebirth'],
        ['perfectTiming'],
        ['freezeBall']
      ];
      sealTiers.forEach((ids, tIdx) => {
        const visibleIds = ids.filter((id) => isSkillVisible(id));
        if (visibleIds.length === 0) return;
        const x = CX + 150 + tIdx * COL_DX;
        const totalH = (visibleIds.length - 1) * ROW_DY;
        visibleIds.forEach((id, i) => {
          const extra = (tIdx === 0 && id === 'royalMultiplier') ? 'ring-2 ring-[#b0a17e]/40' : '';
          placeNode(id, x, CY - totalH / 2 + i * ROW_DY, extra);
        });
      });

      // ---- RAMO SOLDI (in basso) ----
      addLabel('SOLDI $', CX, CY + 122, 'text-[#8fa89a]');
      const cashTiers = [
        ['rampUnlock', 'slingshotUnlock', 'spinnerGears'],
        ['extraBumpers', 'undeadResurrection', 'ironBall'],
        ['heavyCaliber', 'goldenBailout'],
        ['laserDisabler']
      ];
      cashTiers.forEach((ids, tIdx) => {
        const visibleIds = ids.filter((id) => isSkillVisible(id));
        if (visibleIds.length === 0) return;
        const y = CY + 170 + tIdx * 92;
        const totalW = (visibleIds.length - 1) * 118;
        visibleIds.forEach((id, i) => {
          const isBase = tIdx === 0 && id === 'rampUnlock';
          placeNode(id, CX - totalW / 2 + i * 118, y, isBase ? 'ring-2 ring-[#8fa89a]/40' : '');
        });
      });

      updateTreeActionButtons();
      requestAnimationFrame(() => {
        drawTreeConnections();
        // Evidenzia il nodo selezionato con freccette / gamepad
        if (gameState.phase === 'SKILL_TREE' && navScope === 'skill') initNavFocus();
      });
    }

    function openSkillTree(advanceAfter = true) {
      gameState.phase = 'SKILL_TREE';
      navScope = 'skill';
      clearPendingSkillSelections();
      audio.playCarriageReturn();
      document.getElementById('modal-round-summary').classList.add('hidden');

      const nextBtn = document.getElementById('btn-next-round');
      if (advanceAfter) {
        nextBtn.dataset.mode = 'advance';
        nextBtn.textContent = 'PROSSIMO BOSS ▶';
        const diffCfg = getActiveDifficultyConfig();
        const nextAnte = (diffCfg.onlyFinalBosses || gameState.manche >= 3) ? gameState.ante + 1 : gameState.ante;
        const nextManche = diffCfg.onlyFinalBosses ? 3 : (gameState.manche < 3 ? gameState.manche + 1 : 1);
        const nextEnc = getCurrentEncounter(nextAnte, nextManche);
        document.getElementById('next-boss-name').textContent = tr('BOSS {0}: {1}', nextEnc.roman, tr(nextEnc.name));
        document.getElementById('next-boss-target').textContent = nextEnc.target.toLocaleString('it-IT');
      } else {
        nextBtn.dataset.mode = 'resume';
        nextBtn.textContent = 'TORNA AL TAVOLO ▶';
        const currEnc = getCurrentEncounter();
        document.getElementById('next-boss-name').textContent = tr('BOSS {0}: {1}', currEnc.roman, tr(currEnc.name));
        document.getElementById('next-boss-target').textContent = currEnc.target.toLocaleString('it-IT');
      }

      renderSkillTree();
      refreshBlackMarketButton();
      const firstVisible = Object.keys(SKILL_DEFINITIONS).find((id) => isSkillVisible(id)) || 'extraBalls';
      updateTreeTooltip(firstVisible);
      document.getElementById('modal-skill-tree').classList.remove('hidden');
      refreshI18n(true);
      requestAnimationFrame(() => {
        resetTreeViewport();
        drawTreeConnections();
        // Tutorial contestuale: primi PT (pallina in più) e primo Sigillo ◆.
        requestAnimationFrame(() => maybeShowSkillTutorial());
      });
    }

    /**
     * =========================================================================
     * AVVIO SCONTRO, RESET PUNTEGGIO & GESTIONE DRAIN
     * =========================================================================
     */
    function startEncounter() {
      const diffCfg = getActiveDifficultyConfig();
      if (diffCfg.onlyFinalBosses) {
        gameState.manche = 3;
      }

      const cashMultBonus = Math.floor(gameState.money / 15) * (gameState.skills.goldenBailout || 0);
      gameState.bankedScore = 0;
      gameState.chips = gameState.skills.pocketInterest > 0 ? gameState.skills.pocketInterest * 120 : 0;
      gameState.mult = 1 + (gameState.skills.royalMultiplier * 3) + cashMultBonus;
      gameState.displayedTotalScore = gameState.chips * gameState.mult;

      const formattedStart = formatCompactNum(gameState.displayedTotalScore);
      const totalEl = document.getElementById('hud-total-score');
      if (totalEl) {
        totalEl.textContent = formattedStart;
        fitTotalScoreNumber(totalEl, formattedStart);
      }
      const mobCardTotalEl = document.getElementById('mobile-card-total-score');
      if (mobCardTotalEl) mobCardTotalEl.textContent = formattedStart;

      gameState.maxBallsPerRound = 1 + (diffCfg.bonusStartBalls || 0) + gameState.skills.extraBalls;
      gameState.ballsRemaining = gameState.maxBallsPerRound;
      gameState.ballDraining = false;
      gameState.roundFinishing = false;
      gameState.finishExploded = false;
      gameState.finishTimer = 0;
      gameState.finishCamScale = 1;
      gameState.ballSaverUsedThisRound = false;
      gameState.pelletComboCounter = 0;
      gameState.totalBouncesThisRound = 0;
      gameState.activeGreenPower = null;
      gameState.skillCooldowns = {};
      extraBalls = [];
      bossSpriteState.angerTimer = 0;
      bossSpriteState.time = 0;

      const enc = getCurrentEncounter();

      const activeGimmicks = (enc.gimmicks && enc.gimmicks.length)
        ? enc.gimmicks
        : (enc.gimmick ? [enc.gimmick] : []);

      // Applica i gimmick dello scontro (in Difficile l'ultima Ante ne ha DUE)
      gameState.disabledSkillId = null;
      gameState.gimmickBallStolen = false;
      gameState.gamblerRemoved = [];
      if (activeGimmicks.length > 0) {
        if (activeGimmicks.some((g) => g.id === 'GAMBLER')) {
          gameState.gamblerRemoved = pickGamblerRemovals(enc.ante, Math.floor(Math.random() * GAMBLER_PAIRS.length));
        }
        if (activeGimmicks.some((g) => g.disableSkill)) {
          // Si può rubare qualsiasi abilità attivabile/reattiva che il giocatore possiede,
          // così il boss riesce quasi sempre a togliere qualcosa e a dirci COSA.
          const candidates = [
            'slingshotOverdrive', 'rampMastery', 'tunnelEcho', 'bumperPower',
            'flipperFrenzy', 'chainSpark', 'dragonBreath', 'cosmicOrbit',
            'giantGreenBall', 'greenMultiball', 'multiballEcho', 'pelletSynergy', 'goldenMultiplier'
          ].filter((id) => (gameState.skills[id] || 0) > 0);
          if (candidates.length > 0) {
            gameState.disabledSkillId = candidates[Math.floor(Math.random() * candidates.length)];
          }
        }
        const totalBallCost = activeGimmicks.reduce((sum, g) => sum + (g.ballCost || 0), 0);
        if (totalBallCost > 0) {
          const ballsBefore = gameState.ballsRemaining;
          gameState.ballsRemaining = Math.max(1, ballsBefore - totalBallCost);
          gameState.gimmickBallStolen = gameState.ballsRemaining < ballsBefore;
        }
        // Un banner per ogni malus attivo, scaglionati per poterli leggere
        activeGimmicks.forEach((g, idx) => {
          const gimmickText = describeGimmick(g);
          // Le rimozioni (abilità disattivata / oggetti rubati / pallina rubata)
          // restano più a lungo a schermo per essere lette con calma.
          const isRemoval = ['TALENT_THIEF', 'GAMBLER', 'BALL_THIEF'].includes(g.id);
          setTimeout(() => showBanner(`${tr(g.name)}: ${gimmickText}`, isRemoval ? 3400 : 1900), 650 + idx * 2100);
        });
      }

      // Prepara l'eventuale minigioco retrò del Boss III
      initBossMinigame(enc);

      if (enc.isFinalBoss) {
        gameState.activeCurse = activeGimmicks[0] || null;
        gameState.activeCurse2 = activeGimmicks[1] || null;
        audio.setBossMusicMode(true);
        buildBumpers();
        rebuildTableObstacles();
        initCollectibles();
        resetBallToPlunger();
        updateHUD();
        captureLastShotSnapshot();
        triggerFinalBossIntro(enc);
        return;
      } else {
        gameState.activeCurse = null;
        gameState.activeCurse2 = null;
        audio.setBossMusicMode(false);
        showBanner(tr('BOSS {0}: {1}', enc.roman, tr(enc.name)));
      }

      buildBumpers();
      rebuildTableObstacles();
      initCollectibles();
      resetBallToPlunger();
      gameState.phase = 'PLAYING';
      updateHUD();
      captureLastShotSnapshot();
    }

    function triggerFinalBossIntro(enc) {
      gameState.phase = 'BOSS_INTRO';
      const modal = document.getElementById('modal-final-boss-intro');
      const card = document.getElementById('final-boss-intro-card');
      const crackSvg = modal ? modal.querySelector('.boss-crack-overlay') : null;
      if (!modal || !card) {
        gameState.phase = 'PLAYING';
        return;
      }

      document.getElementById('fbi-ante-label').textContent = `ANTE ${enc.anteRoman}`;
      document.getElementById('fbi-boss-name').textContent = tr(enc.name);
      document.getElementById('fbi-target-score').textContent = enc.target.toLocaleString('it-IT');
      const introCurseList = [gameState.activeCurse, gameState.activeCurse2].filter(Boolean);
      document.getElementById('fbi-curse-name').textContent = introCurseList.length
        ? introCurseList.map((c) => tr(c.name)).join(' + ')
        : tr('MALEDIZIONE OSCURA');
      document.getElementById('fbi-curse-desc').textContent = introCurseList.length
        ? introCurseList.map((c) => `${tr(c.name)}: ${tr(c.desc)}`).join('  ·  ')
        : tr('Il Boss Finale scatena tutta la sua furia!');

      // Riavvia animazione di schianto sul tavolo e crepa sullo sfondo
      card.classList.remove('boss-slam-card');
      void card.offsetWidth;
      card.classList.add('boss-slam-card');

      const stickerEls = card.querySelectorAll('.boss-sticker-slam');
      stickerEls.forEach((el) => {
        el.classList.remove('boss-sticker-slam');
        void el.offsetWidth;
        el.classList.add('boss-sticker-slam');
      });

      if (crackSvg) {
        crackSvg.classList.remove('boss-crack-overlay');
        void crackSvg.offsetWidth;
        crackSvg.classList.add('boss-crack-overlay');
      }

      modal.classList.remove('hidden');
      refreshI18n(true);
      audio.playFinalBossGuitarRiff();
      spawnShockwave(212, 240, '#ef4444', 120);
      spawnParticles(212, 240, '#fde047', 28);
      spawnParticles(212, 240, '#ef4444', 28);

      // Colpi di basso forte sincronizzati a tempo con l'aggancio di ogni rettangolo
      const beatHits = [
        { delay: 240, freq: 55.00, cx: 212, cy: 135, color: '#fca5a5' },
        { delay: 480, freq: 61.74, cx: 212, cy: 235, color: '#fde047' },
        { delay: 720, freq: 65.41, cx: 212, cy: 335, color: '#ef4444' },
        { delay: 960, freq: 73.42, cx: 212, cy: 435, color: '#fde047' }
      ];

      beatHits.forEach((hit) => {
        setTimeout(() => {
          if (gameState.phase !== 'BOSS_INTRO') return;
          audio.playHeavyBassHit(hit.freq);
          audio.playMechanicalClick(1.15);
          spawnShockwave(hit.cx, hit.cy, hit.color, 64);
          spawnParticles(hit.cx, hit.cy, hit.color, 14);
        }, hit.delay);
      });
    }

    function dismissFinalBossIntro() {
      const modal = document.getElementById('modal-final-boss-intro');
      if (modal) modal.classList.add('hidden');
      if (gameState.phase === 'BOSS_INTRO') {
        gameState.phase = 'PLAYING';
        const enc = getCurrentEncounter();
        showBanner(tr('BOSS FINALE {0}: {1}!', enc.roman, tr(enc.name)));
        updateHUD();
      }
    }

    /**
     * =========================================================================
     * TUTORIAL INTERATTIVO PER NUOVI UTENTI (SENZA BEST SCORE)
     * =========================================================================
     */
    const tutorialState = {
      active: false,
      stepIndex: 0,
      steps: []
    };

    function getTutorialSteps() {
      const isMobile = window.innerWidth < 768;
      return [
        {
          title: '1. IL TAVOLO DA FLIPPER',
          body: 'Tieni premuto SPAZIO (o tocca a destra su telefono) per caricare la molla e lanciare la pallina. Usa le palette con ← / → (o tocca sinistra/destra) per colpirla e raccogliere sfere!',
          getTargetEl: () => document.getElementById('pinball-canvas'),
          preferredSide: 'left'
        },
        {
          title: '2. CHI DEVI BATTERE',
          body: 'Questo è il Boss attuale con il suo OBIETTIVO di punti. Ogni Ante ha 3 Boss (I, II e III). Quando raggiungi i punti richiesti vinci il round e ottieni Punti Vittoria!',
          getTargetEl: () => document.getElementById('boss-card'),
          preferredSide: 'right'
        },
        {
          title: '3. PUNTI X MOLTIPLICATORE',
          body: 'Colpendo funghi, rampe e sfere accumuli PUNTI (blu) e aumenti il MOLTIPLICATORE (rosso). Quando la pallina cade nel drain, PUNTI × MOLT vengono incassati nel Punteggio Totale! Attenzione: a 100x Molt la pallina si surriscalda e si fonde — con l\'abilità NUCLEO INCANDESCENTE la fusione diventa una detonazione che regala punti.',
          getTargetEl: () => document.getElementById(isMobile ? 'mobile-hud-bar' : 'formula-hud-row'),
          preferredSide: isMobile ? 'bottom' : 'right'
        },
        {
          title: '4. L\'ALBERO DELLE ABILITÀ',
          body: 'Cliccando su ABILITÀ (o alla fine di ogni Boss) apri la Costellazione: qui compri potenziamenti usando Punti Vittoria, Soldi ($) raccolti sul tavolo e Sigilli (◆) dei Boss finali!',
          getTargetEl: () => document.getElementById('btn-open-tree-hud'),
          preferredSide: isMobile ? 'top' : 'right'
        },
        {
          title: '5. COMANDI GAMEPAD',
          body: 'Con un controller collegato: LT/LB o D-Pad SINISTRA per la paletta sinistra, RT/RB o D-Pad DESTRA per la destra, A per caricare e lanciare la pallina (e per il TEMPO PERFETTO), START per la pausa. Nei menu usa D-Pad SU/GIU e A per confermare.',
          getTargetEl: () => document.getElementById('pinball-canvas'),
          preferredSide: 'left'
        },
        {
          title: '6. TUTTO PRONTO!',
          body: 'Non perdere tutte le palline prima di raggiungere l\'obiettivo del Boss. Clicca su INIZIA PARTITA e buona fortuna!',
          getTargetEl: () => document.getElementById('pinball-canvas'),
          preferredSide: 'left',
          isLast: true
        }
      ];
    }

    function positionTutorialOverlay() {
      if (!tutorialState.active) return;
      const step = tutorialState.steps[tutorialState.stepIndex];
      if (!step) return;

      const targetEl = step.getTargetEl();
      const hole = document.getElementById('tutorial-hole');
      const holeBorder = document.getElementById('tutorial-hole-border');
      const card = document.getElementById('tutorial-card');
      if (!targetEl || !hole || !holeBorder || !card) return;

      const rect = targetEl.getBoundingClientRect();
      const pad = 6;
      const hx = Math.max(4, rect.left - pad);
      const hy = Math.max(4, rect.top - pad);
      const hw = Math.min(window.innerWidth - hx - 4, rect.width + pad * 2);
      const hh = Math.min(window.innerHeight - hy - 4, rect.height + pad * 2);

      hole.setAttribute('x', hx);
      hole.setAttribute('y', hy);
      hole.setAttribute('width', Math.max(0, hw));
      hole.setAttribute('height', Math.max(0, hh));

      holeBorder.setAttribute('x', hx);
      holeBorder.setAttribute('y', hy);
      holeBorder.setAttribute('width', Math.max(0, hw));
      holeBorder.setAttribute('height', Math.max(0, hh));

      const cardRect = card.getBoundingClientRect();
      const cw = cardRect.width || 330;
      const ch = cardRect.height || 210;
      const margin = 14;
      let cx = 20;
      let cy = 20;

      if (step.preferredSide === 'right' && hx + hw + cw + margin < window.innerWidth) {
        cx = hx + hw + margin;
        cy = Math.max(12, Math.min(window.innerHeight - ch - 12, hy + hh / 2 - ch / 2));
      } else if (step.preferredSide === 'left' && hx - cw - margin > 8) {
        cx = hx - cw - margin;
        cy = Math.max(12, Math.min(window.innerHeight - ch - 12, hy + hh / 2 - ch / 2));
      } else if (hy + hh + ch + margin < window.innerHeight) {
        cx = Math.max(12, Math.min(window.innerWidth - cw - 12, hx + hw / 2 - cw / 2));
        cy = hy + hh + margin;
      } else {
        cx = Math.max(12, Math.min(window.innerWidth - cw - 12, hx + hw / 2 - cw / 2));
        cy = Math.max(12, hy - ch - margin);
      }

      card.style.left = `${Math.round(cx)}px`;
      card.style.top = `${Math.round(cy)}px`;
    }

    function renderTutorialStep() {
      const step = tutorialState.steps[tutorialState.stepIndex];
      if (!step) {
        closeTutorial();
        return;
      }

      document.getElementById('tutorial-step-badge').textContent = tr('GUIDA {0} / {1}', tutorialState.stepIndex + 1, tutorialState.steps.length);
      document.getElementById('tutorial-title').textContent = tr(step.title);
      document.getElementById('tutorial-body').textContent = tr(step.body);
      document.getElementById('btn-tutorial-next').textContent = step.isLast ? tr('INIZIA PARTITA') : tr('AVANTI');

      refreshI18n(true);
      requestAnimationFrame(positionTutorialOverlay);
    }

    function startNewPlayerTutorial() {
      tutorialState.steps = getTutorialSteps();
      tutorialState.stepIndex = 0;
      tutorialState.active = true;
      gameState.phase = 'TUTORIAL';
      document.getElementById('tutorial-overlay').classList.remove('hidden');
      renderTutorialStep();
    }

    function closeTutorial() {
      tutorialState.active = false;
      document.getElementById('tutorial-overlay').classList.add('hidden');
      if (gameState.phase === 'TUTORIAL') {
        gameState.phase = 'PLAYING';
      }
    }

    /**
     * =========================================================================
     * TUTORIAL CONTESTUALE DELLA COSTELLAZIONE DELLE ABILITÀ
     *  - Primi Punti Vittoria   -> evidenzia PALLINE INIZIALI (pallina in più)
     *  - Primo Sigillo ◆ vinto  -> evidenzia le abilità acquistabili col Sigillo
     * Ogni suggerimento viene mostrato una sola volta e poi salvato in locale.
     * =========================================================================
     */
    const SKILL_TUTORIAL_KEY = 'pinball_skill_tutorial_v2';
    const SKILL_TUT_STATE = { active: false, current: null, queue: [] };
    const SKILL_TUT_SVG_NS = 'http://www.w3.org/2000/svg';

    function loadSkillTutorialFlags() {
      try {
        const raw = localStorage.getItem(SKILL_TUTORIAL_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch (e) {
        return {};
      }
    }

    function markSkillTutorialSeen(key) {
      if (!key) return;
      try {
        const flags = loadSkillTutorialFlags();
        flags[key] = 1;
        localStorage.setItem(SKILL_TUTORIAL_KEY, JSON.stringify(flags));
      } catch (e) {}
    }

    function querySkillTutorialNode(skillId) {
      const container = document.getElementById('skill-tree-nodes');
      if (!container) return null;
      return container.querySelector(`[data-skill-id="${skillId}"]`);
    }

    function getAffordableCrownSkillIds() {
      const totals = getPendingTotals();
      return Object.keys(SKILL_DEFINITIONS).filter((id) => {
        const def = SKILL_DEFINITIONS[id];
        if (!def || def.currency !== 'crown') return false;
        if (!isSkillVisible(id)) return false;
        const lvl = getEffectiveSkillLevel(id);
        if (lvl >= def.maxLevel) return false;
        return totals.availCrowns >= def.costs[lvl];
      });
    }

    function buildSkillTutorialSteps() {
      const flags = loadSkillTutorialFlags();
      const steps = [];
      const totals = getPendingTotals();

      // 1) Primi Punti Vittoria sufficienti per la pallina in più (radice del ramo PT).
      const extraDef = SKILL_DEFINITIONS.extraBalls;
      const extraLvl = getEffectiveSkillLevel('extraBalls');
      if (!flags.extraBall && extraDef && extraLvl === 0 && totals.availVictory >= extraDef.costs[0]) {
        steps.push({
          key: 'extraBall',
          title: 'LA PALLINA IN PIÙ',
          body: 'Hai abbastanza Punti Vittoria per sbloccare PALLINE INIZIALI: il nodo illuminato qui a fianco ti fa partire con una pallina in più contro ogni Boss. Selezionalo e conferma l\'acquisto con il pulsante in basso.',
          getTargets: () => [
            querySkillTutorialNode('extraBalls'),
            document.getElementById('tree-points-display')?.closest('.grit-box')
          ]
        });
      }

      // 2) Primo Sigillo ◆ vinto contro un Boss finale: evidenzia le abilità acquistabili.
      const crownIds = getAffordableCrownSkillIds();
      if (!flags.seal && crownIds.length > 0) {
        steps.push({
          key: 'seal',
          title: 'LE ABILITÀ DEI SIGILLI',
          body: 'Hai vinto il tuo primo SIGILLO ◆! Le abilità illuminate si acquistano con i Sigilli: scegline una, selezionala e conferma l\'acquisto con il pulsante in basso.',
          getTargets: () => [
            document.getElementById('tree-crowns-display')?.closest('.grit-box'),
            ...crownIds.map((id) => querySkillTutorialNode(id))
          ]
        });
      }

      // 3) Mercato Nero (solo MEDIA/DIFFICILE): spiega le due funzioni del mercato
      //    direttamente nell'albero abilità, evidenziando il pulsante d'ingresso.
      const bmFlags = loadBmTutorialFlags();
      if (isBlackMarketAvailable() && !bmFlags.button) {
        steps.push({
          key: 'blackMarket',
          badge: 'MERCATO NERO',
          title: 'IL MERCATO NERO',
          body: 'Qui puoi fare due cose: comprare SIGILLI ◆ a $50 l\'uno oppure usare i soldi per portare al LIVELLO MASSIMO le abilità che possiedi. Premi MERCATO NERO per entrare.',
          getTargets: () => [document.getElementById('btn-open-black-market')],
          onSeen: () => {
            markBmTutorialSeen('button');
            markBmIntroSeen();
          }
        });
      }

      return steps.filter((step) => (step.getTargets() || []).some(Boolean));
    }

    function createSkillTutSvgRect(attrs) {
      const rect = document.createElementNS(SKILL_TUT_SVG_NS, 'rect');
      Object.keys(attrs).forEach((k) => rect.setAttribute(k, attrs[k]));
      return rect;
    }

    function positionSkillTutorialHighlights() {
      if (!SKILL_TUT_STATE.active) return;
      const step = SKILL_TUT_STATE.current;
      if (!step) return;

      const maskHoles = document.getElementById('skill-tutorial-mask-holes');
      const rings = document.getElementById('skill-tutorial-rings');
      const card = document.getElementById('skill-tutorial-card');
      if (!maskHoles || !rings || !card) return;

      maskHoles.innerHTML = '';
      rings.innerHTML = '';

      const pad = 8;
      let union = null;
      (step.getTargets() || []).forEach((el) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;
        const x = Math.max(2, r.left - pad);
        const y = Math.max(2, r.top - pad);
        const w = Math.min(window.innerWidth - x - 2, r.width + pad * 2);
        const h = Math.min(window.innerHeight - y - 2, r.height + pad * 2);
        if (w <= 0 || h <= 0) return;

        maskHoles.appendChild(createSkillTutSvgRect({ x, y, width: w, height: h, rx: 8, fill: 'black' }));
        rings.appendChild(createSkillTutSvgRect({
          x, y, width: w, height: h, rx: 8,
          fill: 'none', stroke: '#fde047', 'stroke-width': 3, class: 'skill-tut-ring'
        }));

        if (!union) {
          union = { left: x, top: y, right: x + w, bottom: y + h };
        } else {
          union.left = Math.min(union.left, x);
          union.top = Math.min(union.top, y);
          union.right = Math.max(union.right, x + w);
          union.bottom = Math.max(union.bottom, y + h);
        }
      });

      if (!union) return;

      const cw = card.offsetWidth || 340;
      const ch = card.offsetHeight || 200;
      const margin = 18;
      let cx = union.left + (union.right - union.left) / 2 - cw / 2;
      let cy;
      if (union.bottom + margin + ch <= window.innerHeight - 8) {
        cy = union.bottom + margin;
      } else if (union.top - margin - ch >= 8) {
        cy = union.top - margin - ch;
      } else {
        cy = Math.max(8, (window.innerHeight - ch) / 2);
      }
      cx = Math.max(8, Math.min(window.innerWidth - cw - 8, cx));
      card.style.left = `${Math.round(cx)}px`;
      card.style.top = `${Math.round(cy)}px`;
    }

    function showSkillTutorialStep() {
      const step = SKILL_TUT_STATE.queue.shift();
      if (!step) {
        dismissSkillTutorial(false);
        return;
      }
      SKILL_TUT_STATE.current = step;
      SKILL_TUT_STATE.active = true;

      const overlay = document.getElementById('skill-tutorial-overlay');
      const titleEl = document.getElementById('skill-tutorial-title');
      const bodyEl = document.getElementById('skill-tutorial-body');
      const badgeEl = document.getElementById('skill-tutorial-badge');
      if (!overlay || !titleEl || !bodyEl) return;

      if (badgeEl) badgeEl.textContent = tr(step.badge || 'CONSIGLIO');
      titleEl.textContent = tr(step.title);
      bodyEl.textContent = tr(step.body);
      overlay.classList.remove('hidden');
      refreshI18n(true);

      positionSkillTutorialHighlights();
      requestAnimationFrame(positionSkillTutorialHighlights);
    }

    function markSkillTutorialStepSeen(step) {
      if (!step) return;
      markSkillTutorialSeen(step.key);
      if (typeof step.onSeen === 'function') {
        try { step.onSeen(); } catch (e) {}
      }
    }

    function advanceSkillTutorial() {
      const step = SKILL_TUT_STATE.current;
      markSkillTutorialStepSeen(step);
      if (SKILL_TUT_STATE.queue.length > 0) {
        showSkillTutorialStep();
      } else {
        dismissSkillTutorial(false);
      }
    }

    function dismissSkillTutorial(markQueued = true) {
      if (markQueued) {
        markSkillTutorialStepSeen(SKILL_TUT_STATE.current);
        SKILL_TUT_STATE.queue.forEach((s) => markSkillTutorialStepSeen(s));
      }
      SKILL_TUT_STATE.current = null;
      SKILL_TUT_STATE.queue = [];
      SKILL_TUT_STATE.active = false;

      document.getElementById('skill-tutorial-overlay')?.classList.add('hidden');
      const maskHoles = document.getElementById('skill-tutorial-mask-holes');
      const rings = document.getElementById('skill-tutorial-rings');
      if (maskHoles) maskHoles.innerHTML = '';
      if (rings) rings.innerHTML = '';
    }

    function maybeShowSkillTutorial() {
      if (SKILL_TUT_STATE.active) return;
      if (gameState.phase !== 'SKILL_TREE') return;
      const steps = buildSkillTutorialSteps();
      if (steps.length === 0) return;
      SKILL_TUT_STATE.queue = steps;
      showSkillTutorialStep();
    }

    /**
     * Tutorial una-tantum nel menu: dopo la prima run in FACILE si sblocca MEDIA
     * e, con essa, il Mercato Nero (disponibile solo in MEDIA e DIFFICILE).
     */
    function buildMediumUnlockTutorialStep() {
      if (!hasPendingMediumUnlockTutorial()) return null;
      const mediumBtn = document.getElementById('btn-diff-medium');
      if (!mediumBtn || mediumBtn.disabled) return null;
      return {
        key: 'mediumUnlock',
        badge: 'NUOVA DIFFICOLTÀ',
        title: 'DIFFICOLTÀ MEDIA SBLOCCATA',
        body: 'Hai completato una partita in FACILE! Ora puoi scegliere MEDIA (o DIFFICILE). In queste difficoltà si sblocca anche il MERCATO NERO: compra Sigilli ◆ a $50 oppure massimizza con i soldi le abilità che possiedi.',
        getTargets: () => [
          document.getElementById('btn-diff-medium'),
          document.getElementById('btn-diff-medium')?.closest('.grit-box')
        ],
        onSeen: () => {
          clearMediumUnlockTutorialPending();
          // Il Mercato Nero è appena stato spiegato: evita il popup ripetuto a inizio run.
          markBmIntroSeen();
          renderDifficultySelectorUI();
        }
      };
    }

    function maybeShowMenuUnlockTutorial() {
      if (SKILL_TUT_STATE.active) return;
      const overlayMenu = document.getElementById('modal-overlay');
      const mainMenu = document.getElementById('main-menu-view');
      if (!overlayMenu || overlayMenu.classList.contains('hidden')) return;
      if (!mainMenu || mainMenu.classList.contains('hidden')) return;
      const step = buildMediumUnlockTutorialStep();
      if (!step) return;
      SKILL_TUT_STATE.queue = [step];
      showSkillTutorialStep();
    }

    /**
     * Seconda tappa del tutorial Mercato Nero: appena il pannello interno è visibile
     * spiega le due cose che si possono fare (comprare un Sigillo ◆ / maxare le abilità).
     */
    function buildBlackMarketPanelTutorialStep() {
      const flags = loadBmTutorialFlags();
      if (flags.panel) return null;
      const sealBtn = document.getElementById('bm-buy-seal');
      const offersEl = document.getElementById('bm-offers');
      if (!sealBtn || !offersEl) return null;
      return {
        key: 'bmPanel',
        badge: 'MERCATO NERO',
        title: 'COMPRA E POTENZIA',
        body: 'In alto compri un SIGILLO ◆ per $50. Le tre offerte al centro portano al LIVELLO MASSIMO un\'abilità che possiedi (a $40 per ogni livello mancante). In basso vedi i tuoi Soldi e Sigilli.',
        getTargets: () => [
          document.getElementById('bm-buy-seal'),
          document.getElementById('bm-offers'),
          document.getElementById('bm-wallet')
        ],
        onSeen: () => markBmTutorialSeen('panel')
      };
    }

    function maybeShowBlackMarketPanelTutorial() {
      if (SKILL_TUT_STATE.active) return;
      const modal = document.getElementById('modal-black-market');
      if (!modal || modal.classList.contains('hidden')) return;
      const step = buildBlackMarketPanelTutorialStep();
      if (!step) return;
      SKILL_TUT_STATE.queue = [step];
      showSkillTutorialStep();
    }

    function startNewRun() {
      requestAutoFullscreen();
      hideBossTaunt();
      hideBossMockScene();
      bossBadgeTalkActive = false;
      clearTimeout(bossBadgeTalkTimer);
      const pbBeforeRun = loadPersonalBestData();
      const isNewUserWithoutBestScore = pbBeforeRun.bestScore <= 0;

      // Usa la difficoltà SELEZIONATA nel menu (non quella vecchia di gameState)
      gameState.difficulty = DIFFICULTY_CONFIG[difficultyProgress.selected] ? difficultyProgress.selected : 'easy';
      const diffCfg = getActiveDifficultyConfig();
      gameState.endlessMode = false;
      gameState.ante = 1;
      gameState.manche = diffCfg.onlyFinalBosses ? 3 : 1;
      gameState.upgradePoints = 0;
      gameState.crowns = 0;
      gameState.money = 0;
      gameState.spheresCollectedRun = 0;
      gameState.maxBallsPerRound = 1 + (diffCfg.bonusStartBalls || 0);
      gameState.skipBossUnlocked = false;
      gameState.skipBossUsedThisRun = false;
      gameState.phoenixUsedThisRun = false;
      gameState.skillCooldowns = {};
      newlyDiscoveredSkills.clear();
      // Ogni nuova run riparte con estrazioni fresche delle gimmick dei boss
      gimmickPickCache.clear();
      extraBalls = [];
      Object.keys(gameState.skills).forEach((k) => {
        gameState.skills[k] = 0;
      });
      generateRandomizedVictoryTree();

      document.getElementById('modal-overlay').classList.add('hidden');
      document.getElementById('modal-round-summary').classList.add('hidden');
      document.getElementById('modal-skill-tree').classList.add('hidden');
      document.getElementById('modal-pause').classList.add('hidden');
      document.getElementById('modal-ante-victory').classList.add('hidden');
      document.getElementById('new-record-badge').classList.add('hidden');

      audio.init();
      audio.setPausedMute(false);
      audio.playCarriageReturn();
      resizeCanvas();
      startEncounter();

      if (isNewUserWithoutBestScore) {
        startNewPlayerTutorial();
      } else if ((gameState.difficulty === 'medium' || gameState.difficulty === 'hard') && !bmIntroSeen()) {
        // Prima run in difficoltà Media/Difficile: spiega il Mercato Nero
        setTimeout(() => {
          if (gameState.phase === 'PLAYING') showBmIntro();
        }, 900);
      }
    }

    function handleBallDrain(customBanner = null) {
      if (gameState.ballDraining || gameState.roundFinishing || gameState.phase !== 'PLAYING') return;
      gameState.ballDraining = true;
      gameState.activeGreenPower = null;
      setGiantBallState(false);
      extraBalls = [];
      if (!customBanner) {
        audio.playDrain();
      } else {
        showBanner(customBanner);
      }

      const lastShotGain = bankCurrentShotScore();
      const enc = getCurrentEncounter();
      const totalScore = getLiveRoundTotal();

      if (totalScore >= enc.target) {
        setTimeout(() => {
          if (gameState.phase !== 'PLAYING') return;
          gameState.ballDraining = false;
          openRoundSummary(enc, totalScore, lastShotGain, false);
        }, 550);
        return;
      }

      const saverLvl = gameState.skills.ballSaver;
      const saverChance = [0, 0.15, 0.60][Math.min(saverLvl, 2)] || 0;
      if (saverLvl >= 1 && !gameState.ballSaverUsedThisRound) {
        // Un solo tentativo di salvataggio per Boss, con probabilità in base al livello
        gameState.ballSaverUsedThisRound = true;
        if (Math.random() >= saverChance) {
          // tentativo fallito: si prosegue con il drain normale
        } else {
          audio.playAngelicSave();
          spawnShockwave(212, 620, '#fef08a', 68);
          spawnParticles(212, 620, '#fef08a', 20);
          spawnParticles(212, 620, '#93c5fd', 16);
          showBanner('SALVA PALLINA ATTIVATO!');
          setTimeout(() => {
            if (gameState.phase !== 'PLAYING') return;
            gameState.ballDraining = false;
            resetBallToPlunger();
            updateHUD();
          }, 650);
          return;
        }
      }

      // Controllo Resurrezione Spettrale (acquistabile con soldi $)
      const undeadLvl = gameState.skills.undeadResurrection || 0;
      const undeadChance = [0, 0.15, 0.35, 0.60][undeadLvl] || 0;
      if (undeadLvl >= 1 && Math.random() < undeadChance) {
        audio.playHalloweenResurrection();
        showBanner('RISORTA DAI MORTI!');
        setTimeout(() => {
          if (gameState.phase !== 'PLAYING') return;
          gameState.ballDraining = false;
          ball.x = 212 + (Math.random() - 0.5) * 44;
          ball.y = 66;
          ball.vx = (Math.random() - 0.5) * 150;
          ball.vy = 135;
          ball.inLane = false;
          ball.waitingOnPlunger = false;
          ball.inTunnel = false;
          ball.onRamp = false;
          ball.undeadActive = true;
          ballTrail = [];

          spawnShockwave(ball.x, ball.y, '#a855f7', 52);
          spawnParticles(ball.x, ball.y, '#c084fc', 20);
          spawnParticles(ball.x, ball.y, '#34d399', 12);
          spawnFloatingText(ball.x, ball.y + 18, 'RISORTA!', '#c084fc');
          addMult(2, ball.x, ball.y - 6, '#c084fc');
          updateHUD();
        }, 420);
        return;
      }

      gameState.ballsRemaining = Math.max(0, gameState.ballsRemaining - 1);
      updateHUD();

      // La derisione in partita è un'esclusiva del BOSS 3 (finale)
      if (gameState.ballsRemaining > 0 && enc.isFinalBoss) {
        bossMockBadDrain(totalScore, enc.target);
      }

      setTimeout(() => {
        if (gameState.phase !== 'PLAYING') return;
        gameState.ballDraining = false;
        if (gameState.ballsRemaining > 0) {
          showBanner(`PALLINE RIMASTE: ${gameState.ballsRemaining}`);
          resetBallToPlunger();
          updateHUD();
        } else {
          // Controllo Rinascita della Fenice
          const phxLvl = gameState.skills.phoenixRebirth;
          const thresholdPct = phxLvl === 1 ? 0.65 : 0.45;
          if (phxLvl >= 1 && !gameState.phoenixUsedThisRun && totalScore >= enc.target * thresholdPct) {
            gameState.phoenixUsedThisRun = true;
            gameState.ballsRemaining = 1;
            addMult(3, 212, 320, '#f97316');
            showBanner('RINASCITA DELLA FENICE! +1 PALLA');
            resetBallToPlunger();
            updateHUD();
            return;
          }
          triggerGameOver();
        }
      }, 650);
    }

    function triggerGameOver() {
      gameState.phase = 'GAMEOVER';
      audio.setBossMusicMode(false);
      clearSavedRun();
      const enc = getCurrentEncounter();
      const totalScore = getLiveRoundTotal();
      const rec = recordRunEnd(totalScore, enc);

      // Prepara la schermata di Game Over ma tienila nascosta: prima il boss ci deride
      document.getElementById('overlay-subtitle').textContent = 'PALLINE ESAURITE // SCONFITTA';
      document.getElementById('overlay-title').textContent = 'GAME OVER';
      document.getElementById('gameover-stats').classList.remove('hidden');

      const newRecEl = document.getElementById('new-record-badge');
      if (rec.isNewRecord && totalScore > 0) {
        newRecEl.classList.remove('hidden');
      } else {
        newRecEl.classList.add('hidden');
      }

      document.getElementById('stat-killer').textContent = `ANTE ${enc.anteRoman} · BOSS ${enc.roman}`;
      document.getElementById('stat-score').textContent = fmtScore(totalScore);
      document.getElementById('stat-target').textContent = enc.target.toLocaleString('it-IT');
      document.getElementById('stat-spheres').textContent = gameState.spheresCollectedRun.toLocaleString('it-IT');
      document.getElementById('stat-economy').textContent = `$${gameState.money} · ${gameState.crowns} ◆`;

      document.getElementById('main-menu-view').classList.add('hidden');
      document.getElementById('gameover-view').classList.remove('hidden');

      const showGameoverScreen = () => {
        hideBossTaunt();
        hideBossMockScene();
        document.getElementById('modal-overlay').classList.remove('hidden');

        // Pannello classifica globale: l'utente può pubblicare il proprio record.
        if (window.PinballLeaderboard) {
          window.PinballLeaderboard.mount(document.getElementById('lb-panel-gameover'), {
            score: totalScore,
            ante: enc.ante,
            difficulty: gameState.difficulty,
            spheres: gameState.spheresCollectedRun,
            money: gameState.money,
            crowns: gameState.crowns
          });
        }

        refreshI18n(true);
      };

      if (enc.isFinalBoss) {
        // BOSS 3: zoom sul volto che ride/parla + battuta, poi il Game Over
        const taunt = BOSS_TAUNTS[Math.floor(Math.random() * BOSS_TAUNTS.length)];
        const faceFrame = showBossMockScene();
        audio.playBossLaugh();
        setTimeout(() => {
          if (gameState.phase !== 'GAMEOVER') return;
          audio.playBossGibberish(1.15);
          showBossTaunt(taunt.it, taunt.en, { big: true, duration: 3000, anchorEl: faceFrame });
        }, 650);
        setTimeout(() => {
          if (gameState.phase !== 'GAMEOVER') return;
          showGameoverScreen();
        }, 4200);
      } else {
        // BOSS 1 e 2: nessuna derisione, Game Over immediato
        showGameoverScreen();
      }
    }

    /**
     * =========================================================================
     * EFFETTI VISIVI, PARTICELLARI E NOTIFICHE
     * =========================================================================
     */
    let bannerTimeout = null;
    function showBanner(text, durationMs = 1900) {
      const banner = document.getElementById('table-banner');
      const bannerText = document.getElementById('banner-text');
      if (!banner || !bannerText) return;
      // Il testo del banner è sempre una frase fissa: la traduzione avviene qui.
      bannerText.textContent = window.i18n ? window.tr(text) : text;
      banner.classList.remove('hidden');
      clearTimeout(bannerTimeout);
      bannerTimeout = setTimeout(() => {
        banner.classList.add('hidden');
      }, durationMs);
    }

    // =====================================================================
    // VIGNETTA FUMETTO DEL BOSS: risate e battute in stile comics
    // =====================================================================
    const BOSS_TAUNTS = [
      { it: 'NON OGGI!', en: 'NOT TODAY!' },
      { it: 'MAGARI LA PROSSIMA VOLTA!', en: 'MAYBE NEXT TIME!' },
      { it: 'HAHAHAHA!', en: 'HAHAHAHA!' }
    ];

    // Battute quando fai un tiro brutto IN PARTITA: variano ogni volta
    const BOSS_DRAIN_MOCKS = [
      { it: 'CHE PATETICO!', en: 'SO PATHETIC!' },
      { it: 'HAHAHA!', en: 'HAHAHA!' },
      { it: 'È TUTTO QUI?', en: 'IS THAT ALL?' },
      { it: 'RIDICOLO!', en: 'RIDICULOUS!' },
      { it: 'CHE SCHIFO!', en: 'WHAT A SHOT!' },
      { it: 'NON OGGI!', en: 'NOT TODAY!' },
      { it: 'RIPROVA!', en: 'TRY AGAIN!' },
      { it: 'POCO IMPEGNO!', en: 'NO EFFORT!' },
      { it: 'MAGARI LA PROSSIMA VOLTA!', en: 'MAYBE NEXT TIME!' }
    ];
    let lastDrainMockIdx = -1;

    function pickDrainMock() {
      const n = BOSS_DRAIN_MOCKS.length;
      let idx = Math.floor(Math.random() * n);
      // Evita di ripetere la stessa battuta due volte di fila
      if (n > 1 && idx === lastDrainMockIdx) {
        idx = (idx + 1 + Math.floor(Math.random() * (n - 1))) % n;
      }
      lastDrainMockIdx = idx;
      return BOSS_DRAIN_MOCKS[idx];
    }
    let bossTauntHideTimer = null;
    let bossTauntBurstBuilt = false;

    function buildBossTauntBurst() {
      const outer = document.getElementById('boss-taunt-burst-outer');
      const inner = document.getElementById('boss-taunt-burst-inner');
      if (!outer || !inner) return;
      const spikes = 14;
      const cx = 100;
      const cy = 100;
      const makePts = (rSpike, rValley) => {
        const arr = [];
        const total = spikes * 2;
        for (let i = 0; i < total; i++) {
          const ang = (Math.PI * 2 * i) / total - Math.PI / 2;
          const r = (i % 2 === 0) ? rSpike : rValley;
          arr.push(`${(cx + Math.cos(ang) * r).toFixed(1)},${(cy + Math.sin(ang) * r).toFixed(1)}`);
        }
        return arr.join(' ');
      };
      outer.setAttribute('points', makePts(98, 74));
      inner.setAttribute('points', makePts(88, 66));
      bossTauntBurstBuilt = true;
    }

    /**
     * Mostra la vignetta a fumetto con una battuta del boss.
     * opts.big ingrandisce il testo, opts.duration regola quanto resta a schermo.
     */
    function showBossTaunt(it, en, opts = {}) {
      const layer = document.getElementById('boss-taunt-layer');
      const bubble = document.getElementById('boss-taunt-bubble');
      const textEl = document.getElementById('boss-taunt-text');
      if (!layer || !bubble || !textEl) return;
      if (!bossTauntBurstBuilt) buildBossTauntBurst();

      textEl.textContent = (typeof tp === 'function') ? tp(it, en) : it;
      bubble.classList.remove('boss-taunt-small', 'boss-taunt-big');
      bubble.classList.add(opts.big ? 'boss-taunt-big' : 'boss-taunt-small');

      // Misura e posiziona la vignetta VICINO al boss (badge/scheda boss o faccia zoomata)
      bubble.style.left = '0px';
      bubble.style.top = '0px';
      layer.classList.remove('hidden');
      const bw = bubble.offsetWidth;
      const bh = bubble.offsetHeight;
      const anchor = opts.anchorEl || document.getElementById('boss-card') || document.getElementById('boss-badge');
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const margin = 10;
      if (anchor) {
        const r = anchor.getBoundingClientRect();
        const gap = opts.anchorEl ? 16 : 8;
        let left;
        let top;
        if (r.right + gap + bw <= vw - margin) {
          // a destra del boss
          left = r.right + gap;
          top = r.top + r.height / 2 - bh / 2;
        } else {
          // sotto il boss, ancorata orizzontalmente
          left = r.left + r.width / 2 - bw / 2;
          top = r.bottom + gap;
        }
        left = Math.max(margin, Math.min(left, vw - bw - margin));
        top = Math.max(margin, Math.min(top, vh - bh - margin));
        bubble.style.left = `${Math.round(left)}px`;
        bubble.style.top = `${Math.round(top)}px`;
      }

      bubble.classList.remove('boss-taunt-pop');
      void bubble.offsetWidth;
      bubble.classList.add('boss-taunt-pop');

      clearTimeout(bossTauntHideTimer);
      bossTauntHideTimer = setTimeout(() => {
        layer.classList.add('hidden');
        bubble.classList.remove('boss-taunt-pop');
      }, opts.duration || 2200);
    }

    function hideBossTaunt() {
      const layer = document.getElementById('boss-taunt-layer');
      const bubble = document.getElementById('boss-taunt-bubble');
      clearTimeout(bossTauntHideTimer);
      if (layer) layer.classList.add('hidden');
      if (bubble) bubble.classList.remove('boss-taunt-pop');
    }

    // === Scena zoomata sul boss: faccia pixel art che ride e parla (tutti i boss) ===
    let bossTauntSceneRAF = null;
    let bossTauntSceneActive = false;

    function startBossTauntFaceLoop() {
      const canvas = document.getElementById('boss-taunt-face');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const shaker = document.getElementById('boss-taunt-face-shaker');
      const enc = getCurrentEncounter();
      const look = getBossSpriteLook(enc);
      stopBossTauntFaceLoop();
      bossTauntSceneActive = true;
      const start = performance.now();
      const loop = () => {
        if (!bossTauntSceneActive) return;
        const t = (performance.now() - start) / 1000;
        let anim;
        if (t < 1.25) {
          // Risata: occhi chiusi + bocca spalancata; il ritratto trema col CSS
          anim = { eyesClosed: true, mouth: 3 };
          if (shaker) { shaker.classList.add('boss-taunt-laugh'); shaker.classList.remove('boss-taunt-talk'); }
        } else {
          // Parlata: occhi aperti, bocca che si apre/chiude a ritmo
          anim = { eyesClosed: false, mouth: (Math.floor(t * 6) % 2 === 0) ? 1 : 0 };
          if (shaker) { shaker.classList.remove('boss-taunt-laugh'); shaker.classList.add('boss-taunt-talk'); }
        }
        try { renderBossSprite(ctx, look, false, t, anim); } catch (e) {}
        bossTauntSceneRAF = requestAnimationFrame(loop);
      };
      loop();
    }

    function stopBossTauntFaceLoop() {
      bossTauntSceneActive = false;
      if (bossTauntSceneRAF) {
        cancelAnimationFrame(bossTauntSceneRAF);
        bossTauntSceneRAF = null;
      }
      const shaker = document.getElementById('boss-taunt-face-shaker');
      if (shaker) shaker.classList.remove('boss-taunt-laugh', 'boss-taunt-talk');
    }

    // Mostra la scena zoomata e avvia l'animazione del volto. Ritorna il frame (ancora della vignetta).
    function showBossMockScene() {
      const scene = document.getElementById('boss-taunt-scene');
      const frame = document.getElementById('boss-taunt-face-frame');
      if (!scene) return null;
      scene.classList.remove('hidden');
      scene.classList.remove('boss-taunt-scene-show');
      if (frame) {
        frame.classList.remove('boss-taunt-zoom');
        void frame.offsetWidth;
        frame.classList.add('boss-taunt-zoom');
      }
      void scene.offsetWidth;
      scene.classList.add('boss-taunt-scene-show');
      startBossTauntFaceLoop();
      return frame;
    }

    function hideBossMockScene() {
      stopBossTauntFaceLoop();
      const scene = document.getElementById('boss-taunt-scene');
      if (scene) {
        scene.classList.add('hidden');
        scene.classList.remove('boss-taunt-scene-show');
      }
    }

    /**
     * Il boss parla nel piccolo box dell'HUD: mostra il volto e fa muovere
     * la bocca per la durata indicata, poi torna al numero romano.
     */
    function showBossBadgeTalk(durationMs) {
      bossBadgeTalkActive = true;
      if (!bossSpriteState.time) bossSpriteState.time = performance.now() / 1000;
      updateHUD();
      clearTimeout(bossBadgeTalkTimer);
      bossBadgeTalkTimer = setTimeout(() => {
        bossBadgeTalkActive = false;
        updateHUD();
      }, durationMs);
    }

    /**
     * Il boss deride un tiro scarso: ride se il punteggio è molto sotto
     * l'obiettivo, in proporzione (più sei lontano, più è cattivo).
     */
    function bossMockBadDrain(score, target) {
      if (!target || target <= 0) return;
      const ratio = score / target;
      if (ratio >= 0.30) return;
      audio.playBossLaugh();
      // Si vede il boss che parla anche nel box piccolo
      showBossBadgeTalk(1950);
      setTimeout(() => { try { audio.playBossGibberish(0.6); } catch (e) {} }, 220);
      // Battuta a caso (non sempre la stessa)
      const mock = pickDrainMock();
      const duration = mock.it.length > 12 ? 2100 : 1800;
      showBossTaunt(mock.it, mock.en, { duration });
    }

    function spawnParticles(x, y, color, count = 10) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 140;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.28 + Math.random() * 0.25,
          maxLife: 0.53,
          color,
          size: 2 + Math.floor(Math.random() * 3)
        });
      }
    }

    /**
     * Alone colorato attorno alla pallina quando un'abilità fa il suo effetto:
     * rende visibile a colpo d'occhio che il potenziamento è in azione.
     */
    function flashSkillProc(color, duration = 0.45) {
      ball.procColor = color;
      ball.procTimer = duration;
      ball.procDuration = duration;
    }

    function spawnShockwave(x, y, color, maxRadius = 38) {
      shockwaves.push({
        x,
        y,
        radius: 6,
        maxRadius,
        color,
        life: 0.26,
        maxLife: 0.26
      });
    }

    function spawnFloatingText(x, y, text, color = '#e0d8cc') {
      floatingTexts.push({
        x,
        y,
        text,
        color,
        life: 0.85,
        maxLife: 0.85
      });
    }

    /**
     * =========================================================================
     * MOTORE FISICO 2D CON SUB-STEPPING, PALLA GIGANTE, MULTIPALLA & LASER
     * =========================================================================
     */
    function closestPointOnSegment(px, py, x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const lenSq = dx * dx + dy * dy;
      if (lenSq === 0) return { x: x1, y: y1, t: 0 };
      let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
      t = Math.max(0, Math.min(1, t));
      return { x: x1 + t * dx, y: y1 + t * dy, t };
    }

    /**
     * Verifica se due segmenti si incrociano: usato come anti-tunneling per le palette.
     */
    function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
      const d1 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      const d2 = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax);
      const d3 = (dx - cx) * (ay - cy) - (dy - cy) * (ax - cx);
      const d4 = (dx - cx) * (by - cy) - (dy - cy) * (bx - cx);
      return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
             ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
    }

    /**
     * Normale "di gioco" della paletta: punta sempre verso il tavolo (mai verso il drain).
     * Permette di distinguere un colpo frontale da uno che arriva da dietro la paletta.
     */
    function getFlipperFrontNormal(angle) {
      const dirX = Math.cos(angle);
      const dirY = Math.sin(angle);
      let frontX = dirY;
      let frontY = -dirX;
      if (frontY > 0) {
        frontX = -frontX;
        frontY = -frontY;
      }
      return { x: frontX, y: frontY };
    }

    function activateGreenOrbPower() {
      const powerTemplate = GREEN_ORB_POWERS[Math.floor(Math.random() * GREEN_ORB_POWERS.length)];
      const masteryBonus = gameState.skills.greenPowerMastery;
      const totalDuration = powerTemplate.duration + masteryBonus * 4;

      gameState.activeGreenPower = {
        ...powerTemplate,
        timer: totalDuration,
        maxDuration: totalDuration
      };

      audio.playGreenPower();

      // Attivazione probabilistica con cooldown della Palla Gigante Verde
      if (tryTriggerSkill('giantGreenBall') && !ball.giantActive) {
        setGiantBallState(true);
        showBanner('PALLA GIGANTE VERDE!');
        spawnFloatingText(ball.x, ball.y - 26, 'PALLA GIGANTE!', '#4ade80');
        spawnShockwave(ball.x, ball.y, '#4ade80', 58);
        spawnParticles(ball.x, ball.y, '#4ade80', 22);
      } else if (tryTriggerSkill('greenMultiball')) {
        spawnGreenMultiballs();
      } else {
        showBanner(powerTemplate.banner);
        spawnFloatingText(ball.x, ball.y - 18, powerTemplate.banner, powerTemplate.ballTint);
        spawnShockwave(ball.x, ball.y, powerTemplate.ballTint, 46);
        spawnParticles(ball.x, ball.y, powerTemplate.ballTint, 18);
      }

      if (powerTemplate.id === 'SPEED_BOOST') {
        ball.vx *= 1.38;
        ball.vy *= 1.38;
      } else if (powerTemplate.id === 'MULT_SURGE') {
        addMult(2 + masteryBonus, ball.x, ball.y, '#f87171');
      }

      if (masteryBonus > 0) {
        addChips(masteryBonus * 250, ball.x, ball.y + 10, '#6ee7b7');
      }
      updateHUD();
    }

    function registerBounceHit(x, y) {
      gameState.totalBouncesThisRound++;

      // Nucleo Infuocato: ogni 10 rimbalzi +Molt
      if (gameState.skills.hotCore > 0 && gameState.totalBouncesThisRound % 10 === 0) {
        addMult(gameState.skills.hotCore, x, y - 20, '#fb7185');
        spawnShockwave(x, y, '#fb7185', 40);
      }

      if (tryTriggerSkill('multiballEcho')) {
        addChips(400, x, y - 16, '#c084fc');
        addMult(1, x, y - 28, '#e9d5ff');
        spawnShockwave(x, y, '#c084fc', 44);
        showBanner('TEMPESTA DI RIMBALZI!');
      }
    }

    function updateExtraBalls(dt, gravity) {
      if (extraBalls.length === 0) return;

      for (let idx = extraBalls.length - 1; idx >= 0; idx--) {
        const eb = extraBalls[idx];

        // ---- Nel tunnel: trasporto sotterraneo come la pallina principale ----
        if (eb.inTunnel) {
          eb.tunnelTimer -= dt;
          if (eb.tunnelTimer <= 0) {
            eb.inTunnel = false;
            eb.x = tunnel.outX;
            eb.y = tunnel.outY;
            eb.vx = 250;
            eb.vy = 185;
            audio.playTunnel();
            spawnShockwave(tunnel.outX, tunnel.outY, '#2dd4bf', 40);
            spawnParticles(tunnel.outX, tunnel.outY, '#2dd4bf', 12);
            addChips(120, tunnel.outX + 12, tunnel.outY, '#2dd4bf');
          }
          if (eb.y > 636) extraBalls.splice(idx, 1);
          continue;
        }

        // ---- Sulla rampa: segue il percorso come la pallina principale ----
        if (eb.onRamp) {
          const activeRamp = typeof eb.onRamp === 'object' ? eb.onRamp : (ramps[0] || null);
          if (!activeRamp) { eb.onRamp = false; continue; }
          eb.rampProgress += dt * 2.35;
          const rPts = activeRamp.path;
          const totalSegs = rPts.length - 1;
          const scaled = eb.rampProgress * totalSegs;
          const pIdx = Math.floor(scaled);
          const frac = scaled - pIdx;
          if (pIdx >= totalSegs) {
            eb.onRamp = false;
            const last = rPts[rPts.length - 1];
            eb.x = last.x;
            eb.y = last.y;
            eb.vx = activeRamp.exitVx;
            eb.vy = activeRamp.exitVy;
            spawnShockwave(eb.x, eb.y, '#f59e0b', 36);
            spawnParticles(eb.x, eb.y, '#f59e0b', 12);
            addChips(120, eb.x, eb.y, '#f59e0b');
          } else {
            const p0 = rPts[pIdx];
            const p1 = rPts[pIdx + 1];
            eb.x = p0.x + (p1.x - p0.x) * frac;
            eb.y = p0.y + (p1.y - p0.y) * frac;
          }
          continue;
        }

        // ---- Fisica con sub-stepping: evita di trapassare muri e palette ----
        const SUB_STEPS = 6;
        const subDt = dt / SUB_STEPS;
        let removed = false;

        for (let step = 0; step < SUB_STEPS; step++) {
          eb.vy += gravity * subDt;
          eb.x += eb.vx * subDt;
          eb.y += eb.vy * subDt;

          const spd = Math.hypot(eb.vx, eb.vy);
          if (spd > 960) {
            eb.vx = (eb.vx / spd) * 960;
            eb.vy = (eb.vy / spd) * 960;
          }

          // Muri
          walls.forEach((w) => {
            const cp = closestPointOnSegment(eb.x, eb.y, w.x1, w.y1, w.x2, w.y2);
            const dx = eb.x - cp.x;
            const dy = eb.y - cp.y;
            const dist = Math.hypot(dx, dy);
            if (dist < eb.radius && dist > 0.0001) {
              const nx = dx / dist;
              const ny = dy / dist;
              eb.x = cp.x + nx * (eb.radius + 0.4);
              eb.y = cp.y + ny * (eb.radius + 0.4);
              const vn = eb.vx * nx + eb.vy * ny;
              if (vn < 0) {
                const restitution = typeof w.restitution === 'number' ? w.restitution : 0.72;
                eb.vx -= (1 + restitution) * vn * nx;
                eb.vy -= (1 + restitution) * vn * ny;
              }
            }
          });

          // Funghi
          bumpers.forEach((b) => {
            const dx = eb.x - b.x;
            const dy = eb.y - b.y;
            const dist = Math.hypot(dx, dy);
            const minDist = eb.radius + b.radius;
            if (dist < minDist && dist > 0.0001) {
              const nx = dx / dist;
              const ny = dy / dist;
              eb.x = b.x + nx * (minDist + 1);
              eb.y = b.y + ny * (minDist + 1);
              eb.vx = nx * 510;
              eb.vy = ny * 510;
              if (b.hitTimer <= 0.02) {
                b.hitTimer = 0.14;
                audio.playBumper();
                spawnParticles(eb.x, eb.y, '#4ade80', 9);
                spawnShockwave(b.x, b.y, '#6f9c86', 26);
                const cosmicBonus = tryTriggerSkill('cosmicOrbit') ? gameState.skills.cosmicOrbit * 180 : 0;
                addChips(160 + cosmicBonus, b.x, b.y - 12, '#4ade80');
                if (!hasActiveCurse('RUSTED_BUMPERS')) {
                  addMultFraction(0.25 * (1 + (gameState.skills.bumperMult || 0)), b.x, b.y - 26, '#4ade80');
                }
              }
            }
          });

          // Palette
          flippers.forEach((f) => {
            const tipX = f.px + Math.cos(f.angle) * f.length;
            const tipY = f.py + Math.sin(f.angle) * f.length;
            const front = getFlipperFrontNormal(f.angle);
            const cp = closestPointOnSegment(eb.x, eb.y, f.px, f.py, tipX, tipY);
            const dx = eb.x - cp.x;
            const dy = eb.y - cp.y;
            const dist = Math.hypot(dx, dy);
            if (dist < eb.radius + 6 && dist > 0.0001) {
              const nx = dx / dist;
              const ny = dy / dist;
              const isFront = (dx * front.x + dy * front.y) >= 0;
              eb.x = cp.x + nx * (eb.radius + 6.5);
              eb.y = cp.y + ny * (eb.radius + 6.5);
              const vn = eb.vx * nx + eb.vy * ny;
              if (vn < 0) {
                const bounce = isFront ? 1.55 : 0.85;
                eb.vx -= bounce * vn * nx;
                eb.vy -= bounce * vn * ny;
              }
              if (!isFront && eb.vy < 40) {
                eb.vy = 40;
              }
              const isActiveHit = isFront && ((f.side === 'left' && f.angularVel < -1.5) || (f.side === 'right' && f.angularVel > 1.5));
              if (isActiveHit) {
                eb.vy = -Math.max(470, Math.abs(eb.vy) + 240);
                eb.vx += (f.side === 'left' ? 85 : -85);
              }
            }
          });

          // Fionde
          slingshots.forEach((s) => {
            const cp = closestPointOnSegment(eb.x, eb.y, s.x1, s.y1, s.x2, s.y2);
            const dx = eb.x - cp.x;
            const dy = eb.y - cp.y;
            const dist = Math.hypot(dx, dy);
            if (dist < eb.radius + 3 && dist > 0.0001) {
              const nx = dx / dist;
              const ny = dy / dist;
              eb.x = cp.x + nx * (eb.radius + 4);
              eb.y = cp.y + ny * (eb.radius + 4);
              eb.vx = nx * 430;
              eb.vy = ny * 430 - 90;
              if (s.hitTimer <= 0.02) {
                s.hitTimer = 0.14;
                audio.playBumper();
                spawnParticles(cp.x, cp.y, '#8fbfa9', 8);
                addChips(70, cp.x, cp.y - 10, '#a7d8c4');
              }
            }
          });

          // Ingranaggi laterali (trascina la ruota)
          spinners.forEach((s) => {
            if (s.cooldown > 0) return;
            const d = Math.hypot(eb.x - s.x, eb.y - s.y);
            if (d < s.radius + eb.radius) {
              s.cooldown = 0.35;
              s.spinVel = Math.min(52, s.spinVel + 6 + Math.hypot(eb.vx, eb.vy) * 0.075);
            }
          });

          // Raccolta sfere bianche
          pellets.forEach((p) => {
            if (p.cooldown > 0) return;
            if (Math.hypot(eb.x - p.x, eb.y - p.y) < eb.radius + p.radius + 2) {
              p.cooldown = 4.2;
              gameState.spheresCollectedRun++;
              audio.playPellet();
              addChips(50 + gameState.skills.densePellets * 35, p.x, p.y - 8, '#86efac');
            }
          });

          // Barriere laser distruggono la pallina extra
          if (laserBarriers.length > 0) {
            for (let li = 0; li < laserBarriers.length; li++) {
              const l = laserBarriers[li];
              if (!getLaserState(l).isFiring) continue;
              const cp = closestPointOnSegment(eb.x, eb.y, l.x1, l.y1, l.x2, l.y2);
              if (Math.hypot(eb.x - cp.x, eb.y - cp.y) < eb.radius + 4) {
                audio.playLaserZap();
                spawnParticles(eb.x, eb.y, '#ef4444', 14);
                removed = true;
                break;
              }
            }
            if (removed) break;
          }

          // Ingresso rampa (solo se scende, come la pallina principale)
          if (eb.vy < 40) {
            const enteredRamp = ramps.find((r) => Math.hypot(eb.x - r.entryX, eb.y - r.entryY) < r.entryRadius);
            if (enteredRamp) {
              eb.onRamp = enteredRamp;
              eb.rampProgress = 0;
              audio.playRamp();
              spawnParticles(eb.x, eb.y, '#f59e0b', 10);
              break;
            }
          }

          // Ingresso tunnel
          const dT = Math.hypot(eb.x - tunnel.inX, eb.y - tunnel.inY);
          if (dT < tunnel.radius && !isRemovedByGambler('tunnel')) {
            eb.inTunnel = true;
            eb.tunnelTimer = 0.65;
            audio.playTunnel();
            spawnParticles(tunnel.inX, tunnel.inY, '#2dd4bf', 10);
            break;
          }
        }

        if (removed) {
          extraBalls.splice(idx, 1);
          continue;
        }

        eb.trail.push({ x: eb.x, y: eb.y, alpha: 0.7 });
        if (eb.trail.length > 8) eb.trail.shift();
        eb.trail.forEach((t) => { t.alpha -= dt * 3; });

        // Anti-stallo: se una palla verde resta incastrata viene sbloccata
        const ebSpd = Math.hypot(eb.vx, eb.vy);
        if (ebSpd < 26) {
          eb.stallTimer = (eb.stallTimer || 0) + dt;
          if (eb.stallTimer > 1.6) {
            eb.stallTimer = 0;
            eb.vx += (eb.x < TABLE_W / 2 ? 170 : -170);
            eb.vy = Math.max(eb.vy, 210);
            spawnParticles(eb.x, eb.y, '#8fbfa9', 6);
          }
        } else {
          eb.stallTimer = 0;
        }

        // Drain pallina extra (non consuma vite principali)
        if (eb.y > 636) {
          spawnParticles(eb.x, 636, '#4ade80', 8);
          extraBalls.splice(idx, 1);
        }
      }
    }

    /**
     * =========================================================================
     * BOSS III — MINIGIOCHI RETRÒ CON ANIMAZIONI E SUONI
     * SPACE INVADERS / PAC-MAN / TETRIS / BUBBLE BOBBLE
     * Attivi solo se il malus dello scontro è uno di questi. Lo stato vive in
     * `miniBoss`, aggiornato in updateBossMinigame() e disegnato in drawBossMinigame().
     * =========================================================================
     */
    let miniBoss = null;      // primo minigioco attivo
    let miniBossExtra = null; // secondo minigioco attivo (Difficile, ultima Ante)

    const MINI_TETROMINOES = [
      { cells: [[0, 0], [1, 0], [2, 0], [3, 0]], color: '#facc15' }, // I
      { cells: [[0, 0], [1, 0], [0, 1], [1, 1]], color: '#4ade80' }, // O
      { cells: [[0, 0], [1, 0], [2, 0], [1, 1]], color: '#c084fc' }, // T
      { cells: [[0, 0], [1, 0], [2, 0], [2, 1]], color: '#38bdf8' }, // L
      { cells: [[0, 1], [1, 1], [2, 1], [2, 0]], color: '#fb923c' }, // J
      { cells: [[1, 0], [2, 0], [0, 1], [1, 1]], color: '#f87171' }  // S
    ];

    const MINI_BOSS_IDS = ['SPACE_INVADERS', 'PACMAN', 'TETRIS', 'BUBBLE_BOBBLE'];

    function createMiniBossState(id) {
      if (id === 'SPACE_INVADERS') {
        return {
          id,
          ship: { x: 44, y: 170, dir: 1, speed: 82 },
          shootCd: 0.55,
          bullets: [],
          stars: Array.from({ length: 26 }, () => ({
            x: 30 + Math.random() * 386,
            y: 46 + Math.random() * 590,
            sp: 6 + Math.random() * 16
          }))
        };
      }
      if (id === 'PACMAN') {
        return {
          id,
          x: 80,
          y: 140,
          wpIndex: 0,
          speed: 74,
          mouth: 0,
          eatCd: 0,
          faceAngle: 0,
          // Circuito che gira per tutto il tavolo, passando vicino alle file di sfere
          path: [
            { x: 80, y: 140 }, { x: 212, y: 132 }, { x: 344, y: 148 },
            { x: 366, y: 288 }, { x: 344, y: 430 }, { x: 262, y: 470 },
            { x: 212, y: 440 }, { x: 162, y: 470 }, { x: 78, y: 430 },
            { x: 58, y: 288 }
          ]
        };
      }
      if (id === 'TETRIS') {
        return { id, spawnCd: 0.8, pieces: [] };
      }
      if (id === 'BUBBLE_BOBBLE') {
        return { id, phase: 'idle', timer: 4.2, armX: 212, armLen: 0, targetLen: 0, holdT: 0 };
      }
      return null;
    }

    function initBossMinigame(enc) {
      miniBoss = null;
      miniBossExtra = null;
      if (!enc) return;
      const list = (enc.gimmicks && enc.gimmicks.length)
        ? enc.gimmicks
        : (enc.gimmick ? [enc.gimmick] : []);
      const miniIds = list
        .map((g) => (g ? g.id : null))
        .filter((id) => MINI_BOSS_IDS.includes(id));
      if (miniIds[0]) miniBoss = createMiniBossState(miniIds[0]);
      if (miniIds[1]) miniBossExtra = createMiniBossState(miniIds[1]);
    }

    function isMiniBossInteractive() {
      return Boolean(
        (miniBoss || miniBossExtra) &&
        gameState.phase === 'PLAYING' &&
        !gameState.ballDraining &&
        !gameState.roundFinishing &&
        !ball.waitingOnPlunger &&
        !ball.inLane &&
        !ball.inTunnel &&
        !ball.onRamp
      );
    }

    // Collisione cerchio-rettangolo: restituisce normale e penetrazione.
    function miniCircleRect(cx, cy, r, rx, ry, rw, rh) {
      const nx = Math.max(rx, Math.min(cx, rx + rw));
      const ny = Math.max(ry, Math.min(cy, ry + rh));
      const dx = cx - nx;
      const dy = cy - ny;
      const d2 = dx * dx + dy * dy;
      if (d2 >= r * r) return null;
      if (d2 < 0.0001) {
        // Centro del cerchio dentro il rettangolo: spingi verso il lato più vicino
        const left = cx - rx;
        const right = rx + rw - cx;
        const top = cy - ry;
        const bottom = ry + rh - cy;
        const minEdge = Math.min(left, right, top, bottom);
        let dir = { nx: 0, ny: 1 };
        if (minEdge === left) dir = { nx: -1, ny: 0 };
        else if (minEdge === right) dir = { nx: 1, ny: 0 };
        else if (minEdge === top) dir = { nx: 0, ny: -1 };
        return { nx: dir.nx, ny: dir.ny, depth: r + minEdge };
      }
      const d = Math.sqrt(d2);
      return { nx: dx / d, ny: dy / d, depth: r - d };
    }

    function updateBossMinigame(dt) {
      const active = [miniBoss, miniBossExtra].filter(Boolean);
      if (active.length === 0) return;
      const sdt = Math.max(0, Math.min(dt, 0.05));
      const interactive = isMiniBossInteractive();
      const primary = miniBoss;
      // Il corpo storico usa la variabile `miniBoss`: la puntiamo al minigioco corrente.
      active.forEach((mb) => {
        miniBoss = mb;
        updateSingleMiniBoss(sdt, interactive);
      });
      miniBoss = primary;
    }

    function updateSingleMiniBoss(sdt, interactive) {
      if (miniBoss.id === 'SPACE_INVADERS') {
        const mb = miniBoss;
        const s = mb.ship;
        s.y += s.dir * s.speed * sdt;
        if (s.y < 120) { s.y = 120; s.dir = 1; }
        if (s.y > 520) { s.y = 520; s.dir = -1; }

        mb.shootCd -= sdt;
        if (interactive && mb.shootCd <= 0) {
          mb.shootCd = 0.7 + Math.random() * 0.45;
          const dx = ball.x - s.x;
          const dy = ball.y - s.y;
          const dist = Math.max(1, Math.hypot(dx, dy));
          mb.bullets.push({
            x: s.x + 14,
            y: s.y,
            vx: (dx / dist) * 305,
            vy: (dy / dist) * 305,
            life: 4
          });
          audio.playInvaderShot();
        }

        for (let i = mb.bullets.length - 1; i >= 0; i--) {
          const b = mb.bullets[i];
          b.x += b.vx * sdt;
          b.y += b.vy * sdt;
          b.life -= sdt;
          if (b.life <= 0 || b.x < 24 || b.x > 434 || b.y < 36 || b.y > 668) {
            mb.bullets.splice(i, 1);
            continue;
          }
          if (interactive && Math.hypot(b.x - ball.x, b.y - ball.y) < ball.radius + 4) {
            mb.bullets.splice(i, 1);
            gameState.chips = Math.max(0, gameState.chips - 250);
            ball.vx += (ball.x < b.x ? -1 : 1) * 220;
            ball.vy -= 140;
            ball.stallTimer = 0;
            audio.playInvaderHit();
            spawnShockwave(ball.x, ball.y, '#f87171', 30);
            spawnParticles(ball.x, ball.y, '#f87171', 12);
            spawnFloatingText(ball.x, ball.y - 12, '-250', '#f87171');
            updateHUD();
          }
        }
        return;
      }

      if (miniBoss.id === 'PACMAN') {
        const pm = miniBoss;
        const target = pm.path[pm.wpIndex];
        const dx = target.x - pm.x;
        const dy = target.y - pm.y;
        const dist = Math.hypot(dx, dy) || 0.0001;
        const step = pm.speed * sdt;
        if (dist <= step + 2) {
          pm.x = target.x;
          pm.y = target.y;
          pm.wpIndex = (pm.wpIndex + 1) % pm.path.length;
        } else {
          pm.x += (dx / dist) * step;
          pm.y += (dy / dist) * step;
        }
        pm.faceAngle = Math.atan2(dy, dx);
        pm.mouth += sdt * 10;
        if (pm.eatCd > 0) pm.eatCd -= sdt;

        // Mangia le sfere bianche vicine (restano fuori gioco più a lungo)
        if (pm.eatCd <= 0) {
          for (let i = 0; i < pellets.length; i++) {
            const p = pellets[i];
            if (p.cooldown > 0) continue;
            if (Math.hypot(pm.x - p.x, pm.y - p.y) < 30) {
              p.cooldown = 6.0;
              pm.eatCd = 0.16;
              audio.playPacChomp();
              spawnParticles(p.x, p.y, '#fde047', 5);
              spawnFloatingText(p.x, p.y - 12, 'GNAM!', '#fde047');
              break;
            }
          }
        }
        return;
      }

      if (miniBoss.id === 'TETRIS') {
        const mb = miniBoss;
        mb.spawnCd -= sdt;
        if (mb.spawnCd <= 0) {
          mb.spawnCd = 1.15 + Math.random() * 0.55;
          const shape = MINI_TETROMINOES[Math.floor(Math.random() * MINI_TETROMINOES.length)];
          const cell = 16;
          const widthCells = Math.max(...shape.cells.map((c) => c[0])) + 1;
          mb.pieces.push({
            x: 48 + Math.random() * Math.max(10, 338 - widthCells * cell),
            y: 44,
            cells: shape.cells,
            color: shape.color,
            vy: 34 + Math.random() * 18,
            fxCd: 0
          });
          audio.playTetrisDrop();
        }

        for (let i = mb.pieces.length - 1; i >= 0; i--) {
          const pc = mb.pieces[i];
          pc.y += pc.vy * sdt;
          if (pc.fxCd > 0) pc.fxCd -= sdt;

          // Tutti i blocchi del tetramino collidono con la pallina (e con NIENT'ALTRO
          // del tavolo): si risolve la penetrazione più profonda del frame.
          const cell = 16;
          if (interactive) {
            let bestHit = null;
            for (let ci = 0; ci < pc.cells.length; ci++) {
              const c = pc.cells[ci];
              const rx = pc.x + c[0] * cell;
              const ry = pc.y + c[1] * cell;
              const hit = miniCircleRect(ball.x, ball.y, ball.radius + 0.5, rx, ry, cell, cell);
              if (hit && (!bestHit || hit.depth > bestHit.depth)) bestHit = hit;
            }
            if (bestHit) {
              ball.x += bestHit.nx * (bestHit.depth + 1.2);
              ball.y += bestHit.ny * (bestHit.depth + 1.2);
              ball.vx += bestHit.nx * 150;
              // Direzione corretta in base a dove arriva la pallina
              if (bestHit.ny > 0.01) {
                ball.vy = Math.max(ball.vy, bestHit.ny * 140 + 80);
              } else if (bestHit.ny < -0.01) {
                ball.vy = Math.min(ball.vy, bestHit.ny * 140 - 80);
              }
              ball.stallTimer = 0;
              if (pc.fxCd <= 0) {
                pc.fxCd = 0.12;
                spawnParticles(ball.x, ball.y, pc.color, 6);
                audio.playMechanicalClick(0.7);
              }
            }
          }

          let maxY = 0;
          pc.cells.forEach((c) => { maxY = Math.max(maxY, pc.y + c[1] * cell + cell); });
          if (maxY > 660) {
            spawnParticles(pc.x + 16, 640, pc.color, 10);
            mb.pieces.splice(i, 1);
          }
        }
        return;
      }

      if (miniBoss.id === 'BUBBLE_BOBBLE') {
        const mb = miniBoss;
        if (mb.phase === 'idle') {
          mb.timer -= sdt;
          if (mb.timer <= 0 && interactive) {
            mb.phase = 'extend';
            mb.armLen = 0;
          }
        } else if (mb.phase === 'extend') {
          const targetX = Math.max(70, Math.min(376, ball.x));
          mb.armX += (targetX - mb.armX) * Math.min(1, sdt * 3.2);
          mb.targetLen = Math.max(90, Math.min(540, ball.y - 45));
          mb.armLen = Math.min(mb.targetLen, mb.armLen + 900 * sdt);
          const tipX = mb.armX;
          const tipY = 58 + mb.armLen;
          if (interactive && Math.hypot(tipX - ball.x, tipY - ball.y) < ball.radius + 20) {
            mb.phase = 'hold';
            mb.holdT = 0.45;
            audio.playBubbleGrab();
            spawnParticles(ball.x, ball.y, '#67e8f9', 10);
            spawnFloatingText(ball.x, ball.y - 14, 'PRESO!', '#67e8f9');
          } else if (mb.armLen >= mb.targetLen) {
            mb.phase = 'retract';
          }
        } else if (mb.phase === 'hold') {
          mb.holdT -= sdt;
          ball.x = mb.armX;
          ball.y = 58 + mb.armLen + 12;
          ball.vx = 0;
          ball.vy = 0;
          ball.stallTimer = 0;
          if (mb.holdT <= 0) {
            // Spara la pallina in un punto a caso del tavolo
            const tx = 80 + Math.random() * 286;
            const ty = 120 + Math.random() * 280;
            ball.x = tx;
            ball.y = ty;
            ball.vx = (Math.random() - 0.5) * 360;
            ball.vy = 90 + Math.random() * 120;
            ball.inLane = false;
            ball.inTunnel = false;
            ball.onRamp = false;
            audio.playBubbleGrab();
            spawnShockwave(tx, ty, '#67e8f9', 42);
            spawnParticles(tx, ty, '#a5f3fc', 18);
            spawnFloatingText(tx, ty - 14, 'ZAP!', '#67e8f9');
            mb.phase = 'retract';
          }
        } else if (mb.phase === 'retract') {
          mb.armLen -= 360 * sdt;
          if (mb.armLen <= 0) {
            mb.armLen = 0;
            mb.phase = 'idle';
            mb.timer = 5.5 + Math.random() * 2;
          }
        }
      }
    }

    function drawBossMinigame(g) {
      if (gameState.phase !== 'PLAYING' && gameState.phase !== 'PAUSED') return;
      const active = [miniBoss, miniBossExtra].filter(Boolean);
      if (active.length === 0) return;
      const primary = miniBoss;
      // Il corpo storico usa `miniBoss`: la puntiamo al minigioco corrente.
      active.forEach((mb) => {
        miniBoss = mb;
        drawSingleMiniBoss(g);
      });
      miniBoss = primary;
    }

    function drawSingleMiniBoss(g) {
      const px = (x, y, w, h, color) => {
        g.fillStyle = color;
        g.fillRect(Math.round(x), Math.round(y), w, h);
      };

      if (miniBoss.id === 'SPACE_INVADERS') {
        const mb = miniBoss;
        const s = mb.ship;
        g.save();
        g.globalAlpha = 0.5;
        mb.stars.forEach((st) => px(st.x, st.y, 1.6, 1.6, '#cbd5e1'));
        g.globalAlpha = 1;
        // Navicella pixel art
        px(s.x - 10, s.y - 4, 20, 8, '#a3e635');
        px(s.x - 6, s.y - 9, 12, 5, '#84cc16');
        px(s.x - 4, s.y - 13, 8, 4, '#bef264');
        px(s.x + 6, s.y - 2, 9, 4, '#65a30d');
        px(s.x - 16, s.y + 2, 6, 3, '#65a30d');
        px(s.x - 2, s.y - 7, 3, 3, '#111827');
        // Proiettili
        mb.bullets.forEach((b) => {
          px(b.x - 2.5, b.y - 2.5, 5, 5, '#f87171');
          px(b.x - 1, b.y - 1, 2, 2, '#fef2f2');
        });
        g.restore();
        return;
      }

      if (miniBoss.id === 'PACMAN') {
        const pm = miniBoss;
        const open = Math.abs(Math.sin(pm.mouth)) * 0.62 + 0.05;
        g.save();
        g.translate(pm.x, pm.y);
        g.rotate(pm.faceAngle || 0);
        g.fillStyle = '#facc15';
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, 11, open * Math.PI, (2 - open) * Math.PI);
        g.closePath();
        g.fill();
        g.fillStyle = '#111827';
        g.fillRect(2, -7, 3, 3);
        g.restore();
        return;
      }

      if (miniBoss.id === 'TETRIS') {
        miniBoss.pieces.forEach((pc) => {
          pc.cells.forEach((c) => {
            const x = pc.x + c[0] * 16;
            const y = pc.y + c[1] * 16;
            px(x, y, 16, 16, pc.color);
            px(x + 2, y + 2, 12, 3, 'rgba(255, 255, 255, 0.35)');
            g.strokeStyle = '#050505';
            g.lineWidth = 2;
            g.strokeRect(Math.round(x) + 1, Math.round(y) + 1, 14, 14);
          });
        });
        return;
      }

      if (miniBoss.id === 'BUBBLE_BOBBLE') {
        const mb = miniBoss;
        if (mb.phase === 'idle') {
          // Anticipo: lampeggio sulla base quando sta per scendere
          if (mb.timer < 1.1) {
            px(202, 38, 20, 12, (Math.floor(mb.timer * 8) % 2 === 0) ? '#f472b6' : '#334155');
          } else {
            px(202, 38, 20, 12, '#334155');
          }
          return;
        }
        px(202, 38, 20, 12, '#334155');
        const segs = Math.max(1, Math.ceil(mb.armLen / 12));
        for (let i = 0; i < segs; i++) {
          px(mb.armX - 4, 50 + i * 12, 8, 12, i % 2 === 0 ? '#67e8f9' : '#22d3ee');
        }
        const tipY = 58 + mb.armLen;
        px(mb.armX - 9, tipY - 4, 18, 6, '#f472b6');
        px(mb.armX - 12, tipY + 2, 5, 7, '#f472b6');
        px(mb.armX + 7, tipY + 2, 5, 7, '#f472b6');
      }
    }

    function updatePhysics(dt) {
      if (gameState.phase !== 'PLAYING') return;

      // Rallentamento progressivo e inseguimento camera durante la chiusura del round
      if (gameState.roundFinishing) {
        gameState.finishTimer += dt;
        const targetZoom = gameState.finishExploded ? 1.52 : 1.38;
        gameState.finishCamScale += (targetZoom - gameState.finishCamScale) * Math.min(1, dt * 5.5);

        if (!gameState.finishExploded && !ball.waitingOnPlunger && !ball.inTunnel) {
          gameState.finishFocusX += (ball.x - gameState.finishFocusX) * Math.min(1, dt * 10);
          gameState.finishFocusY += (ball.y - gameState.finishFocusY) * Math.min(1, dt * 10);
        }

        if (gameState.finishExploded) {
          return;
        }
        dt *= 0.22;
      }

      laserClock += dt;

      if (hitstopTimer > 0) {
        hitstopTimer -= dt;
        return;
      }

      if (gameState.activeGreenPower) {
        gameState.activeGreenPower.timer -= dt;
        if (gameState.activeGreenPower.timer <= 0) {
          gameState.activeGreenPower = null;
        }
      }

      if (ball.procTimer > 0) {
        ball.procTimer = Math.max(0, ball.procTimer - dt);
      }

      if (plunger.charging && ball.waitingOnPlunger) {
        plunger.pull = Math.min(plunger.maxPull, plunger.pull + dt * 78);
        ball.y = 572 + plunger.pull * 0.48;
      }

      const respawnSpeed = hasActiveCurse('GHOST_PELLETS')
        ? 0.5
        : (1 + gameState.skills.densePellets * 0.35);

      pellets.forEach((p) => {
        p.pulse += dt * 4;
        if (p.cooldown > 0) p.cooldown = Math.max(0, p.cooldown - dt * respawnSpeed);
      });
      goldSpheres.forEach((g) => {
        g.pulse += dt * 3.5;
        if (g.cooldown > 0) g.cooldown = Math.max(0, g.cooldown - dt);
      });
      greenSpheres.forEach((gr) => {
        gr.pulse += dt * 4.5;
        if (gr.cooldown > 0) gr.cooldown = Math.max(0, gr.cooldown - dt);
      });

      bumpers.forEach((b) => {
        if (b.hitTimer > 0) b.hitTimer = Math.max(0, b.hitTimer - dt);
      });
      slingshots.forEach((s) => {
        if (s.hitTimer > 0) s.hitTimer = Math.max(0, s.hitTimer - dt);
      });

      spinners.forEach((s) => {
        // Rotazione: quasi ferma finché la pallina non la spinge
        s.angle += (0.35 + s.spinVel) * dt;
        s.spinVel *= Math.pow(0.94, dt * 60);
        if (s.spinVel < 0.05) s.spinVel = 0;
        if (s.cooldown > 0) s.cooldown = Math.max(0, s.cooldown - dt);
      });

      flippers.forEach((f) => {
        if (f.frenzyFlashTimer > 0) {
          f.frenzyFlashTimer = Math.max(0, f.frenzyFlashTimer - dt);
        }
        const target = f.pressed ? f.activeAngle : f.restAngle;
        const prevAngle = f.angle;
        f.prevAngle = prevAngle;
        const speed = f.pressed ? 24 : 18;
        const diff = target - f.angle;
        if (Math.abs(diff) < 0.02) {
          f.angle = target;
        } else {
          f.angle += Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);
        }
        f.angularVel = (f.angle - prevAngle) / Math.max(0.0001, dt);
      });

      const gravity = hasActiveCurse('HEAVY_GRAVITY') ? 760 : 560;
      updateExtraBalls(dt, gravity);

      if (ball.waitingOnPlunger || gameState.ballDraining) return;

      // Ingranaggi laterali: ogni passaggio dà punti (e soldi se potenziati)
      if (!ball.inLane && !ball.inTunnel && !ball.onRamp && spinners.length > 0) {
        spinners.forEach((s) => {
          if (s.cooldown > 0) return;
          const d = Math.hypot(ball.x - s.x, ball.y - s.y);
          if (d < s.radius + ball.radius) {
            s.cooldown = 0.35;
            const ballSpeed = Math.hypot(ball.vx, ball.vy);
            // La ruota viene trascinata dalla forza della pallina
            s.spinVel = Math.min(52, s.spinVel + 6 + ballSpeed * 0.075);
            const tuningLvl = gameState.skills.spinnerTuning || 0;
            const pts = 100 * (1 + tuningLvl);
            addChips(pts, s.x, s.y - 16, '#cbb184');
            if (tuningLvl > 0) {
              gameState.money += tuningLvl;
              updateHUD();
            }
            audio.playPaddleWhoosh(Math.min(1, ballSpeed / 800));
            spawnParticles(s.x, s.y, '#cbb184', 7);
            spawnFloatingText(s.x, s.y - 30, tuningLvl > 0 ? `+${pts} · +$${tuningLvl}` : `+${pts}`, '#e2cfa5');
          }
        });
      }

      // Anti-stallo generico: se la pallina resta incastrata o quasi ferma sul tavolo
      // (es. negli angoli vicino al drain) viene sbloccata verso il centro.
      if (!ball.inLane && !ball.inTunnel && !ball.onRamp && !gameState.roundFinishing) {
        const stallSpd = Math.hypot(ball.vx, ball.vy);
        if (stallSpd < 30) {
          ball.stallTimer = (ball.stallTimer || 0) + dt;
          if (ball.stallTimer >= 1.8) {
            ball.stallTimer = 0;
            const dir = ball.x < TABLE_W / 2 ? 1 : -1;
            spawnParticles(ball.x, ball.y, '#fbbf24', 8);
            if (ball.y > 560) {
              // Zona bassa: la facciamo scivolare verso il drain
              ball.vx = dir * 120;
              ball.vy = 260;
            } else {
              ball.vx += dir * 180;
              ball.vy = Math.max(ball.vy, 220);
            }
          }
        } else {
          ball.stallTimer = 0;
        }
      }

      // Controllo timer di sicurezza & anti-stallo per Palla Gigante
      if (ball.giantActive && !ball.inTunnel && !ball.onRamp && !ball.inLane) {
        ball.giantSafetyTimer -= dt;
        const currSpd = Math.hypot(ball.vx, ball.vy);
        if (currSpd < 42) {
          ball.giantStallTimer += dt;
        } else {
          ball.giantStallTimer = Math.max(0, ball.giantStallTimer - dt * 2);
        }

        if (ball.giantStallTimer >= 1.35) {
          ball.vy = Math.max(240, ball.vy + 260);
          ball.vx += (ball.x < 212 ? 140 : -140);
          ball.giantStallTimer = 0;
        }

        if (ball.giantSafetyTimer <= 0) {
          setGiantBallState(false);
          showBanner('DIMENSIONE NORMALE RIPRISTINATA');
        }
      }

      if (ball.inTunnel) {
        ball.tunnelTimer -= dt;
        if (ball.tunnelTimer <= 0) {
          ball.inTunnel = false;
          ball.x = tunnel.outX;
          ball.y = tunnel.outY;
          ball.vx = 250;
          ball.vy = 185;
          audio.playTunnel();
          spawnShockwave(tunnel.outX, tunnel.outY, '#2dd4bf', 44);
          spawnParticles(tunnel.outX, tunnel.outY, '#2dd4bf', 16);

          const hasTunnelProc = tryTriggerSkill('tunnelEcho');
          if (hasTunnelProc) {
            flashSkillProc('#7fb6ab');
            spawnShockwave(tunnel.outX, tunnel.outY, '#7fb6ab', 54);
            spawnParticles(tunnel.outX, tunnel.outY, '#a7d8cf', 12);
          }
          const echoBonus = hasTunnelProc ? gameState.skills.tunnelEcho * 160 : 0;
          const gearMult = gameState.skills.comboGears + (hasTunnelProc ? gameState.skills.tunnelEcho : 0);
          addChips(250 + echoBonus, tunnel.outX + 16, tunnel.outY, '#2dd4bf');
          if (gearMult > 0) {
            addMult(gearMult, tunnel.outX + 16, tunnel.outY - 12, '#f87171');
          }
          showBanner('USCITA TUNNEL!');
        }
        return;
      }

      if (ball.onRamp) {
        const activeRamp = typeof ball.onRamp === 'object' ? ball.onRamp : (ramps[0] || null);
        if (!activeRamp) {
          ball.onRamp = false;
          return;
        }
        ball.rampProgress += dt * 2.35;
        const pts = activeRamp.path;
        const totalSegs = pts.length - 1;
        const scaled = ball.rampProgress * totalSegs;
        const idx = Math.floor(scaled);
        const frac = scaled - idx;

        if (idx >= totalSegs) {
          ball.onRamp = false;
          const last = pts[pts.length - 1];
          ball.x = last.x;
          ball.y = last.y;
          ball.vx = activeRamp.exitVx;
          ball.vy = activeRamp.exitVy;
          spawnShockwave(ball.x, ball.y, '#f59e0b', 42);
          spawnParticles(ball.x, ball.y, '#f59e0b', 16);

          const hasRampProc = tryTriggerSkill('rampMastery');
          if (hasRampProc) {
            flashSkillProc('#c2a06a');
            spawnShockwave(ball.x, ball.y, '#c2a06a', 56);
            spawnParticles(ball.x, ball.y, '#e6d5b3', 14);
          }
          const rampBonus = 300 + (hasRampProc ? gameState.skills.rampMastery * 180 : 0);
          const multBonus = 1 + gameState.skills.comboGears + (hasRampProc ? gameState.skills.rampMastery : 0);
          addChips(rampBonus, ball.x, ball.y, '#f59e0b');
          addMult(multBonus, ball.x, ball.y - 14, '#fbbf24');
          showBanner('RAMPA COMPLETATA!');
        } else {
          const p0 = pts[idx];
          const p1 = pts[idx + 1];
          ball.x = p0.x + (p1.x - p0.x) * frac;
          ball.y = p0.y + (p1.y - p0.y) * frac;
        }
        return;
      }

      const SUB_STEPS = 12;
      const subDt = dt / SUB_STEPS;
      const isSpeedBoosted = gameState.activeGreenPower?.id === 'SPEED_BOOST';
      const maxSpeed = ball.inLane ? 1850 : (isSpeedBoosted ? 1280 : 980);

      for (let step = 0; step < SUB_STEPS; step++) {
        if (!ball.inLane) {
          ball.vy += gravity * subDt;
        } else {
          ball.vy += 320 * subDt;
        }

        // Calamita Aurea o Nucleo Magnetico
        const magnetRadius = gameState.activeGreenPower?.id === 'MAGNET_CORE'
          ? 95
          : (gameState.skills.goldMagnet > 0 ? (gameState.skills.goldMagnet === 1 ? 55 : 85) : 0);

        if (magnetRadius > 0 && !ball.inLane) {
          pellets.forEach((p) => {
            if (p.cooldown > 0) return;
            const dx = ball.x - p.x;
            const dy = ball.y - p.y;
            const d = Math.hypot(dx, dy);
            if (d > 5 && d < magnetRadius) {
              p.x += (dx / d) * 145 * subDt;
              p.y += (dy / d) * 145 * subDt;
            }
          });
        }

        // Posizione precedente: serve all'anti-tunneling delle palette
        const prevX = ball.x;
        const prevY = ball.y;

        ball.x += ball.vx * subDt;
        ball.y += ball.vy * subDt;

        // Controllo impatto con i Laser presenti sulla mappa
        if (laserBarriers.length > 0 && !ball.inLane && !gameState.ballDraining) {
          for (let li = 0; li < laserBarriers.length; li++) {
            const l = laserBarriers[li];
            const lState = getLaserState(l);
            if (!lState.isFiring) continue;

            const cp = closestPointOnSegment(ball.x, ball.y, l.x1, l.y1, l.x2, l.y2);
            const dist = Math.hypot(ball.x - cp.x, ball.y - cp.y);
            if (dist < ball.radius + 4) {
              // Palla di Ferro: probabilità di distruggere il laser invece di morire
              if (gameState.skills.ironBall > 0) {
                const IRON_BALL_DESTROY_CHANCE = 0.7;
                if (Math.random() < IRON_BALL_DESTROY_CHANCE) {
                  laserBarriers.splice(li, 1);
                  li--;
                  audio.playLaserZap();
                  spawnShockwave(cp.x, cp.y, '#a9aeb6', 58);
                  spawnParticles(cp.x, cp.y, '#d7dbe0', 18);
                  spawnParticles(cp.x, cp.y, '#7d828a', 10);
                  flashSkillProc('#a9aeb6', 0.55);
                  hitstopTimer = 0.03;
                  addChips(320, cp.x, cp.y - 12, '#c3c8ce');
                  showBanner('PALLA DI FERRO: LASER DISTRUTTO!');
                  continue;
                }
                // Tentativo fallito: il laser colpisce la pallina
              }
              audio.playLaserZap();
              spawnShockwave(ball.x, ball.y, '#ef4444', 52);
              spawnParticles(ball.x, ball.y, '#ef4444', 24);
              spawnParticles(ball.x, ball.y, '#fde047', 12);
              handleBallDrain('DISTRUTTA DAL LASER!');
              return;
            }
          }
        }

        if (ball.inLane && ball.vy > 0 && ball.y >= 572) {
          resetBallToPlunger();
          break;
        }

        if (ball.inLane && ball.y < 118) {
          ball.vx -= 860 * subDt;
          if (ball.x < 388) {
            ball.inLane = false;
          }
        }

        const spd = Math.hypot(ball.vx, ball.vy);
        if (spd > maxSpeed) {
          ball.vx = (ball.vx / spd) * maxSpeed;
          ball.vy = (ball.vy / spd) * maxSpeed;
        }

        for (let i = 0; i < walls.length; i++) {
          const w = walls[i];
          if (w.x1 === 398 && w.y2 === 112 && ball.inLane) continue;

          const cp = closestPointOnSegment(ball.x, ball.y, w.x1, w.y1, w.x2, w.y2);
          const dx = ball.x - cp.x;
          const dy = ball.y - cp.y;
          const dist = Math.hypot(dx, dy);
          if (dist < ball.radius && dist > 0.0001) {
            const nx = dx / dist;
            const ny = dy / dist;
            ball.x = cp.x + nx * (ball.radius + 0.3);
            ball.y = cp.y + ny * (ball.radius + 0.3);

            const vn = ball.vx * nx + ball.vy * ny;
            if (vn < 0) {
              // Alcune pareti (corridoi del drain) hanno rimbalzo ridotto per trattenere la pallina
              const restitution = typeof w.restitution === 'number' ? w.restitution : 0.72;
              ball.vx -= (1 + restitution) * vn * nx;
              ball.vy -= (1 + restitution) * vn * ny;
            }
          }
        }

        if (!ball.inLane && ball.x > 398 - ball.radius && ball.y < 118) {
          ball.x = 398 - ball.radius - 0.5;
          if (ball.vx > 0) ball.vx = -Math.abs(ball.vx) * 0.7;
        }

        for (let i = 0; i < bumpers.length; i++) {
          const b = bumpers[i];
          const dx = ball.x - b.x;
          const dy = ball.y - b.y;
          const dist = Math.hypot(dx, dy);
          const minDist = ball.radius + b.radius;
          if (dist < minDist && dist > 0.0001) {
            const nx = dx / dist;
            const ny = dy / dist;
            ball.x = b.x + nx * (minDist + 1);
            ball.y = b.y + ny * (minDist + 1);

            const kickSpeed = (isSpeedBoosted ? 640 : 510) + (gameState.skills.heavyCaliber || 0) * 35;
            ball.vx = nx * kickSpeed;
            ball.vy = ny * kickSpeed;

            if (b.hitTimer <= 0.04) {
              b.hitTimer = 0.18;
              hitstopTimer = 0.018;
              audio.playBumper();
              const hasBumperBonus = tryTriggerSkill('bumperPower');
              const ringColor = b.isExtra ? '#6f9c86' : (hasBumperBonus ? '#c07a68' : '#a05f57');
              spawnShockwave(b.x, b.y, ringColor, hasBumperBonus ? 48 : 38);
              spawnShockwave(b.x, b.y, '#d9cbb4', hasBumperBonus ? 24 : 18);
              spawnParticles(b.x + nx * b.radius, b.y + ny * b.radius, ringColor, 16);
              spawnParticles(b.x, b.y, '#e7dcc6', 6);
              registerBounceHit(b.x, b.y);
              if (hasBumperBonus) flashSkillProc('#c07a68');

              // Moltiplicatore frazionario dei funghi: 0,25x di base, +0,25x per livello abilità
              const bumperMultLvl = gameState.skills.bumperMult || 0;
              addMultFraction(0.25 * (1 + bumperMultLvl), b.x, b.y - 24, '#e0b7a3');

              const heavyPts = [0, 80, 170, 280][gameState.skills.heavyCaliber || 0] || 0;
              const baseBumperPts = (b.isExtra ? 180 : (b.y > 265 ? 200 : 150))
                + (hasBumperBonus ? gameState.skills.bumperPower * 90 : 0)
                + heavyPts;
              if (hasActiveCurse('RUSTED_BUMPERS')) {
                addChips(Math.round(baseBumperPts * 0.5), b.x, b.y - 14, '#a86464');
              } else {
                addChips(baseBumperPts, b.x, b.y - 14, b.isExtra ? '#6ee7b7' : (hasBumperBonus ? '#fca5a5' : '#e0b865'));
              }

              // Scintilla a Catena
              if (tryTriggerSkill('chainSpark')) {
                const targetPellet = pellets.find((p) => p.cooldown <= 0 && Math.hypot(p.x - b.x, p.y - b.y) < 120);
                if (targetPellet) {
                  targetPellet.cooldown = 4.2;
                  gameState.spheresCollectedRun++;
                  spawnShockwave(targetPellet.x, targetPellet.y, '#60a5fa', 24);
                  addChips(gameState.skills.chainSpark * 140, targetPellet.x, targetPellet.y - 10, '#60a5fa');
                }
              }

              // Soffio del Drago
              if (tryTriggerSkill('dragonBreath')) {
                let sweptCount = 0;
                pellets.forEach((p) => {
                  if (p.cooldown <= 0 && Math.hypot(p.x - b.x, p.y - b.y) < 145) {
                    p.cooldown = 4.2;
                    sweptCount++;
                  }
                });
                if (sweptCount > 0) {
                  gameState.spheresCollectedRun += sweptCount;
                  spawnShockwave(b.x, b.y, '#fb7185', 85);
                  addChips(gameState.skills.dragonBreath * 350, b.x, b.y - 26, '#fb7185');
                  showBanner('SOFFIO DEL DRAGO!');
                }
              }
            }
          }
        }

        for (let i = 0; i < slingshots.length; i++) {
          const s = slingshots[i];
          const cp = closestPointOnSegment(ball.x, ball.y, s.x1, s.y1, s.x2, s.y2);
          const dx = ball.x - cp.x;
          const dy = ball.y - cp.y;
          const dist = Math.hypot(dx, dy);
          if (dist < ball.radius + 3 && dist > 0.0001) {
            const nx = dx / dist;
            const ny = dy / dist;
            ball.x = cp.x + nx * (ball.radius + 4);
            ball.y = cp.y + ny * (ball.radius + 4);

            const hasSlingProc = tryTriggerSkill('slingshotOverdrive');
            const timingLvl = gameState.skills.perfectTiming || 0;
            const timing = evaluatePerfectTiming(performance.now() - lastTimingPressAt, timingLvl);
            const slingForce = (460 + (hasSlingProc ? gameState.skills.slingshotOverdrive * 65 : 0) + (gameState.skills.heavyCaliber || 0) * 30) * timing.forceMult;
            ball.vx = nx * slingForce;
            ball.vy = ny * slingForce - 110;

            if (s.hitTimer <= 0.04) {
              s.hitTimer = 0.16;
              hitstopTimer = 0.014;
              audio.playBumper();
              const sColor = hasSlingProc ? '#c07a5f' : '#a87a45';
              spawnShockwave(cp.x, cp.y, sColor, hasSlingProc ? 46 : 36);
              spawnShockwave(cp.x, cp.y, '#ddd0ba', 22);
              spawnParticles(cp.x, cp.y, sColor, hasSlingProc ? 18 : 12);
              if (hasSlingProc) flashSkillProc('#c07a5f');
              registerBounceHit(cp.x, cp.y);
              const slingPtsTable = [0, 55, 115, 180];
              const heavySlingPts = [0, 80, 170, 280][gameState.skills.heavyCaliber || 0] || 0;
              const slingPts = 80 + (hasSlingProc ? (slingPtsTable[gameState.skills.slingshotOverdrive] || 55) : 0) + heavySlingPts;
              addChips(slingPts, cp.x, cp.y - 10, sColor);
              if (hasSlingProc && gameState.skills.slingshotOverdrive >= 2) {
                addMult(1, cp.x, cp.y - 22, '#fed7aa');
              }

              // Colpo perfetto: SPAZIO premuto poco prima dell'impatto
              if (timing.perfect) {
                lastTimingPressAt = -9999;
                hitstopTimer = 0.035;
                spawnShockwave(cp.x, cp.y, '#fde047', 54);
                spawnShockwave(cp.x, cp.y, '#ffffff', 30);
                spawnParticles(cp.x, cp.y, '#fde047', 18);
                spawnFloatingText(cp.x, cp.y - 42, 'TIMING PERFETTO!', '#fde047');
                const reward = computePerfectReward(timingLvl, gameState.skills.perfectMomentum || 0);
                addChips(reward.chips, cp.x, cp.y - 28, '#fde047');
                addMult(reward.mult, cp.x, cp.y - 40, '#fbbf24');
                audio.playPerfectTiming();
                flashSkillProc('#f3d98a', 0.55);
              }
            }
          }
        }

        for (let i = 0; i < flippers.length; i++) {
          const f = flippers[i];
          const dirX = Math.cos(f.angle);
          const dirY = Math.sin(f.angle);
          const tipX = f.px + dirX * f.length;
          const tipY = f.py + dirY * f.length;
          const flipRadius = 6;
          const minDist = ball.radius + flipRadius;
          const front = getFlipperFrontNormal(f.angle);

          // Anti-tunneling: se nel sub-step la pallina ha attraversato l'asse della
          // paletta viene riportata sul lato da cui proveniva (mai da dietro a davanti).
          if (!ball.inLane && segmentsIntersect(prevX, prevY, ball.x, ball.y, f.px, f.py, tipX, tipY)) {
            const prevSide = (prevX - f.px) * front.x + (prevY - f.py) * front.y;
            if (prevSide >= 0) {
              ball.x = prevX + front.x * 0.6;
              ball.y = prevY + front.y * 0.6;
              const vnFront = ball.vx * front.x + ball.vy * front.y;
              if (vnFront < 0) {
                ball.vx -= 1.45 * vnFront * front.x;
                ball.vy -= 1.45 * vnFront * front.y;
              }
            }
          }

          const cp = closestPointOnSegment(ball.x, ball.y, f.px, f.py, tipX, tipY);
          const dx = ball.x - cp.x;
          const dy = ball.y - cp.y;
          const dist = Math.hypot(dx, dy);

          if (dist < minDist && dist > 0.0001) {
            const nx = dx / dist;
            const ny = dy / dist;
            // >= 0: pallina davanti alla paletta (sul tavolo) · < 0: pallina dietro (zona drain)
            let isFront = (dx * front.x + dy * front.y) >= 0;

            // Colpo "spazzato": se la paletta in questo frame è ruotata oltre la pallina,
            // la pallina era davanti nella posa precedente e va riportata davanti, mai nel drain.
            if (!isFront) {
              const prevFront = getFlipperFrontNormal(f.prevAngle);
              const prevTipX = f.px + Math.cos(f.prevAngle) * f.length;
              const prevTipY = f.py + Math.sin(f.prevAngle) * f.length;
              const prevCp = closestPointOnSegment(ball.x, ball.y, f.px, f.py, prevTipX, prevTipY);
              const wasInFront = ((ball.x - prevCp.x) * prevFront.x + (ball.y - prevCp.y) * prevFront.y) >= 0;
              if (wasInFront) {
                isFront = true;
                cp.x = prevCp.x;
                cp.y = prevCp.y;
                cp.t = prevCp.t;
              }
            }

            if (isFront) {
              ball.x = cp.x + front.x * (minDist + 0.5);
              ball.y = cp.y + front.y * (minDist + 0.5);
            } else {
              ball.x = cp.x + nx * (minDist + 0.5);
              ball.y = cp.y + ny * (minDist + 0.5);
            }

            const armDist = cp.t * f.length;
            const swingSpeed = Math.abs(f.angularVel) * armDist;
            const isMovingUp = (f.side === 'left' && f.angularVel < -0.5) || (f.side === 'right' && f.angularVel > 0.5);
            const isHeldAtTop = f.pressed && Math.abs(f.angle - f.activeAngle) < 0.14;
            // Una pallina che arriva da dietro non deve mai essere scagliata oltre la paletta
            const isActiveHit = (isMovingUp || isHeldAtTop) && isFront;

            const resX = isFront ? front.x : nx;
            const resY = isFront ? front.y : ny;
            const vn = ball.vx * resX + ball.vy * resY;
            if (vn < 0) {
              const bounce = isFront ? 1.55 : 0.85;
              ball.vx -= bounce * vn * resX;
              ball.vy -= bounce * vn * resY;
            }

            // Se la pallina si trova davvero dietro la paletta, la si lascia scendere nel drain
            if (!isFront && ball.vy < 40) {
              ball.vy = 40;
            }

            if (isActiveHit) {
              const boost = Math.min(720, 340 + swingSpeed * 0.75);
              ball.vx += resX * boost * 0.45 + (f.side === 'left' ? 75 : -75);
              ball.vy = -Math.max(460, Math.abs(ball.vy) + boost * 0.65);
              spawnParticles(cp.x, cp.y, '#f43f5e', 8);

              if (hasActiveCurse('BOUNCE_TAX')) {
                addChips(-15, cp.x, cp.y - 14, '#ef4444');
              } else if (tryTriggerSkill('flipperFrenzy')) {
                f.frenzyFlashTimer = 0.42;
                audio.playFlipperMultProc();
                spawnShockwave(cp.x, cp.y, '#fde047', 42);
                spawnShockwave(cp.x, cp.y, '#f43f5e', 26);
                spawnParticles(cp.x, cp.y, '#fde047', 14);
                spawnParticles(cp.x, cp.y, '#f43f5e', 10);
                spawnFloatingText(cp.x, cp.y - 36, 'FRENESIA!', '#fde047');
                addChips(gameState.skills.flipperFrenzy * 40, cp.x, cp.y - 12, '#fecdd3');
                addMult(gameState.skills.flipperFrenzy, cp.x, cp.y - 24, '#f43f5e');
              }
            }
          }
        }

        if (!ball.inLane && ball.vy < 40) {
          const enteredRamp = ramps.find(
            (r) => Math.hypot(ball.x - r.entryX, ball.y - r.entryY) < r.entryRadius
          );
          if (enteredRamp) {
            ball.onRamp = enteredRamp;
            ball.rampProgress = 0;
            audio.playRamp();
            showBanner('SU PER LA RAMPA!');
            break;
          }
        }

        if (!ball.inLane) {
          const dTunnel = Math.hypot(ball.x - tunnel.inX, ball.y - tunnel.inY);
          if (dTunnel < tunnel.radius && !isRemovedByGambler('tunnel')) {
            ball.inTunnel = true;
            ball.tunnelTimer = 0.65;
            audio.playTunnel();
            spawnParticles(tunnel.inX, tunnel.inY, '#2dd4bf', 12);

            if (hasActiveCurse('CURSED_TUNNEL')) {
              const lost = Math.floor(gameState.chips * 0.5);
              addChips(-lost, tunnel.inX, tunnel.inY - 14, '#ef4444');
              showBanner('TUNNEL MALEDETTO! -50% PUNTI');
            } else {
              showBanner('NEL TUNNEL...');
            }
            break;
          }
        }

        for (let i = 0; i < pellets.length; i++) {
          const p = pellets[i];
          if (p.cooldown > 0) continue;
          if (Math.hypot(ball.x - p.x, ball.y - p.y) < ball.radius + p.radius + 2) {
            p.cooldown = 4.2;
            gameState.spheresCollectedRun++;
            audio.playPellet();
            const pColor = gameState.skills.densePellets > 0 ? '#38bdf8' : '#e8e2d8';
            spawnParticles(p.x, p.y, pColor, 6);

            const pts = 45 + gameState.skills.densePellets * 35;
            addChips(pts, p.x, p.y - 8, pColor);

            gameState.pelletComboCounter++;
            if (gameState.skills.pelletSynergy > 0) {
              const req = gameState.skills.pelletSynergy === 1 ? 6 : 4;
              if (gameState.pelletComboCounter % req === 0 && tryTriggerSkill('pelletSynergy')) {
                spawnShockwave(p.x, p.y, '#818cf8', 26);
                addMult(1, p.x, p.y - 20, '#a5b4fc');
              }
            }
          }
        }

        for (let i = 0; i < goldSpheres.length; i++) {
          const g = goldSpheres[i];
          if (g.cooldown > 0) continue;
          if (Math.hypot(ball.x - g.x, ball.y - g.y) < ball.radius + g.radius + 2) {
            g.cooldown = 7.5;
            gameState.spheresCollectedRun++;
            audio.playCoin();
            spawnShockwave(g.x, g.y, '#facc15', 30);
            spawnParticles(g.x, g.y, '#facc15', 11);

            const cashGain = 2 + gameState.skills.rustedMint;
            gameState.money += cashGain;
            spawnFloatingText(g.x, g.y - 10, `+$${cashGain}`, '#fde047');

            if (gameState.skills.rustedMint > 0) {
              addChips(gameState.skills.rustedMint * 60, g.x, g.y + 8, '#fbbf24');
            }
            if (tryTriggerSkill('goldenMultiplier')) {
              addMult(gameState.skills.goldenMultiplier, g.x, g.y - 22, '#facc15');
            }
            updateHUD();
          }
        }

        for (let i = 0; i < greenSpheres.length; i++) {
          const gr = greenSpheres[i];
          if (gr.cooldown > 0) continue;
          if (Math.hypot(ball.x - gr.x, ball.y - gr.y) < ball.radius + gr.radius + 2) {
            gr.cooldown = 9.0;
            gameState.spheresCollectedRun++;
            activateGreenOrbPower();
          }
        }

        // Drain a tutta larghezza (esclusa la corsia di lancio): anche gli outlane
        // scaricano correttamente senza incastrare la pallina nelle tasche laterali
        if (!ball.inLane && ball.y > 636 && ball.x > 30 && ball.x < 396) {
          handleBallDrain();
          break;
        }
        if (ball.y > TABLE_H + 10) {
          handleBallDrain();
          break;
        }
      }

      // Anti-incastro: se la pallina resta quasi ferma sul fondo (con palette a riposo)
      // viene sbloccata con una piccola spinta verso il centro del tavolo
      const anyFlipperPressed = flippers.some((f) => f.pressed);
      const currentSpeed = Math.hypot(ball.vx, ball.vy);
      if (
        !anyFlipperPressed &&
        !ball.waitingOnPlunger &&
        !ball.inLane &&
        !ball.inTunnel &&
        !ball.onRamp &&
        !gameState.ballDraining &&
        currentSpeed < 16
      ) {
        ball.stallTimer = (ball.stallTimer || 0) + dt;
        if (ball.stallTimer > 1.8) {
          ball.stallTimer = 0;
          ball.vx = ball.x < 212 ? 130 : -130;
          ball.vy = 210;
          spawnParticles(ball.x, ball.y, '#fbbf24', 8);
          spawnShockwave(ball.x, ball.y, '#fbbf24', 26);
        }
      } else {
        ball.stallTimer = 0;
      }

      if (!ball.waitingOnPlunger && !ball.inTunnel) {
        ballTrail.push({ x: ball.x, y: ball.y, alpha: 0.7 });
        if (ballTrail.length > 10) ballTrail.shift();
      }
      ballTrail.forEach((t) => {
        t.alpha -= dt * 2.8;
      });
      ballTrail = ballTrail.filter((t) => t.alpha > 0);

      // Minigiochi dei Boss III (Space Invaders, Pac-Man, Tetris, Bubble Bobble)
      updateBossMinigame(dt);
    }

    /**
     * =========================================================================
     * RENDERING 2D RETRÒ DEL TAVOLO DA FLIPPER + BARRIERE LASER ANTE IV+
     * =========================================================================
     */
    function drawTable() {
      const enc = getCurrentEncounter();
      const isBossIII = enc.isFinalBoss;

      ctx.save();
      // Compressione orizzontale del tavolo (flipper più stretto)
      ctx.scale(TABLE_SQUEEZE, 1);

      // E.T.: tavolo capovolto, la pallina sembra cadere verso l'alto
      if (hasActiveCurse('ET_INVERTED')) {
        ctx.translate(0, TABLE_H);
        ctx.scale(1, -1);
      }
      if (gameState.roundFinishing && gameState.finishCamScale > 1.001) {
        const z = gameState.finishCamScale;
        const clampedX = Math.max(TABLE_W / (2 * z), Math.min(TABLE_W - TABLE_W / (2 * z), gameState.finishFocusX));
        const clampedY = Math.max(TABLE_H / (2 * z), Math.min(TABLE_H - TABLE_H / (2 * z), gameState.finishFocusY));
        ctx.translate(TABLE_W / 2, TABLE_H / 2);
        ctx.scale(z, z);
        ctx.translate(-clampedX, -clampedY);
      }

      // Palette del tavolo per boss: blu notte spento, ruggine, rosso desaturato
      const bossIdx = enc.isFinalBoss ? 3 : gameState.manche;
      const tablePalette = bossIdx === 3
        ? { bg: '#0a0708', glow: 'rgba(96, 52, 52, 0.20)', frame: '#3a2a2a', ring: 'rgba(70, 48, 48, 0.55)' }
        : bossIdx === 2
          ? { bg: '#080706', glow: 'rgba(98, 66, 44, 0.18)', frame: '#393026', ring: 'rgba(74, 60, 46, 0.55)' }
          : { bg: '#06080a', glow: 'rgba(58, 76, 98, 0.20)', frame: '#26303a', ring: 'rgba(46, 60, 74, 0.55)' };

      ctx.fillStyle = tablePalette.bg;
      ctx.fillRect(0, 0, TABLE_W, TABLE_H);

      const grad = ctx.createRadialGradient(212, 270, 20, 212, 300, 320);
      grad.addColorStop(0, tablePalette.glow);
      grad.addColorStop(1, 'rgba(8, 8, 8, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(26, 38, 372, 626);

      ctx.strokeStyle = tablePalette.frame;
      ctx.lineWidth = 2;
      ctx.strokeRect(64, 102, 296, 314);

      ctx.beginPath();
      ctx.arc(212, 224, 92, 0, Math.PI * 2);
      ctx.strokeStyle = tablePalette.ring;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = 'bold 15px "Silkscreen", monospace';
      ctx.fillStyle = isBossIII ? 'rgba(220, 38, 38, 0.34)' : 'rgba(130, 120, 106, 0.24)';
      ctx.fillText(`ANTE ${enc.anteRoman}`, 212, 366);
      ctx.font = 'bold 14px "Silkscreen", monospace';
      ctx.fillText(`BOSS ${enc.roman}`, 212, 390);
      ctx.restore();

      ctx.fillStyle = isBossIII ? 'rgba(90, 18, 18, 0.34)' : 'rgba(56, 18, 18, 0.28)';
      ctx.fillRect(60, 612, 300, 52);
      ctx.font = 'bold 12px "Silkscreen", monospace';
      ctx.fillStyle = isBossIII ? '#9e3333' : '#5e2323';
      ctx.textAlign = 'center';
      ctx.fillText('DRAIN', 212, 652);

      // Rampe presenti sul tavolo (sinistra grande, destra più corta)
      const rampLvl = Math.min(3, gameState.skills.rampMastery || 0);
      const rampTiers = [
        { base: isBossIII ? 'rgba(120, 53, 35, 0.42)' : 'rgba(92, 74, 54, 0.42)', line: isBossIII ? 'rgba(180, 83, 60, 0.28)' : 'rgba(138, 114, 86, 0.28)' },
        { base: 'rgba(168, 112, 58, 0.45)', line: 'rgba(214, 168, 104, 0.30)' },
        { base: 'rgba(196, 138, 68, 0.48)', line: 'rgba(230, 190, 128, 0.36)' },
        { base: 'rgba(220, 168, 92, 0.52)', line: 'rgba(246, 214, 162, 0.42)' }
      ];
      const rampTier = rampTiers[rampLvl];
      const hasRampSkill = rampLvl > 0;
      ramps.forEach((r) => {
        const isSmallRamp = r.id === 'right';
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(r.path[0].x, r.path[0].y);
        for (let i = 1; i < r.path.length; i++) {
          ctx.lineTo(r.path[i].x, r.path[i].y);
        }
        const rampBaseColor = rampTier.base;
        ctx.strokeStyle = rampBaseColor;
        ctx.lineWidth = isSmallRamp ? 12 : 17;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (hasRampSkill) {
          ctx.shadowColor = 'rgba(214, 168, 104, 0.45)';
          ctx.shadowBlur = 4 + rampLvl * 4;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.strokeStyle = rampTier.line;
        ctx.lineWidth = isSmallRamp ? 4 : 6;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(r.entryX, r.entryY, isSmallRamp ? 11 : 14, 0, Math.PI * 2);
        ctx.fillStyle = isSmallRamp ? '#7d5b2a' : '#9c6b25';
        ctx.fill();
        ctx.strokeStyle = hasRampSkill ? '#fde047' : '#d4ad63';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#120d05';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('▲', r.entryX, r.entryY + 4);
        ctx.restore();
      });

      // Portali Tunnel IN / OUT (non disegnati se il Ludopatico ha rubato il tunnel)
      if (!isRemovedByGambler('tunnel')) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(tunnel.outX, tunnel.outY, 16, 0, Math.PI * 2);
        ctx.fillStyle = '#0d1712';
        ctx.fill();
        ctx.strokeStyle = gameState.skills.tunnelEcho > 0 ? '#2dd4bf' : '#4f735c';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = gameState.skills.tunnelEcho > 0 ? '#99f6e4' : '#7da88d';
        ctx.font = 'bold 10px "Silkscreen", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('OUT', tunnel.outX, tunnel.outY + 3.5);

        ctx.beginPath();
        ctx.arc(tunnel.inX, tunnel.inY, 16, 0, Math.PI * 2);
        ctx.fillStyle = '#1a0c0c';
        ctx.fill();
        ctx.strokeStyle = gameState.skills.tunnelEcho > 0 ? '#2dd4bf' : (isBossIII ? '#dc2626' : '#8c3232');
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = isBossIII ? '#f87171' : '#c95b5b';
        ctx.fillText('IN', tunnel.inX, tunnel.inY + 3.5);
        ctx.restore();
      }

      // Barriere Laser in stile Jetpack Joyride
      if (laserBarriers.length > 0) {
        laserBarriers.forEach((l) => {
          const st = getLaserState(l);
          ctx.save();

          if (st.isFiring) {
            ctx.beginPath();
            ctx.moveTo(l.x1, l.y1);
            ctx.lineTo(l.x2, l.y2);
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.38)';
            ctx.lineWidth = 11;
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(l.x1, l.y1);
            ctx.lineTo(l.x2, l.y2);
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 5;
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(l.x1, l.y1);
            ctx.lineTo(l.x2, l.y2);
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 2;
            ctx.stroke();
          } else if (st.isWarning) {
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(l.x1, l.y1);
            ctx.lineTo(l.x2, l.y2);
            ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.setLineDash([]);
          }

          [
            { x: l.x1, y: l.y1 },
            { x: l.x2, y: l.y2 }
          ].forEach((node) => {
            ctx.beginPath();
            ctx.arc(node.x, node.y, 5.5, 0, Math.PI * 2);
            ctx.fillStyle = st.isFiring ? '#7f1d1d' : '#1f1c18';
            ctx.fill();
            ctx.strokeStyle = st.isFiring ? '#fca5a5' : (st.isWarning ? '#facc15' : '#6b6357');
            ctx.lineWidth = 1.8;
            ctx.stroke();
          });

          ctx.restore();
        });
      }

      // Pareti metalliche + scivoli inferiori sotto i perni delle palette
      ctx.save();
      ctx.strokeStyle = isBossIII ? '#6e3a3a' : '#595349';
      ctx.lineWidth = 3;
      ctx.lineCap = 'square';
      walls.forEach((w) => {
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1);
        ctx.lineTo(w.x2, w.y2);
        ctx.stroke();
      });

      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#3b6e52';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(398, 42);
      ctx.lineTo(398, 108);
      ctx.stroke();
      ctx.restore();

      // Fionde laterali (triangoli con perni, speculari)
      slingshots.forEach((s) => {
        // Colore e bagliore delle fionde in base al livello dell'abilità
        const slLvl = Math.min(3, gameState.skills.slingshotOverdrive || 0);
        const slingTiers = [
          { edge: isBossIII ? '#a5524a' : '#8a5a44', glow: 'rgba(150, 110, 84, 0)' },
          { edge: '#a9714c', glow: 'rgba(190, 132, 92, 0.32)' },
          { edge: '#c08a5a', glow: 'rgba(214, 160, 104, 0.44)' },
          { edge: '#d9a86e', glow: 'rgba(235, 196, 138, 0.58)' }
        ];
        const st = slingTiers[slLvl];
        const activeCol = s.hitTimer > 0 ? '#f2dec2' : st.edge;
        const baseCol = s.hitTimer > 0 ? '#c99a6b' : '#3b2a22';
        const midX = (s.x1 + s.x2) / 2;
        const midY = (s.y1 + s.y2) / 2;
        const dx = s.x2 - s.x1;
        const dy = s.y2 - s.y1;
        const len = Math.hypot(dx, dy) || 1;
        let nx = -dy / len;
        let ny = dx / len;
        if (nx * (212 - midX) + ny * (320 - midY) < 0) {
          nx = -nx;
          ny = -ny;
        }
        const apexX = midX + nx * 24;
        const apexY = midY + ny * 24;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.lineTo(apexX, apexY);
        ctx.closePath();
        ctx.fillStyle = s.hitTimer > 0
          ? (slLvl > 0 ? 'rgba(217, 168, 110, 0.40)' : 'rgba(190, 150, 96, 0.34)')
          : 'rgba(28, 15, 11, 0.92)';
        ctx.fill();
        if (slLvl > 0) {
          ctx.shadowColor = st.glow;
          ctx.shadowBlur = 6 + slLvl * 4;
        }
        ctx.strokeStyle = activeCol;
        ctx.lineWidth = s.hitTimer > 0 ? 4 : 3;
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Perni di ancoraggio
        [{ x: s.x1, y: s.y1 }, { x: s.x2, y: s.y2 }].forEach((node) => {
          ctx.beginPath();
          ctx.arc(node.x, node.y, 4, 0, Math.PI * 2);
          ctx.fillStyle = s.hitTimer > 0 ? '#fde68a' : '#c4bdb0';
          ctx.fill();
          ctx.strokeStyle = '#140d0a';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        });
        ctx.restore();
      });

      // Ruote a pale (stile ruota di battello) nei buchi laterali del drain
      spinners.forEach((s) => {
        const tuned = (gameState.skills.spinnerTuning || 0) > 0;
        const inwardAng = s.x < TABLE_W / 2 ? 0 : Math.PI;
        ctx.save();
        ctx.translate(s.x, s.y);

        // Bocca d'ingresso fissa rivolta verso il centro del tavolo
        ctx.beginPath();
        ctx.arc(0, 0, s.radius + 5, inwardAng - 0.75, inwardAng + 0.75);
        ctx.strokeStyle = tuned ? 'rgba(226, 205, 158, 0.85)' : 'rgba(180, 156, 116, 0.6)';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Due alette che guidano la pallina nell'imbocco
        ctx.beginPath();
        ctx.moveTo(Math.cos(inwardAng - 0.75) * (s.radius + 5), Math.sin(inwardAng - 0.75) * (s.radius + 5));
        ctx.lineTo(Math.cos(inwardAng - 1.0) * (s.radius + 12), Math.sin(inwardAng - 1.0) * (s.radius + 12));
        ctx.moveTo(Math.cos(inwardAng + 0.75) * (s.radius + 5), Math.sin(inwardAng + 0.75) * (s.radius + 5));
        ctx.lineTo(Math.cos(inwardAng + 1.0) * (s.radius + 12), Math.sin(inwardAng + 1.0) * (s.radius + 12));
        ctx.strokeStyle = 'rgba(140, 118, 84, 0.75)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Parte rotante: cerchio, pale e mozzo
        ctx.rotate(s.angle);
        ctx.beginPath();
        ctx.arc(0, 0, s.radius, 0, Math.PI * 2);
        ctx.strokeStyle = tuned ? '#d8c08a' : '#9c855c';
        ctx.lineWidth = 2;
        if (tuned) {
          ctx.shadowColor = 'rgba(216, 192, 138, 0.5)';
          ctx.shadowBlur = 8;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        const paddles = 6;
        for (let i = 0; i < paddles; i++) {
          ctx.save();
          ctx.rotate((i / paddles) * Math.PI * 2);
          ctx.beginPath();
          ctx.moveTo(s.radius * 0.55, -1.6);
          ctx.lineTo(s.radius, -3.2);
          ctx.lineTo(s.radius, 3.2);
          ctx.lineTo(s.radius * 0.55, 1.6);
          ctx.closePath();
          ctx.fillStyle = tuned ? '#8f7549' : '#6f5a3c';
          ctx.fill();
          ctx.strokeStyle = '#3a2f22';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }

        ctx.beginPath();
        ctx.arc(0, 0, s.radius * 0.26, 0, Math.PI * 2);
        ctx.fillStyle = tuned ? '#cbb184' : '#8a7350';
        ctx.fill();
        ctx.strokeStyle = '#3a2f22';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.restore();
      });

      // Funghi respingenti (colore e bagliore in base alle abilità possedute)
      const bumperLvl = Math.min(4, Math.max(gameState.skills.bumperPower || 0, gameState.skills.bumperMult || 0));
      const bumperTiers = [
        { ring: isBossIII ? '#9c4038' : '#782626', core: '#5c4620', glow: 'rgba(160, 90, 80, 0)' },
        { ring: '#a3503f', core: '#8a6230', glow: 'rgba(190, 110, 90, 0.35)' },
        { ring: '#b25c46', core: '#a2702c', glow: 'rgba(205, 125, 95, 0.45)' },
        { ring: '#c06a4e', core: '#b87c2e', glow: 'rgba(220, 142, 105, 0.55)' },
        { ring: '#cf7a56', core: '#c98a34', glow: 'rgba(235, 160, 118, 0.65)' }
      ];
      const bumperTier = bumperTiers[bumperLvl];
      bumpers.forEach((b) => {
        const scale = b.hitTimer > 0 ? 1.12 : 1.0;
        const hasBumperSkill = gameState.skills.bumperPower > 0;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.scale(scale, scale);

        if (bumperLvl > 0 && b.hitTimer <= 0) {
          ctx.beginPath();
          ctx.arc(0, 0, b.radius + 3.5, 0, Math.PI * 2);
          ctx.strokeStyle = bumperTier.glow;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = b.hitTimer > 0 ? (b.isExtra ? '#065f46' : '#7f1d1d') : (b.isExtra ? '#0b291e' : '#2b1212');
        ctx.fill();
        ctx.strokeStyle = b.hitTimer > 0
          ? (b.isExtra ? '#a7f3d0' : '#e0a090')
          : (b.isExtra ? '#34d399' : bumperTier.ring);
        ctx.lineWidth = 3;
        if (bumperLvl > 0 && !b.isExtra && b.hitTimer <= 0) {
          ctx.shadowColor = bumperTier.glow;
          ctx.shadowBlur = 6 + bumperLvl * 3;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.beginPath();
        ctx.arc(0, 0, b.radius * 0.52, 0, Math.PI * 2);
        ctx.fillStyle = b.hitTimer > 0 ? '#fde047' : (b.isExtra ? '#10b981' : (hasBumperSkill ? bumperTier.core : '#5c4620'));
        ctx.fill();
        ctx.restore();
      });

      // Sfere Bianche
      pellets.forEach((p) => {
        if (p.cooldown > 0) return;
        const glow = 0.8 + Math.sin(p.pulse) * 0.2;
        const denseActive = gameState.skills.densePellets > 0;
        ctx.fillStyle = denseActive ? `rgba(56, 189, 248, ${glow})` : `rgba(224, 216, 204, ${glow})`;
        ctx.fillRect(Math.round(p.x - 3), Math.round(p.y - 3), 6, 6);
        ctx.fillStyle = denseActive ? '#e0f2fe' : '#ffffff';
        ctx.fillRect(Math.round(p.x - 2), Math.round(p.y - 2), 3, 3);
      });

      // Sfere Dorate ($)
      goldSpheres.forEach((g) => {
        if (g.cooldown > 0) return;
        ctx.save();
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#8c6223';
        ctx.fill();
        ctx.strokeStyle = gameState.skills.goldenMultiplier > 0 ? '#fde047' : '#d4ad63';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#f5ebd6';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('$', g.x, g.y + 3.5);
        ctx.restore();
      });

      // Sfere Verdi Poteri
      greenSpheres.forEach((gr) => {
        if (gr.cooldown > 0) return;
        const rPulse = gr.radius + Math.sin(gr.pulse) * 1.2;
        ctx.save();
        ctx.beginPath();
        ctx.arc(gr.x, gr.y, rPulse, 0, Math.PI * 2);
        ctx.fillStyle = '#065f46';
        ctx.fill();
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#a7f3d0';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('★', gr.x, gr.y + 3.5);
        ctx.restore();
      });

      // Onde d'urto
      shockwaves.forEach((sw) => {
        const progress = 1 - sw.life / sw.maxLife;
        const r = sw.radius + (sw.maxRadius - sw.radius) * progress;
        ctx.save();
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      });

      // Palette
      flippers.forEach((f) => {
        const tipX = f.px + Math.cos(f.angle) * f.length;
        const tipY = f.py + Math.sin(f.angle) * f.length;
        const frLvl = Math.min(3, gameState.skills.flipperFrenzy || 0);
        const flipTiers = [
          { outer: isBossIII ? '#8a3434' : '#5f2323', inner: f.pressed ? '#b06a6a' : '#824a4a', glow: 'rgba(150, 90, 90, 0)' },
          { outer: '#7a2f36', inner: f.pressed ? '#c07a80' : '#9a4a52', glow: 'rgba(180, 96, 106, 0.25)' },
          { outer: '#8f3838', inner: f.pressed ? '#cf8a8a' : '#a85454', glow: 'rgba(200, 112, 112, 0.35)' },
          { outer: '#a8443a', inner: f.pressed ? '#e0a08f' : '#bb6350', glow: 'rgba(224, 140, 120, 0.45)' }
        ];
        const ft = flipTiers[frLvl];
        const isFrenzyGlowing = f.frenzyFlashTimer > 0;

        ctx.save();
        if (isFrenzyGlowing) {
          ctx.beginPath();
          ctx.moveTo(f.px, f.py);
          ctx.lineTo(tipX, tipY);
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
          ctx.lineWidth = 22;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.moveTo(f.px, f.py);
        ctx.lineTo(tipX, tipY);
        ctx.strokeStyle = isFrenzyGlowing ? '#fde047' : ft.outer;
        ctx.lineWidth = isFrenzyGlowing ? 15 : 13;
        ctx.lineCap = 'round';
        if (!isFrenzyGlowing && frLvl > 0) {
          ctx.shadowColor = ft.glow;
          ctx.shadowBlur = 8 + frLvl * 4;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.beginPath();
        ctx.moveTo(f.px, f.py);
        ctx.lineTo(tipX, tipY);
        ctx.strokeStyle = isFrenzyGlowing ? '#ffffff' : ft.inner;
        ctx.lineWidth = isFrenzyGlowing ? 7 : 5;
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(f.px, f.py, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = isFrenzyGlowing ? '#fde047' : '#c4bdb0';
        ctx.fill();
        ctx.restore();
      });

      // Barra di caricamento molla + zona di lancio perfetto
      if ((plunger.charging || ball.waitingOnPlunger) && gameState.phase === 'PLAYING') {
        const barH = 52;
        const barY = 590;
        const ratio = Math.max(0, Math.min(1, plunger.pull / plunger.maxPull));
        const launchLvl = gameState.skills.perfectLaunch || 0;
        ctx.save();
        ctx.fillStyle = '#141311';
        ctx.fillRect(plunger.x - 15, barY, 6, barH);
        const fillH = Math.round(barH * ratio);
        ctx.fillStyle = ratio > 0.78 ? '#d1726b' : '#c8b184';
        ctx.fillRect(plunger.x - 15, barY + (barH - fillH), 6, fillH);

        if (launchLvl > 0) {
          const zone = evaluatePerfectLaunch(0.88, launchLvl);
          const zTop = barY + barH * (1 - zone.max);
          const zH = Math.max(3, barH * (zone.max - zone.min));
          ctx.fillStyle = 'rgba(243, 217, 138, 0.92)';
          ctx.fillRect(plunger.x - 21, zTop, 5, zH);
          ctx.strokeStyle = 'rgba(255, 245, 210, 0.65)';
          ctx.lineWidth = 1;
          ctx.strokeRect(plunger.x - 21.5, zTop - 0.5, 6, zH + 1);
        }
        ctx.restore();
      }

      // Molla di lancio
      const springTopY = plunger.baseY + plunger.pull * 0.48;
      const springBottomY = 656;
      ctx.save();
      ctx.strokeStyle = '#736c61';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const coils = 6;
      for (let i = 0; i <= coils; i++) {
        const cy = springTopY + ((springBottomY - springTopY) / coils) * i;
        const cx = plunger.x + (i % 2 === 0 ? -6 : 6);
        if (i === 0) ctx.moveTo(plunger.x, cy);
        else ctx.lineTo(cx, cy);
      }
      ctx.stroke();

      ctx.fillStyle = plunger.charging ? '#e0b865' : '#8c6223';
      ctx.fillRect(plunger.x - 9, springTopY - 6, 18, 6);
      ctx.restore();

      // Palline Extra della Multipalla Verde
      extraBalls.forEach((eb) => {
        eb.trail.forEach((t, idx) => {
          const ratio = (idx + 1) / eb.trail.length;
          ctx.beginPath();
          ctx.arc(t.x, t.y, eb.radius * ratio * 0.85, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(74, 222, 128, 0.35)';
          ctx.fill();
        });

        ctx.save();
        ctx.beginPath();
        ctx.arc(eb.x, eb.y, eb.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#4ade80';
        ctx.fill();
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(eb.x - 2.5), Math.round(eb.y - 2.5), 2.5, 2.5);
        ctx.restore();
      });

      // Scia e particellari graduali della pallina principale
      const heatRatio = getIncandescenceRatio();
      spawnGradualHeatParticles(heatRatio);

      ballTrail.forEach((t, idx) => {
        const ratio = (idx + 1) / ballTrail.length;
        ctx.beginPath();
        ctx.arc(t.x, t.y, ball.radius * ratio * 0.85, 0, Math.PI * 2);
        if (heatRatio > 0.35) {
          ctx.fillStyle = `rgba(251, 146, 60, ${t.alpha * (0.28 + heatRatio * 0.35)})`;
        } else if (ball.undeadActive) {
          ctx.fillStyle = `rgba(192, 132, 252, ${t.alpha * 0.42})`;
        } else if (ball.giantActive) {
          ctx.fillStyle = `rgba(74, 222, 128, ${t.alpha * 0.42})`;
        } else {
          ctx.fillStyle = gameState.activeGreenPower
            ? gameState.activeGreenPower.trailColor
            : `rgba(214, 207, 194, ${t.alpha * 0.35})`;
        }
        ctx.fill();
      });

      // Pallina principale (nascosta quando esplode a fine round o per eccesso di calore)
      if (!ball.inTunnel && !gameState.ballDraining && !gameState.finishExploded && !ball.overheatBursting) {
        const jitterX = heatRatio > 0.25 ? (Math.random() - 0.5) * heatRatio * 3.6 : 0;
        const jitterY = heatRatio > 0.25 ? (Math.random() - 0.5) * heatRatio * 3.6 : 0;
        const bx = ball.x + jitterX;
        const by = ball.y + jitterY;

        ctx.save();
        if (heatRatio > 0.01) {
          const auraR = ball.radius + 1.5 + Math.pow(heatRatio, 0.9) * 16;
          const aura = ctx.createRadialGradient(bx, by, ball.radius * 0.2, bx, by, auraR);
          aura.addColorStop(0, `rgba(254, 249, 195, ${Math.min(0.95, Math.pow(heatRatio, 1.15) * 0.9)})`);
          aura.addColorStop(0.45, `rgba(251, 146, 60, ${Math.min(0.88, heatRatio * 0.76)})`);
          aura.addColorStop(0.78, `rgba(220, 38, 38, ${Math.min(0.76, 0.04 + heatRatio * 0.64)})`);
          aura.addColorStop(1, 'rgba(220, 38, 38, 0)');
          ctx.beginPath();
          ctx.arc(bx, by, auraR, 0, Math.PI * 2);
          ctx.fillStyle = aura;
          ctx.fill();
        }

        // Alone dell'abilità attiva: rende visibile il proc
        if (ball.procTimer > 0) {
          const k = ball.procTimer / (ball.procDuration || 0.45);
          const ringR = ball.radius + 6 + (1 - k) * 14;
          ctx.beginPath();
          ctx.arc(bx, by, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = ball.procColor;
          ctx.globalAlpha = Math.max(0, k) * 0.85;
          ctx.lineWidth = 2.2;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(bx, by, ringR * 0.7, 0, Math.PI * 2);
          ctx.globalAlpha = Math.max(0, k) * 0.45;
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // Lingue di fuoco a crescita continua e fitta gradazione cromatica
        if (heatRatio > 0.04) {
          const flameCount = Math.floor(3 + heatRatio * 15);
          const nowSec = performance.now() * 0.011;
          for (let fi = 0; fi < flameCount; fi++) {
            const baseAng = (fi / flameCount) * Math.PI * 2 + Math.sin(nowSec + fi * 1.7) * 0.22;
            const flicker = 0.68 + 0.32 * Math.sin(nowSec * 1.75 + fi * 2.3);
            const flameLen = (1.4 + Math.pow(heatRatio, 1.1) * 16.5) * flicker;
            const flameW = (1.1 + heatRatio * 3.2) * flicker;
            const startR = ball.radius * (0.65 + heatRatio * 0.14);

            const sx = bx + Math.cos(baseAng) * startR;
            const sy = by + Math.sin(baseAng) * startR;
            const tipX = bx + Math.cos(baseAng - 0.07) * (startR + flameLen);
            const tipY = by + Math.sin(baseAng - 0.07) * (startR + flameLen) - heatRatio * 4.5;

            const perpX = -Math.sin(baseAng) * flameW;
            const perpY = Math.cos(baseAng) * flameW;

            ctx.beginPath();
            ctx.moveTo(sx + perpX, sy + perpY);
            ctx.quadraticCurveTo(
              (sx + tipX) * 0.5 + perpX * 0.5,
              (sy + tipY) * 0.5 + perpY * 0.5,
              tipX,
              tipY
            );
            ctx.quadraticCurveTo(
              (sx + tipX) * 0.5 - perpX * 0.5,
              (sy + tipY) * 0.5 - perpY * 0.5,
              sx - perpX,
              sy - perpY
            );
            ctx.closePath();

            if (heatRatio >= 0.82) {
              ctx.fillStyle = fi % 2 === 0 ? '#fef9c3' : '#fde047';
            } else if (heatRatio >= 0.62) {
              ctx.fillStyle = fi % 2 === 0 ? '#fde047' : '#fb923c';
            } else if (heatRatio >= 0.42) {
              ctx.fillStyle = fi % 2 === 0 ? '#fb923c' : '#f97316';
            } else if (heatRatio >= 0.22) {
              ctx.fillStyle = fi % 2 === 0 ? '#ef4444' : '#ea580c';
            } else {
              ctx.fillStyle = fi % 2 === 0 ? '#b91c1c' : '#991b1b';
            }
            ctx.fill();
          }
        }

        ctx.beginPath();
        ctx.arc(bx, by, ball.radius, 0, Math.PI * 2);
        if (heatRatio >= 0.88) {
          ctx.fillStyle = '#fef9c3';
        } else if (heatRatio >= 0.72) {
          ctx.fillStyle = '#fde047';
        } else if (heatRatio >= 0.54) {
          ctx.fillStyle = '#fb923c';
        } else if (heatRatio >= 0.36) {
          ctx.fillStyle = '#f97316';
        } else if (heatRatio >= 0.18) {
          ctx.fillStyle = '#dc2626';
        } else if (heatRatio >= 0.04) {
          ctx.fillStyle = '#991b1b';
        } else if (ball.undeadActive) {
          ctx.fillStyle = '#c084fc';
        } else if (ball.giantActive) {
          ctx.fillStyle = '#4ade80';
        } else if (gameState.activeGreenPower) {
          ctx.fillStyle = gameState.activeGreenPower.ballTint;
        } else {
          ctx.fillStyle = '#d6cfc2';
        }
        ctx.fill();

        ctx.strokeStyle = heatRatio > 0.35
          ? '#7f1d1d'
          : (ball.undeadActive ? '#3b0764' : (ball.giantActive ? '#052e16' : '#141311'));
        ctx.lineWidth = (heatRatio > 0.4 || ball.giantActive || ball.undeadActive) ? 2 : 1.5;
        ctx.stroke();

        // Palla di Ferro: finitura metallica con bullone centrale
        if (gameState.skills.ironBall > 0 && !ball.giantActive && !ball.undeadActive && !gameState.activeGreenPower && heatRatio < 0.04) {
          const mg = ctx.createRadialGradient(bx - ball.radius * 0.35, by - ball.radius * 0.35, 1, bx, by, ball.radius);
          mg.addColorStop(0, '#eceff2');
          mg.addColorStop(0.55, '#a9aeb6');
          mg.addColorStop(1, '#4a4e55');
          ctx.beginPath();
          ctx.arc(bx, by, ball.radius, 0, Math.PI * 2);
          ctx.fillStyle = mg;
          ctx.fill();
          ctx.strokeStyle = '#6f747c';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(bx, by, ball.radius * 0.32, 0, Math.PI * 2);
          ctx.fillStyle = '#8b9098';
          ctx.fill();
        }

        ctx.fillStyle = '#ffffff';
        const glOff = ball.giantActive ? 4 : 3;
        const glSize = ball.giantActive ? 4 : 3;
        ctx.fillRect(Math.round(bx - glOff), Math.round(by - glOff), glSize, glSize);
        ctx.restore();
      }

      // Minigiochi dei Boss III (sopra tavolo e pallina)
      drawBossMinigame(ctx);

      // Particelle
      particles.forEach((pt) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
        ctx.restore();
      });

      // Testi fluttuanti
      floatingTexts.forEach((ft) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.font = 'bold 13px "Silkscreen", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#000000';
        ctx.fillText(ft.text, Math.round(ft.x + 1), Math.round(ft.y + 1));
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
        ctx.restore();
      });

      ctx.restore();
    }

    /**
     * =========================================================================
     * LOOP PRINCIPALE + ANIMAZIONE LOGO PINBALL ATOMICO
     * =========================================================================
     */
    const atomCanvas = document.getElementById('menu-atom-canvas');
    const atomCtx = atomCanvas ? atomCanvas.getContext('2d') : null;
    let menuAnimTime = 0;

    function drawMenuAtomicLogo(dt) {
      if (!atomCtx) return;
      const overlay = document.getElementById('modal-overlay');
      const mainView = document.getElementById('main-menu-view');
      if (overlay.classList.contains('hidden') || mainView.classList.contains('hidden')) return;

      menuAnimTime += dt;
      const w = atomCanvas.width;
      const h = atomCanvas.height;
      const cx = w / 2;
      const cy = h / 2;

      atomCtx.clearRect(0, 0, w, h);

      // Singola orbita retrò con una sola pallina d'acciaio che gira attorno al logo
      const rx = 216;
      const ry = 52;
      const tiltAngle = -0.22;
      const t = menuAnimTime * 1.75;
      const isBallInFront = Math.sin(t) >= 0;

      const drawSingleOrbit = () => {
        atomCtx.save();
        atomCtx.translate(cx, cy);
        atomCtx.rotate(tiltAngle);
        atomCtx.beginPath();
        atomCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        atomCtx.strokeStyle = '#6b4d22';
        atomCtx.lineWidth = 2;
        atomCtx.setLineDash([5, 4]);
        atomCtx.stroke();
        atomCtx.setLineDash([]);
        atomCtx.restore();
      };

      const drawOrbitingBall = () => {
        atomCtx.save();
        atomCtx.translate(cx, cy);
        atomCtx.rotate(tiltAngle);

        // Scia retrò della singola pallina
        for (let i = 5; i >= 1; i--) {
          const tt = t - i * 0.085;
          const tx = Math.cos(tt) * rx;
          const ty = Math.sin(tt) * ry;
          atomCtx.beginPath();
          atomCtx.arc(tx, ty, 5.5 * (1 - i * 0.12), 0, Math.PI * 2);
          atomCtx.fillStyle = `rgba(214, 207, 194, ${0.28 - i * 0.045})`;
          atomCtx.fill();
        }

        const ex = Math.cos(t) * rx;
        const ey = Math.sin(t) * ry;
        const depthScale = 0.88 + ((Math.sin(t) + 1) * 0.5) * 0.28;
        const r = 6.2 * depthScale;

        atomCtx.beginPath();
        atomCtx.arc(ex, ey, r, 0, Math.PI * 2);
        atomCtx.fillStyle = '#d6cfc2';
        atomCtx.fill();
        atomCtx.strokeStyle = '#000000';
        atomCtx.lineWidth = 1.6;
        atomCtx.stroke();

        atomCtx.fillStyle = '#ffffff';
        atomCtx.fillRect(Math.round(ex - r * 0.42), Math.round(ey - r * 0.42), 2.5, 2.5);
        atomCtx.restore();
      };

      drawSingleOrbit();
      if (!isBallInFront) {
        drawOrbitingBall();
      }

      atomCtx.save();
      atomCtx.textAlign = 'center';
      atomCtx.textBaseline = 'middle';
      atomCtx.font = '700 66px "Pixelify Sans", sans-serif';

      atomCtx.fillStyle = '#000000';
      atomCtx.fillText('PINBALL', cx + 5, cy + 5);
      atomCtx.fillStyle = '#291c0d';
      atomCtx.fillText('PINBALL', cx + 2, cy + 2);

      atomCtx.fillStyle = '#d9cfbe';
      atomCtx.fillText('PINBALL', cx, cy);
      atomCtx.strokeStyle = '#735324';
      atomCtx.lineWidth = 2;
      atomCtx.strokeText('PINBALL', cx, cy);
      atomCtx.restore();

      if (isBallInFront) {
        drawOrbitingBall();
      }
    }

    function togglePauseMenu() {
      const pauseModal = document.getElementById('modal-pause');
      const settingsModal = document.getElementById('modal-audio-settings');
      if (!pauseModal) return;

      if (gameState.phase === 'PLAYING') {
        gameState.phase = 'PAUSED';
        audio.setPausedMute(true);
        flippers.forEach((f) => { f.pressed = false; });
        plunger.charging = false;
        pauseModal.classList.remove('hidden');
        refreshI18n(true);
      } else if (gameState.phase === 'PAUSED') {
        if (settingsModal) settingsModal.classList.add('hidden');
        pauseModal.classList.add('hidden');
        gameState.phase = 'PLAYING';
        audio.setPausedMute(false);
        audio.playMechanicalClick(1.0);
      }
    }

    let lastFrameTime = 0;

    function gameLoop(timestamp) {
      const dt = lastFrameTime ? Math.min(0.05, (timestamp - lastFrameTime) / 1000) : 0.016;
      lastFrameTime = timestamp;

      // Input da gamepad (console): palette, molla, pausa, menu
      pollGamepad();

      const hadActivePower = Boolean(gameState.activeGreenPower);
      const hadGiantBall = Boolean(ball.giantActive);
      updatePhysics(dt);
      if ((hadActivePower && !gameState.activeGreenPower) || (hadGiantBall && !ball.giantActive)) {
        updateHUD();
      } else if (gameState.activeGreenPower || ball.giantActive) {
        if (gameState.activeGreenPower) {
          const timerEl = document.getElementById('active-power-timer');
          if (timerEl) {
            timerEl.textContent = `${Math.max(0, gameState.activeGreenPower.timer).toFixed(1)}s`;
          }
        }
        renderMobilePerkHourglasses();
      }

      // Aggiorna particelle, onde d'urto e testi fluttuanti
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }

      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.life -= dt;
        if (sw.life <= 0) shockwaves.splice(i, 1);
      }

      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y -= 28 * dt;
        ft.life -= dt;
        if (ft.life <= 0) floatingTexts.splice(i, 1);
      }

      updateAnimatedScoreDisplay(dt);
      drawTable();
      drawBossSprite(dt);
      drawMenuAtomicLogo(dt);

      requestAnimationFrame(gameLoop);
    }

    function openAudioSettings() {
      audio.init();
      audio.playMechanicalClick(1.05);
      updateFullscreenButtonUI();
      updateLanguageButtonsUI();
      document.getElementById('modal-audio-settings').classList.remove('hidden');
      refreshI18n(true);
    }

    function setFlipperState(side, isDown) {
      if (gameState.phase !== 'PLAYING') return;
      const f = flippers.find((item) => item.side === side);
      if (f && f.pressed !== isDown) {
        f.pressed = isDown;
        if (isDown) audio.playFlipper();
      }
    }

    function startPlungerCharge() {
      if (gameState.phase !== 'PLAYING') return;
      if (ball.waitingOnPlunger) {
        plunger.charging = true;
      }
    }

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        togglePauseMenu();
        return;
      }

      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      audio.init();
      requestAutoFullscreen();

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') setFlipperState('left', true);
      if (e.code === 'ArrowRight' || e.code === 'KeyD') setFlipperState('right', true);
      if (e.code === 'Space' || e.key === ' ') {
        lastTimingPressAt = performance.now();
      }
      if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'KeyS') {
        startPlungerCharge();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') setFlipperState('left', false);
      if (e.code === 'ArrowRight' || e.code === 'KeyD') setFlipperState('right', false);
      if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'KeyS') {
        releasePlunger();
      }
    });

    /* ---------------------- SUPPORTO GAMEPAD (CONSOLE) ---------------------- */
    const GAMEPAD_BUTTONS = {
      A: 0, B: 1, X: 2, Y: 3,
      LB: 4, RB: 5, LT: 6, RT: 7,
      BACK: 8, START: 9,
      DPAD_UP: 12, DPAD_DOWN: 13, DPAD_LEFT: 14, DPAD_RIGHT: 15
    };
    let gamepadPrevButtons = {};
    let gamepadFocusIndex = -1;
    let gamepadWasConnected = false;

    function getConnectedGamepad() {
      if (!navigator.getGamepads) return null;
      try {
        const pads = navigator.getGamepads();
        for (let i = 0; i < pads.length; i++) {
          if (pads[i] && pads[i].connected) return pads[i];
        }
      } catch (e) {}
      return null;
    }

    function isGamepadButtonDown(pad, index) {
      const b = pad && pad.buttons ? pad.buttons[index] : null;
      return Boolean(b && (b.pressed || b.value > 0.25));
    }

    function updateGamepadStatusUI() {
      const el = document.getElementById('gamepad-status');
      if (!el) return;
      const connected = Boolean(getConnectedGamepad());
      el.textContent = connected
        ? tp('GAMEPAD COLLEGATO', 'GAMEPAD CONNECTED')
        : tp('NESSUN GAMEPAD RILEVATO', 'NO GAMEPAD DETECTED');
      el.style.color = connected ? '#59b38c' : '#8a8275';
    }

    function getGamepadFocusables() {
      const openModals = [...document.querySelectorAll('[id^="modal-"]')]
        .filter((m) => !m.classList.contains('hidden'));
      const scope = openModals.length ? openModals[openModals.length - 1] : document.getElementById('modal-overlay');
      if (!scope || scope.classList.contains('hidden')) return [];
      return [...scope.querySelectorAll('button:not(:disabled)')].filter((el) => {
        if (el.classList.contains('hidden')) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
    }

    function moveGamepadMenuFocus(dir) {
      const list = getGamepadFocusables();
      if (!list.length) return;
      gamepadFocusIndex = (gamepadFocusIndex + dir + list.length) % list.length;
      list.forEach((el) => el.classList.remove('gp-focus'));
      const el = list[gamepadFocusIndex];
      el.classList.add('gp-focus');
      try { el.focus({ preventScroll: true }); } catch (e) {}
      audio.playMechanicalClick(1.05);
    }

    function gamepadConfirm() {
      const list = getGamepadFocusables();
      const focused = document.activeElement;
      // Conferma SOLO il pulsante evidenziato con il D-Pad, per evitare click a caso
      if (focused && list.includes(focused) && focused.classList.contains('gp-focus')) {
        focused.classList.remove('gp-focus');
        focused.click();
        return true;
      }
      const action = findAdvanceButton();
      if (action) {
        action.click();
        return true;
      }
      return false;
    }

    /* ------- HUD (ABILITÀ/VOLUMI/AUDIO) e pannello volumi col gamepad ------- */
    let hudFocusEl = null;
    let audioFocusEl = null;
    let audioStickCooldownUntil = 0;
    let hudFocusLastAt = 0;
    let hudStickUpSince = 0;
    let audioMoveCooldownUntil = 0;
    let navStickCooldownUntil = 0;

    // Direzione dalla levetta sinistra, con deadzone e ripetizione
    function readStickDirection(axisX, axisY, dead = 0.55) {
      if (Math.abs(axisX) < dead && Math.abs(axisY) < dead) {
        navStickCooldownUntil = 0;
        return null;
      }
      const now = performance.now();
      if (now < navStickCooldownUntil) return null;
      navStickCooldownUntil = now + 190;
      if (Math.abs(axisX) > Math.abs(axisY)) return axisX > 0 ? 'right' : 'left';
      return axisY > 0 ? 'down' : 'up';
    }

    function isElementUsable(el) {
      if (!el || !el.isConnected) return false;
      if (el.classList.contains('hidden') || el.disabled) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }

    // Pulsanti HUD raggiungibili col pad durante il gioco (desktop e mobile)
    function getHudFocusables() {
      return ['btn-open-tree-hud', 'btn-open-tree-mobile', 'btn-open-settings-hud', 'btn-mobile-audio-box', 'btn-toggle-sound', 'btn-skip-boss']
        .map((id) => document.getElementById(id))
        .filter(isElementUsable);
    }

    function clearHudFocus() {
      if (hudFocusEl) hudFocusEl.classList.remove('gp-focus');
      hudFocusEl = null;
    }

    function moveHudFocus(dir) {
      const list = getHudFocusables();
      if (!list.length) return false;
      const cur = hudFocusEl ? list.indexOf(hudFocusEl) : -1;
      const next = ((cur < 0 ? 0 : cur + dir) + list.length) % list.length;
      if (hudFocusEl) hudFocusEl.classList.remove('gp-focus');
      hudFocusEl = list[next];
      hudFocusEl.classList.add('gp-focus');
      try { hudFocusEl.focus({ preventScroll: true }); } catch (e) {}
      try { hudFocusEl.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
      hudFocusLastAt = performance.now();
      audio.playMechanicalClick(1.05);
      return true;
    }

    // Cursori e pulsanti del pannello IMPOSTAZIONI AUDIO
    function getAudioFocusables() {
      const modal = document.getElementById('modal-audio-settings');
      if (!modal || modal.classList.contains('hidden')) return [];
      return [...modal.querySelectorAll('input[type="range"], button')].filter(isElementUsable);
    }

    function clearAudioFocus() {
      if (audioFocusEl) audioFocusEl.classList.remove('gp-focus');
      audioFocusEl = null;
    }

    function moveAudioFocus(dir) {
      const list = getAudioFocusables();
      if (!list.length) return false;
      const cur = audioFocusEl ? list.indexOf(audioFocusEl) : -1;
      const next = ((cur < 0 ? 0 : cur + dir) + list.length) % list.length;
      if (audioFocusEl) audioFocusEl.classList.remove('gp-focus');
      audioFocusEl = list[next];
      audioFocusEl.classList.add('gp-focus');
      try { audioFocusEl.focus({ preventScroll: true }); } catch (e) {}
      try { audioFocusEl.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
      audio.playMechanicalClick(1.05);
      return true;
    }

    function adjustAudioFocus(delta) {
      if (!audioFocusEl || audioFocusEl.tagName !== 'INPUT') return false;
      const min = Number(audioFocusEl.min || 0);
      const max = Number(audioFocusEl.max || 100);
      const cur = Number(audioFocusEl.value);
      const next = Math.max(min, Math.min(max, cur + delta));
      if (next === cur) return false;
      audioFocusEl.value = String(next);
      audioFocusEl.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    }

    function pollGamepad() {
      const pad = getConnectedGamepad();
      const connected = Boolean(pad);
      if (connected !== gamepadWasConnected) {
        gamepadWasConnected = connected;
        updateGamepadStatusUI();
      }
      if (!pad) {
        gamepadPrevButtons = {};
        return;
      }

      const pressed = {};
      Object.keys(GAMEPAD_BUTTONS).forEach((name) => {
        pressed[name] = isGamepadButtonDown(pad, GAMEPAD_BUTTONS[name]);
      });
      const axisX = pad.axes && pad.axes.length ? pad.axes[0] : 0;
      const axisY = pad.axes && pad.axes.length > 1 ? pad.axes[1] : 0;
      const edge = (name) => pressed[name] && !gamepadPrevButtons[name];
      const released = (name) => !pressed[name] && gamepadPrevButtons[name];
      const controlsOpen = !document.getElementById('modal-controls')?.classList.contains('hidden');
      const audioOpen = !document.getElementById('modal-audio-settings')?.classList.contains('hidden');
      const skillTreeOpen = gameState.phase === 'SKILL_TREE'
        && !document.getElementById('modal-skill-tree')?.classList.contains('hidden');
      const blackMarketOpen = !document.getElementById('modal-black-market')?.classList.contains('hidden');
      // Il Mercato Nero si apre SOPRA l'albero: ha la precedenza nella navigazione
      const navMode = blackMarketOpen ? 'bm' : (skillTreeOpen ? 'skill' : null);
      // Con una schermata di navigazione o il pannello volumi aperto il pad non pilota il tavolo
      const playing = gameState.phase === 'PLAYING' && !navMode && !audioOpen;
      // Modalità HUD: BACK seleziona ABILITÀ / VOLUMI / AUDIO mentre si gioca
      const hudMode = playing && Boolean(hudFocusEl);
      const tutorialOnTop = !document.getElementById('tutorial-overlay')?.classList.contains('hidden')
        || !document.getElementById('skill-tutorial-overlay')?.classList.contains('hidden');

      if (playing) {
        if (hudMode) {
          // Con i pulsanti HUD selezionati le frecce scelgono il pulsante, non le palette
          setFlipperState('left', false);
          setFlipperState('right', false);
        } else {
          setFlipperState('left', pressed.LT || pressed.LB || pressed.DPAD_LEFT);
          setFlipperState('right', pressed.RT || pressed.RB || pressed.DPAD_RIGHT);
        }
      }

      // Entra nella selezione HUD: BACK, Y, D-Pad SU o levetta sinistra tenuta in alto
      if (playing && !hudMode) {
        if (edge('Y') || edge('DPAD_UP')) {
          moveHudFocus(1);
        } else if (axisY < -0.7) {
          const now = performance.now();
          if (!hudStickUpSince) {
            hudStickUpSince = now;
          } else if (now - hudStickUpSince > 260) {
            hudStickUpSince = 0;
            moveHudFocus(1);
          }
        } else {
          hudStickUpSince = 0;
        }
      } else {
        hudStickUpSince = 0;
      }

      if (edge('A')) {
        if (hudMode) {
          const hudBtn = hudFocusEl;
          clearHudFocus();
          if (hudBtn) {
            audio.init();
            hudBtn.click();
          }
        } else if (audioOpen) {
          if (audioFocusEl && audioFocusEl.tagName === 'BUTTON') {
            const audioBtn = audioFocusEl;
            clearAudioFocus();
            audioBtn.click();
          }
        } else if (playing) {
          audio.init();
          lastTimingPressAt = performance.now();
          startPlungerCharge();
        } else if (tutorialOnTop) {
          gamepadConfirm();
        } else if (navMode) {
          navScope = navMode;
          if (!navFocusEl || !navFocusEl.isConnected) initNavFocus();
          activateNavFocus();
        } else if (controlsOpen) {
          closeControlsModal();
        } else if (isAnyModalOpen()) {
          gamepadConfirm();
        }
      }
      if (released('A') && plunger.charging) {
        releasePlunger();
      }

      if (edge('START')) {
        if (audioOpen) {
          document.getElementById('btn-close-settings')?.click();
        } else if (gameState.phase === 'PLAYING' || gameState.phase === 'PAUSED') {
          audio.init();
          togglePauseMenu();
        } else if (isAnyModalOpen()) {
          gamepadConfirm();
        }
      }

      if (edge('BACK')) {
        if (audioOpen) {
          document.getElementById('btn-close-settings')?.click();
        } else if (playing) {
          if (hudFocusEl) {
            clearHudFocus();
          } else {
            moveHudFocus(1);
          }
        }
      }

      if (edge('B')) {
        if (controlsOpen) {
          closeControlsModal();
        } else if (audioOpen) {
          document.getElementById('btn-close-settings')?.click();
        } else if (blackMarketOpen) {
          closeBlackMarket();
        } else if (hudMode) {
          clearHudFocus();
        }
      }

      if (!playing) {
        if (audioOpen) {
          if (!audioFocusEl || !audioFocusEl.isConnected) moveAudioFocus(1);
          if (edge('DPAD_UP')) moveAudioFocus(-1);
          if (edge('DPAD_DOWN')) moveAudioFocus(1);
          if (edge('DPAD_LEFT')) adjustAudioFocus(-5);
          if (edge('DPAD_RIGHT')) adjustAudioFocus(5);
          // Levetta sinistra: X regola il volume, Y cambia cursore
          if (Math.abs(axisX) > 0.35) {
            const now = performance.now();
            if (now >= audioStickCooldownUntil && adjustAudioFocus(axisX > 0 ? 5 : -5)) {
              audioStickCooldownUntil = now + 100;
            }
          } else {
            audioStickCooldownUntil = 0;
          }
          if (Math.abs(axisY) > 0.55) {
            const now = performance.now();
            if (now >= audioMoveCooldownUntil) {
              moveAudioFocus(axisY > 0 ? 1 : -1);
              audioMoveCooldownUntil = now + 220;
            }
          } else {
            audioMoveCooldownUntil = 0;
          }
        } else if (navMode && !tutorialOnTop) {
          navScope = navMode;
          if (!navFocusEl || !navFocusEl.isConnected) initNavFocus();
          if (edge('DPAD_UP')) moveNavFocus('up');
          if (edge('DPAD_DOWN')) moveNavFocus('down');
          if (edge('DPAD_LEFT')) moveNavFocus('left');
          if (edge('DPAD_RIGHT')) moveNavFocus('right');
          const navStickDir = readStickDirection(axisX, axisY);
          if (navStickDir) moveNavFocus(navStickDir);
        } else {
          if (edge('DPAD_UP')) moveGamepadMenuFocus(-1);
          if (edge('DPAD_DOWN')) moveGamepadMenuFocus(1);
          const menuStickDir = readStickDirection(axisX, axisY);
          if (menuStickDir === 'up') moveGamepadMenuFocus(-1);
          else if (menuStickDir === 'down') moveGamepadMenuFocus(1);
        }
        if (!audioOpen && audioFocusEl) clearAudioFocus();
        if (!navMode) clearHudFocus();
      } else if (hudMode) {
        if (edge('DPAD_LEFT')) moveHudFocus(-1);
        if (edge('DPAD_RIGHT')) moveHudFocus(1);
        if (edge('DPAD_DOWN')) clearHudFocus();
        const hudStickDir = readStickDirection(axisX, axisY);
        if (hudStickDir === 'left') moveHudFocus(-1);
        else if (hudStickDir === 'right') moveHudFocus(1);
        else if (hudStickDir === 'down') clearHudFocus();
        // Uscita automatica per non lasciare le palette ferme
        if (hudFocusEl && performance.now() - hudFocusLastAt > 5000) {
          clearHudFocus();
        }
      } else {
        gamepadFocusIndex = -1;
      }

      // Pannello volumi chiuso (B/A/START o click): rimuovi l'evidenziazione residua
      if (!audioOpen && audioFocusEl) clearAudioFocus();

      gamepadPrevButtons = pressed;
    }

    window.addEventListener('gamepadconnected', () => {
      audio.init();
      updateGamepadStatusUI();
      showBanner(tp('GAMEPAD COLLEGATO', 'GAMEPAD CONNECTED'));
    });
    window.addEventListener('gamepaddisconnected', () => {
      updateGamepadStatusUI();
    });

    /* ------------------- NAVIGAZIONE ABILITÀ / MERCATO NERO ------------------- */
    let navScope = null;        // 'skill' | 'bm' | null
    let navFocusEl = null;
    let lastSkillNavId = null;
    let lastBmNavIndex = 0;

    function isNavigableVisible(el) {
      if (!el || !el.isConnected) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }

    function getSkillNavNodes() {
      const nodes = [...document.querySelectorAll('#skill-tree-nodes [data-skill-id]')].filter(isNavigableVisible);
      // Includi anche i pulsanti d'azione per poterli raggiungere con freccette/gamepad
      ['btn-open-black-market', 'btn-reset-pending-skills', 'btn-confirm-skills', 'btn-next-round'].forEach((id) => {
        const el = document.getElementById(id);
        if (isNavigableVisible(el)) nodes.push(el);
      });
      return nodes;
    }

    function getBlackMarketNavItems() {
      const items = [];
      const seal = document.getElementById('bm-buy-seal');
      if (isNavigableVisible(seal)) items.push(seal);
      document.querySelectorAll('#bm-offers [data-bm-index]').forEach((el) => {
        if (isNavigableVisible(el)) items.push(el);
      });
      // Pulsante INDIETRO: raggiungibile con freccette/D-Pad/levetta
      const back = document.getElementById('bm-back');
      if (isNavigableVisible(back)) items.push(back);
      return items;
    }

    function clearNavFocus() {
      if (navFocusEl) navFocusEl.classList.remove('nav-focus');
      navFocusEl = null;
    }

    function setNavFocus(el) {
      if (!el) { clearNavFocus(); return; }
      if (navFocusEl && navFocusEl !== el) navFocusEl.classList.remove('nav-focus');
      navFocusEl = el;
      el.classList.add('nav-focus');
      try { el.focus({ preventScroll: true }); } catch (e) {}
      if (el.dataset.skillId) {
        lastSkillNavId = el.dataset.skillId;
        markSkillRead(el.dataset.skillId, el);
        updateTreeTooltip(el.dataset.skillId);
      }
      if (el.dataset.bmIndex !== undefined) {
        lastBmNavIndex = Number(el.dataset.bmIndex) || 0;
      }
    }

    function initNavFocus() {
      if (navScope === 'skill') {
        const nodes = getSkillNavNodes();
        if (!nodes.length) return;
        const keep = lastSkillNavId ? nodes.find((n) => n.dataset.skillId === lastSkillNavId) : null;
        setNavFocus(keep || nodes[0]);
      } else if (navScope === 'bm') {
        const items = getBlackMarketNavItems();
        if (!items.length) return;
        const keep = items.find((n) => Number(n.dataset.bmIndex) === lastBmNavIndex);
        setNavFocus(keep || items[0]);
      }
    }

    function restoreBlackMarketNavFocus() {
      if (navScope !== 'bm') return;
      const items = getBlackMarketNavItems();
      if (!items.length) return;
      const keep = items.find((n) => Number(n.dataset.bmIndex) === lastBmNavIndex);
      setNavFocus(keep || items[0]);
    }

    function moveNavFocus(direction) {
      const items = navScope === 'skill'
        ? getSkillNavNodes()
        : (navScope === 'bm' ? getBlackMarketNavItems() : []);
      if (!items.length) return;
      if (!navFocusEl || !items.includes(navFocusEl)) {
        setNavFocus(items[0]);
        return;
      }
      const r0 = navFocusEl.getBoundingClientRect();
      const cx = r0.left + r0.width / 2;
      const cy = r0.top + r0.height / 2;
      let best = null;
      let bestScore = Infinity;
      items.forEach((el) => {
        if (el === navFocusEl) return;
        const r = el.getBoundingClientRect();
        const ex = r.left + r.width / 2;
        const ey = r.top + r.height / 2;
        const dx = ex - cx;
        const dy = ey - cy;
        let along = 0;
        let across = 0;
        if (direction === 'left') { along = -dx; across = Math.abs(dy); }
        else if (direction === 'right') { along = dx; across = Math.abs(dy); }
        else if (direction === 'up') { along = -dy; across = Math.abs(dx); }
        else { along = dy; across = Math.abs(dx); }
        if (along <= 4) return;
        const score = along + across * 2.2;
        if (score < bestScore) { bestScore = score; best = el; }
      });
      // Nessun elemento in quella direzione: passa al successivo/precedente (wrap)
      if (!best) {
        const idx = items.indexOf(navFocusEl);
        const step = (direction === 'down' || direction === 'right') ? 1 : -1;
        best = items[(idx + step + items.length) % items.length];
      }
      if (best) setNavFocus(best);
    }

    function activateNavFocus() {
      if (!navFocusEl || !navFocusEl.isConnected) return false;
      if (navScope === 'skill') {
        if (navFocusEl.dataset.skillId) {
          toggleSelectSkill(navFocusEl.dataset.skillId);
        } else {
          navFocusEl.click();
        }
        audio.playMechanicalClick(1.05);
        return true;
      }
      if (navScope === 'bm') {
        navFocusEl.click();
        return true;
      }
      return false;
    }

    // Freccette + INVIO/SPAZIO quando si è nell'albero abilità o nel Mercato Nero
    window.addEventListener('keydown', (e) => {
      const skillOpen = gameState.phase === 'SKILL_TREE'
        && !document.getElementById('modal-skill-tree')?.classList.contains('hidden');
      const bmOpen = !document.getElementById('modal-black-market')?.classList.contains('hidden');
      if (!skillOpen && !bmOpen) return;
      // Se è aperto un tutorial sopra la schermata, lascia gestire lui SPAZIO/INVIO
      if (!document.getElementById('tutorial-overlay')?.classList.contains('hidden')) return;
      if (!document.getElementById('skill-tutorial-overlay')?.classList.contains('hidden')) return;

      const dirMap = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
      if (e.code === 'Escape' && bmOpen) {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeBlackMarket();
        return;
      }
      if (dirMap[e.code]) {
        e.preventDefault();
        e.stopImmediatePropagation();
        // Il Mercato Nero è sopra l'albero: le frecce devono muovere lui
        navScope = bmOpen ? 'bm' : 'skill';
        if (!navFocusEl || !navFocusEl.isConnected) initNavFocus();
        moveNavFocus(dirMap[e.code]);
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter') {
        e.preventDefault();
        e.stopImmediatePropagation();
        navScope = bmOpen ? 'bm' : 'skill';
        if (!navFocusEl || !navFocusEl.isConnected) initNavFocus();
        activateNavFocus();
      }
    }, true);

    // Controllo Touch Multi-Touch su tutta l'area attorno e sopra il tavolo da flipper
    const touchZone = document.getElementById('playfield-touch-zone');
    const activeTouchRoles = new Map();

    function syncTouchControls() {
      let leftHeld = false;
      let rightHeld = false;
      let plungerHeld = false;

      activeTouchRoles.forEach((role) => {
        if (role === 'left') leftHeld = true;
        if (role === 'right') rightHeld = true;
        if (role === 'plunger') plungerHeld = true;
      });

      setFlipperState('left', leftHeld);
      setFlipperState('right', rightHeld);

      if (plungerHeld) {
        startPlungerCharge();
      } else if (plunger.charging) {
        releasePlunger();
      }
    }

    if (touchZone) {
      touchZone.addEventListener('touchstart', (e) => {
        if (gameState.phase !== 'PLAYING') return;
        e.preventDefault();
        audio.init();
        requestAutoFullscreen();

        const rect = touchZone.getBoundingClientRect();
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          const relX = (t.clientX - rect.left) / Math.max(1, rect.width);

          if (relX < 0.48) {
            activeTouchRoles.set(t.identifier, 'left');
          } else if (ball.waitingOnPlunger || relX > 0.84) {
            activeTouchRoles.set(t.identifier, 'plunger');
          } else {
            activeTouchRoles.set(t.identifier, 'right');
          }
        }
        syncTouchControls();
      }, { passive: false });

      touchZone.addEventListener('touchmove', (e) => {
        if (gameState.phase !== 'PLAYING') return;
        e.preventDefault();
        const rect = touchZone.getBoundingClientRect();
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          const role = activeTouchRoles.get(t.identifier);
          if (role === 'plunger' && ball.waitingOnPlunger) {
            const relY = Math.max(0, Math.min(1, (t.clientY - rect.top) / Math.max(1, rect.height)));
            plunger.pull = Math.max(plunger.pull, relY * plunger.maxPull);
          }
        }
      }, { passive: false });

      const endTouches = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          activeTouchRoles.delete(e.changedTouches[i].identifier);
        }
        syncTouchControls();
      };

      touchZone.addEventListener('touchend', endTouches, { passive: false });
      touchZone.addEventListener('touchcancel', endTouches, { passive: false });

      // Controllo Mouse su PC (clic sinistro/destro o posizione sul tavolo)
      let activeMouseRole = null;

      touchZone.addEventListener('contextmenu', (e) => {
        if (gameState.phase === 'PLAYING') {
          e.preventDefault();
        }
      });

      touchZone.addEventListener('mousedown', (e) => {
        if (gameState.phase !== 'PLAYING') return;
        e.preventDefault();
        audio.init();
        requestAutoFullscreen();

        const rect = touchZone.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / Math.max(1, rect.width);

        if (e.button === 2) {
          activeMouseRole = 'right';
          setFlipperState('right', true);
        } else if (e.button === 0) {
          if (ball.waitingOnPlunger || relX > 0.84) {
            activeMouseRole = 'plunger';
            startPlungerCharge();
          } else if (relX < 0.5) {
            activeMouseRole = 'left';
            setFlipperState('left', true);
          } else {
            activeMouseRole = 'right';
            setFlipperState('right', true);
          }
        }
      });

      window.addEventListener('mousemove', (e) => {
        if (activeMouseRole === 'plunger' && ball.waitingOnPlunger && gameState.phase === 'PLAYING') {
          const rect = touchZone.getBoundingClientRect();
          const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
          plunger.pull = Math.max(plunger.pull, relY * plunger.maxPull);
        }
      });

      window.addEventListener('mouseup', () => {
        if (!activeMouseRole) return;
        if (activeMouseRole === 'left') setFlipperState('left', false);
        if (activeMouseRole === 'right') setFlipperState('right', false);
        if (activeMouseRole === 'plunger') releasePlunger();
        activeMouseRole = null;
      });
    }

    // Eventi Pulsanti & Modali
    document.getElementById('btn-start-run').addEventListener('click', startNewRun);
    document.getElementById('btn-continue-run').addEventListener('click', resumeSavedRun);
    document.getElementById('btn-retry-run').addEventListener('click', startNewRun);
    document.getElementById('btn-skip-boss').addEventListener('click', skipCurrentBossWithCash);
    document.getElementById('btn-start-final-boss').addEventListener('click', dismissFinalBossIntro);
    document.getElementById('btn-restore-last-shot').addEventListener('click', restoreLastShotFromPause);

    const btnBossCursePill = document.getElementById('btn-boss-curse-pill');
    if (btnBossCursePill) {
      btnBossCursePill.addEventListener('click', () => {
        const modifier = getActiveBossModifier();
        if (!modifier) return;
        audio.playMechanicalClick(1.1);
        document.getElementById('curse-modal-title').textContent = modifier.name;
        document.getElementById('curse-modal-desc').textContent = modifier.desc;
        const modalLabel = document.getElementById('curse-modal-label');
        if (modalLabel) {
          const enc = getCurrentEncounter();
          modalLabel.textContent = tr(enc.isFinalBoss ? 'MALUS BOSS FINALE III' : 'MODIFICATORE DEL BOSS');
        }
        document.getElementById('modal-curse-detail').classList.remove('hidden');
      });
    }

    const btnCloseCurseDetail = document.getElementById('btn-close-curse-detail');
    if (btnCloseCurseDetail) {
      btnCloseCurseDetail.addEventListener('click', () => {
        audio.playMechanicalClick(0.95);
        document.getElementById('modal-curse-detail').classList.add('hidden');
      });
    }

    /**
     * Avanzamento rapido con SPAZIO/INVIO: funziona su tutorial, riepilogo round,
     * albero abilità, prossimo boss e popup. In partita il tasto resta alla molla.
     */
    const ADVANCE_BUTTON_IDS = [
      'btn-tutorial-next',
      'btn-skill-tutorial-next',
      'btn-confirm-skills',
      'btn-next-round',
      'btn-open-skill-tree',
      'btn-start-final-boss',
      'btn-endless-continue',
      'btn-close-curse-detail',
      'btn-resume-game',
      'btn-close-settings',
      'btn-close-controls'
    ];

    function isAnyModalOpen() {
      const tutorialOpen = !document.getElementById('tutorial-overlay')?.classList.contains('hidden');
      if (tutorialOpen) return true;
      const skillTutorialOpen = !document.getElementById('skill-tutorial-overlay')?.classList.contains('hidden');
      if (skillTutorialOpen) return true;
      return [...document.querySelectorAll('[id^="modal-"]')].some(
        (m) => !m.classList.contains('hidden')
      );
    }

    function findAdvanceButton() {
      for (const id of ADVANCE_BUTTON_IDS) {
        const el = document.getElementById(id);
        if (!el || el.disabled) continue;
        if (el.classList.contains('hidden')) continue;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) return el;
      }
      return null;
    }

    window.addEventListener('keydown', (e) => {
      const isSpace = e.code === 'Space' || e.key === ' ';
      const isEnter = e.code === 'Enter' || e.code === 'NumpadEnter' || e.key === 'Enter';
      if (!isSpace && !isEnter) return;
      if (!isAnyModalOpen()) return;

      const action = findAdvanceButton();
      if (!action) return;

      e.preventDefault();
      e.stopImmediatePropagation();
      action.click();
    }, { capture: true });

    /* =====================================================================
       MODALITÀ ADMIN SEGRETA (5 CLICK SUL LOGO NEL MENU)
       ===================================================================== */
    const ADMIN_NAMES_KEY = 'pinball_admin_names_v1';

    // Nomi riservati ai personaggi-gimmick (E.T., Il Ciccione): NON possono mai
    // diventare nomi "base" di un boss, altrimenti comparirebbe un falso E.T.
    function getReservedBossNames() {
      const set = new Set();
      (typeof BOSS_GIMMICKS !== 'undefined' ? BOSS_GIMMICKS : []).forEach((g) => {
        if (g && g.bossName) set.add(String(g.bossName).trim());
      });
      return set;
    }

    function loadAdminBossNames() {
      try {
        const raw = localStorage.getItem(ADMIN_NAMES_KEY);
        if (!raw) return;
        const reserved = getReservedBossNames();
        const data = JSON.parse(raw);
        let healed = false;
        Object.keys(data).forEach((key) => {
          if (!Array.isArray(data[key]) || !ENCOUNTER_NAMES[key]) return;
          data[key].forEach((n, i) => {
            if (typeof n === 'string' && n.trim() && i < ENCOUNTER_NAMES[key].length) {
              // Nomi corrotti: un boss base non può chiamarsi come un personaggio-gimmick.
              // Il falso "E.T." diventa il boss distinto "LADRO DI ANIME"; gli altri tornano al default.
              if (reserved.has(n.trim())) {
                healed = true;
                if (n.trim() === 'E.T.') ENCOUNTER_NAMES[key][i] = 'LADRO DI ANIME';
                return;
              }
              ENCOUNTER_NAMES[key][i] = n;
            }
          });
        });
        // Ripulisce anche il salvataggio, così il nome-gimmick non riappare più
        if (healed) saveAdminBossNames();
      } catch (e) {}
    }

    function saveAdminBossNames() {
      try { localStorage.setItem(ADMIN_NAMES_KEY, JSON.stringify(ENCOUNTER_NAMES)); } catch (e) {}
    }

    loadAdminBossNames();

    function refreshAdminSkillList() {
      const list = document.getElementById('admin-skill-list');
      if (!list) return;
      list.innerHTML = '';
      Object.keys(SKILL_DEFINITIONS).forEach((id) => {
        const def = SKILL_DEFINITIONS[id];
        const lvl = gameState.skills[id] || 0;
        const row = document.createElement('div');
        row.className = 'flex items-center justify-between gap-1 bg-black/40 border border-[#1d2a24] px-1.5 py-1';

        const label = document.createElement('span');
        label.className = 'font-pixel text-[10px] text-[#b9cabf] truncate';
        label.textContent = `${def.title} (${lvl}/${def.maxLevel})`;

        const actions = document.createElement('div');
        actions.className = 'flex gap-1 shrink-0';

        const plusBtn = document.createElement('button');
        plusBtn.type = 'button';
        plusBtn.className = 'btn-grit px-1.5 py-0.5 font-pixel text-[9px]';
        plusBtn.textContent = '+1';
        plusBtn.addEventListener('click', () => adminApplySkillChange(id, 1));

        const maxBtn = document.createElement('button');
        maxBtn.type = 'button';
        maxBtn.className = 'btn-grit px-1.5 py-0.5 font-pixel text-[9px] text-[#8fd0b0]';
        maxBtn.textContent = 'MAX';
        maxBtn.addEventListener('click', () => adminApplySkillChange(id, def.maxLevel - lvl));

        actions.append(plusBtn, maxBtn);
        row.append(label, actions);
        list.appendChild(row);
      });
    }

    function adminApplySkillChange(skillId, delta) {
      const def = SKILL_DEFINITIONS[skillId];
      if (!def || delta <= 0) return;
      gameState.skills[skillId] = Math.min(def.maxLevel, (gameState.skills[skillId] || 0) + delta);

      if (skillId === 'extraBalls') {
        gameState.maxBallsPerRound = 1 + (getActiveDifficultyConfig().bonusStartBalls || 0) + gameState.skills.extraBalls;
        gameState.ballsRemaining = gameState.maxBallsPerRound;
      }
      if (skillId === 'skipBoss' && gameState.skills.skipBoss > 0) {
        gameState.skipBossUnlocked = true;
      }

      // CONGELAMENTO e NUCLEO INCANDESCENTE non possono convivere
      if ((gameState.skills.freezeBall || 0) > 0) gameState.skills.overheatCore = 0;

      buildBumpers();
      rebuildTableObstacles();
      initCollectibles();
      updateHUD();
      refreshAdminSkillList();
      audio.playMechanicalClick(1.2);
    }

    function buildAdminGimmickOptions() {
      const sel = document.getElementById('admin-gimmick');
      if (!sel) return;
      const current = sel.value;
      sel.innerHTML = '';
      const autoOpt = document.createElement('option');
      autoOpt.value = 'auto';
      autoOpt.textContent = 'AUTOMATICO';
      const noneOpt = document.createElement('option');
      noneOpt.value = 'none';
      noneOpt.textContent = 'NESSUN MALUS';
      sel.append(autoOpt, noneOpt);
      BOSS_SPECIAL_POOL.forEach((g) => {
        const opt = document.createElement('option');
        opt.value = g.id;
        opt.textContent = `${g.miniGame ? '★ ' : ''}${g.name}`;
        sel.appendChild(opt);
      });
      if ([...sel.options].some((o) => o.value === current)) sel.value = current;
    }

    function openAdminPanel() {
      const enc = getCurrentEncounter();
      const poolKey = ((enc.ante - 1) % 4) + 1;
      const baseBossName = (ENCOUNTER_NAMES[poolKey] && ENCOUNTER_NAMES[poolKey][enc.manche - 1]) || enc.name;
      document.getElementById('admin-ante').value = String(gameState.ante);
      document.getElementById('admin-manche').value = String(enc.manche);
      document.getElementById('admin-boss-name').value = baseBossName;
      document.getElementById('admin-target').value = String(enc.target);
      buildAdminGimmickOptions();
      const gSel = document.getElementById('admin-gimmick');
      if (gSel) {
        const currGimmick = adminGimmickOverride !== null ? adminGimmickOverride : (enc.gimmick ? enc.gimmick.id : 'auto');
        gSel.value = [...gSel.options].some((o) => o.value === currGimmick) ? currGimmick : 'auto';
      }
      refreshAdminSkillList();
      document.getElementById('modal-admin').classList.remove('hidden');
      refreshI18n(true);
      audio.playUpgrade();
    }

    function closeAdminPanel() {
      document.getElementById('modal-admin').classList.add('hidden');
      audio.playMechanicalClick(0.95);
    }

    function adminJumpToBoss(ante, manche) {
      gameState.ante = Math.max(1, Math.min(99, Number(ante) || 1));
      gameState.manche = Math.max(1, Math.min(3, Number(manche) || 1));
      gameState.phase = 'PLAYING';
      ['modal-overlay', 'modal-round-summary', 'modal-skill-tree', 'modal-ante-victory', 'modal-pause', 'modal-final-boss-intro']
        .forEach((id) => document.getElementById(id)?.classList.add('hidden'));
      audio.init();
      audio.setPausedMute(false);
      startEncounter();
      updateHUD();
      saveRunToStorage();
    }

    function adminNextBoss() {
      const enc = getCurrentEncounter();
      if (enc.manche >= 3) adminJumpToBoss(enc.ante + 1, 1);
      else adminJumpToBoss(enc.ante, enc.manche + 1);
    }

    let adminLogoClickCount = 0;
    let adminLogoClickTimer = null;
    [document.getElementById('menu-atom-canvas'), document.querySelector('.roguelike-banner-text')].forEach((el) => {
      if (!el) return;
      el.addEventListener('click', () => {
        adminLogoClickCount++;
        clearTimeout(adminLogoClickTimer);
        adminLogoClickTimer = setTimeout(() => { adminLogoClickCount = 0; }, 2400);
        if (adminLogoClickCount >= 5) {
          adminLogoClickCount = 0;
          openAdminPanel();
        }
      });
    });

    document.getElementById('btn-close-admin')?.addEventListener('click', closeAdminPanel);
    document.getElementById('btn-admin-goto')?.addEventListener('click', () => {
      adminJumpToBoss(
        document.getElementById('admin-ante').value,
        document.getElementById('admin-manche').value
      );
    });
    document.getElementById('btn-admin-next')?.addEventListener('click', adminNextBoss);
    document.getElementById('btn-admin-final')?.addEventListener('click', () => {
      adminJumpToBoss(getActiveDifficultyConfig().maxAnte, 3);
    });
    document.getElementById('btn-admin-apply-gimmick')?.addEventListener('click', () => {
      const sel = document.getElementById('admin-gimmick');
      const val = sel ? sel.value : 'auto';
      adminGimmickOverride = (val === 'auto') ? null : val;
      // Nuova estrazione pulita per lo scontro di test
      gimmickPickCache.clear();
      const enc = getCurrentEncounter();
      closeAdminPanel();
      adminJumpToBoss(enc.ante, 3);
      const g = (adminGimmickOverride && adminGimmickOverride !== 'none')
        ? BOSS_SPECIAL_POOL.find((x) => x.id === adminGimmickOverride)
        : null;
      if (g) showBanner(`TEST MALUS: ${tr(g.name)}`, 2600);
      else if (adminGimmickOverride === 'none') showBanner('TEST: NESSUN MALUS', 2200);
      else showBanner('MALUS: AUTOMATICO', 2200);
      audio.playUpgrade();
    });
    document.getElementById('btn-admin-save-name')?.addEventListener('click', () => {
      const enc = getCurrentEncounter();
      const val = document.getElementById('admin-boss-name').value.trim();
      if (!val) return;
      if (getReservedBossNames().has(val)) {
        showBanner(tr('NOME RISERVATO A UN PERSONAGGIO'));
        return;
      }
      const poolKey = ((enc.ante - 1) % 4) + 1;
      if (ENCOUNTER_NAMES[poolKey]) ENCOUNTER_NAMES[poolKey][enc.manche - 1] = val;
      saveAdminBossNames();
      document.getElementById('admin-boss-name').value = val;
      document.getElementById('boss-name').textContent = val;
      showBanner(`NOME BOSS: ${val}`);
      saveRunToStorage();
    });
    document.getElementById('btn-admin-save-target')?.addEventListener('click', () => {
      const enc = getCurrentEncounter();
      const val = Math.max(1, Math.round(Number(document.getElementById('admin-target').value) || 0));
      if (val <= 0) return;
      adminTargetOverride = { ante: enc.ante, manche: enc.manche, target: val };
      adminJumpToBoss(enc.ante, enc.manche);
      showBanner(`OBIETTIVO FORZATO: ${val.toLocaleString('it-IT')}`);
    });
    document.getElementById('btn-admin-clear-target')?.addEventListener('click', () => {
      adminTargetOverride = null;
      const enc = getCurrentEncounter();
      adminJumpToBoss(enc.ante, enc.manche);
      showBanner('OVERRIDE OBIETTIVO RIMOSSO');
    });
    document.querySelectorAll('[data-admin-res]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = btn.dataset.adminRes;
        const amount = Number(btn.dataset.amount) || 0;
        if (res === 'pt') gameState.upgradePoints += amount;
        else if (res === 'crown') gameState.crowns += amount;
        else if (res === 'money') gameState.money += amount;
        updateHUD();
        saveRunToStorage();
        audio.playCoin();
      });
    });
    document.getElementById('btn-admin-unlock-all')?.addEventListener('click', () => {
      Object.keys(SKILL_DEFINITIONS).forEach((id) => {
        gameState.skills[id] = SKILL_DEFINITIONS[id].maxLevel;
      });
      // Con CONGELAMENTO il nucleo esplosivo viene rimosso anche in admin
      if ((gameState.skills.freezeBall || 0) > 0) gameState.skills.overheatCore = 0;
      gameState.maxBallsPerRound = 1 + (getActiveDifficultyConfig().bonusStartBalls || 0) + gameState.skills.extraBalls;
      gameState.ballsRemaining = gameState.maxBallsPerRound;
      gameState.skipBossUnlocked = true;
      buildBumpers();
      rebuildTableObstacles();
      initCollectibles();
      updateHUD();
      refreshAdminSkillList();
      saveRunToStorage();
      showBanner('TUTTE LE ABILITÀ SBLOCCATE');
      audio.playUpgrade();
    });
    document.getElementById('btn-admin-reset-skills')?.addEventListener('click', () => {
      Object.keys(SKILL_DEFINITIONS).forEach((id) => {
        gameState.skills[id] = 0;
      });
      buildBumpers();
      rebuildTableObstacles();
      initCollectibles();
      updateHUD();
      refreshAdminSkillList();
      saveRunToStorage();
      showBanner('ABILITÀ AZZERATE');
      audio.playMechanicalClick(0.8);
    });

    // Azzera solo i record personali (highscore, sfere, soldi, sigilli, storico)
    document.getElementById('btn-admin-reset-highscores')?.addEventListener('click', () => {
      try {
        localStorage.removeItem(PB_STORAGE_KEY);
      } catch (e) {}
      renderPersonalBestUI();
      document.getElementById('new-record-badge').classList.add('hidden');
      showBanner('HIGHSCORE AZZERATI');
      audio.playMechanicalClick(0.8);
    });

    // Reset completo: record + progressi difficoltà + run salvata
    document.getElementById('btn-admin-reset-all-progress')?.addEventListener('click', () => {
      try {
        localStorage.removeItem(PB_STORAGE_KEY);
        localStorage.removeItem(DIFF_STORAGE_KEY);
        localStorage.removeItem(SAVE_RUN_STORAGE_KEY);
      } catch (e) {}
      difficultyProgress = loadDifficultyProgress();
      renderPersonalBestUI();
      renderDifficultySelectorUI();
      updateContinueRunButtonUI();
      document.getElementById('new-record-badge').classList.add('hidden');
      showBanner('RESET TOTALE COMPLETATO');
      audio.playMechanicalClick(0.8);
    });

    /* =====================================================================
       API DI TEST (verifiche automatiche del timing perfetto)
       ===================================================================== */
    window.__pinballTestAPI = {
      perfectTiming: evaluatePerfectTiming,
      computePerfectReward,
      perfectLaunch: evaluatePerfectLaunch,
      perfectTimingTable: PERFECT_TIMING_TABLE,
      simulateTimingPress(deltaMs) {
        lastTimingPressAt = performance.now() - Math.max(0, Number(deltaMs) || 0);
        return performance.now() - lastTimingPressAt;
      },
      timingDelta() {
        return performance.now() - lastTimingPressAt;
      },
      skills() {
        return { ...gameState.skills };
      },
      setSkill(id, lvl) {
        gameState.skills[id] = lvl;
        return gameState.skills[id];
      },
      isVisible(id) {
        return isSkillVisible(id);
      },
      setResources({ pt, crowns, money } = {}) {
        if (typeof pt === 'number') gameState.upgradePoints = pt;
        if (typeof crowns === 'number') gameState.crowns = crowns;
        if (typeof money === 'number') gameState.money = money;
        updateHUD();
        return { pt: gameState.upgradePoints, crowns: gameState.crowns, money: gameState.money };
      },
      placeBallAt(x, y, vx = 0, vy = 0) {
        ball.x = x;
        ball.y = y;
        ball.vx = vx;
        ball.vy = vy;
        ball.inLane = false;
        ball.waitingOnPlunger = false;
        ball.inTunnel = false;
        ball.onRamp = false;
        ball.overheatBursting = false;
        gameState.ballDraining = false;
        return { x: ball.x, y: ball.y, phase: gameState.phase };
      },
      snapshotScore() {
        return {
          chips: gameState.chips,
          mult: gameState.mult,
          money: gameState.money,
          phase: gameState.phase
        };
      },
      phase() {
        return gameState.phase;
      },
      rebuild() {
        buildBumpers();
        rebuildTableObstacles();
        initCollectibles();
        return { slingshots: slingshots.length, spinners: spinners.length };
      },
      setGambler(ante) {
        gameState.gamblerRemoved = pickGamblerRemovals(ante);
        return gameState.gamblerRemoved.slice();
      },
      clearGambler() {
        gameState.gamblerRemoved = [];
      },
      tableCounts() {
        return {
          bumpers: bumpers.length,
          slingshots: slingshots.length,
          ramps: ramps.length,
          spinners: spinners.length,
          tunnelBlocked: isRemovedByGambler('tunnel')
        };
      },
      pickGamblerRemovals,
      encounterGimmick(ante, manche) {
        const g = getEncounterGimmick(ante, manche);
        return g ? g.id : null;
      },
      simulateLaunch(powerRatio = 0.88) {
        if (gameState.phase !== 'PLAYING') return { error: 'not-playing' };
        const chipsBefore = gameState.chips;
        resetBallToPlunger();
        ball.waitingOnPlunger = true;
        plunger.pull = Math.max(0, Math.min(1, Number(powerRatio) || 0)) * plunger.maxPull;
        plunger.charging = true;
        releasePlunger();
        return {
          chipsGain: gameState.chips - chipsBefore,
          chips: gameState.chips,
          vy: Math.round(ball.vy),
          banner: document.getElementById('banner-text')?.textContent
        };
      },
      runTimingTests() {
        const results = [];
        const check = (name, actual, expected) => {
          results.push({ name, actual, expected, pass: JSON.stringify(actual) === JSON.stringify(expected) });
        };

        check('livello 0 mai perfetto', evaluatePerfectTiming(50, 0).perfect, false);
        check('livello 0 nessun bonus', evaluatePerfectTiming(50, 0).forceMult, 1);
        check('livello 1 press 100ms', evaluatePerfectTiming(100, 1).perfect, true);
        check('livello 1 spinta', evaluatePerfectTiming(100, 1).forceMult, 1.25);
        check('livello 1 punti', evaluatePerfectTiming(100, 1).chips, 150);
        check('livello 1 molt', evaluatePerfectTiming(100, 1).mult, 1);
        check('livello 1 press 300ms fuori finestra', evaluatePerfectTiming(300, 1).perfect, false);
        check('livello 1 press negativa', evaluatePerfectTiming(-40, 1).perfect, false);
        check('livello 2 press 200ms', evaluatePerfectTiming(200, 2).perfect, true);
        check('livello 2 spinta', evaluatePerfectTiming(200, 2).forceMult, 1.45);
        check('livello 2 punti', evaluatePerfectTiming(200, 2).chips, 320);
        check('livello 2 molt', evaluatePerfectTiming(200, 2).mult, 2);
        check('livello 2 press 260ms fuori finestra', evaluatePerfectTiming(260, 2).perfect, false);
        check('livello oltre il massimo usa ultimo', evaluatePerfectTiming(200, 9).forceMult, 1.45);

        check('slancio 0: solo timing base', computePerfectReward(1, 0), { chips: 150, mult: 1 });
        check('slancio 2: +2 molt', computePerfectReward(1, 2), { chips: 270, mult: 3 });
        check('slancio 3 su lv2', computePerfectReward(2, 3), { chips: 500, mult: 5 });
        check('slancio senza timing', computePerfectReward(0, 3), { chips: 0, mult: 0 });
        check('slancio oltre il massimo (clamp 3)', computePerfectReward(1, 9), { chips: 330, mult: 4 });

        check('molla lv0: mai perfetto', evaluatePerfectLaunch(0.88, 0).perfect, false);
        check('molla lv1 al centro: perfetto', evaluatePerfectLaunch(0.88, 1).perfect, true);
        check('molla lv1 premio', evaluatePerfectLaunch(0.88, 1).chips, 300);
        check('molla lv1 spinta extra', evaluatePerfectLaunch(0.88, 1).forceBonus, 0.08);
        check('molla lv1 a 0.80: fuori finestra', evaluatePerfectLaunch(0.80, 1).perfect, false);
        check('molla lv2 a 0.80: dentro finestra', evaluatePerfectLaunch(0.80, 2).perfect, true);
        check('molla lv3 a 0.75: dentro finestra', evaluatePerfectLaunch(0.75, 3).perfect, true);
        check('molla lv3 a 0.70: fuori finestra', evaluatePerfectLaunch(0.70, 3).perfect, false);
        check('molla oltre il massimo (clamp 3)', evaluatePerfectLaunch(0.88, 9).chips, 1000);

        const failed = results.filter((r) => !r.pass);
        return { total: results.length, passed: results.length - failed.length, failed };
      }
    };

    ['btn-diff-easy', 'btn-diff-medium', 'btn-diff-hard'].forEach((btnId) => {
      const btn = document.getElementById(btnId);
      if (btn) {
        btn.addEventListener('click', () => {
          selectDifficulty(btn.dataset.diff);
        });
      }
    });

    document.getElementById('btn-endless-continue').addEventListener('click', () => {
      audio.playCarriageReturn();
      gameState.endlessMode = true;
      gameState.ante++;
      gameState.manche = getActiveDifficultyConfig().onlyFinalBosses ? 3 : 1;
      document.getElementById('modal-ante-victory').classList.add('hidden');
      startEncounter();
      showBanner('∞ MODALITÀ INFINITA ATTIVA!');
    });

    document.getElementById('btn-finish-run-victory').addEventListener('click', () => {
      audio.playMechanicalClick(1.0);
      audio.setBossMusicMode(false);
      audio.setPausedMute(false);
      gameState.phase = 'TITLE';
      clearSavedRun();
      renderDifficultySelectorUI();
      renderPersonalBestUI();
      document.getElementById('modal-ante-victory').classList.add('hidden');
      document.getElementById('gameover-view').classList.add('hidden');
      document.getElementById('main-menu-view').classList.remove('hidden');
      document.getElementById('modal-overlay').classList.remove('hidden');
      requestAnimationFrame(() => requestAnimationFrame(maybeShowMenuUnlockTutorial));
    });

    document.getElementById('btn-tutorial-next').addEventListener('click', () => {
      audio.playMechanicalClick(1.15);
      tutorialState.stepIndex++;
      if (tutorialState.stepIndex >= tutorialState.steps.length) {
        closeTutorial();
      } else {
        renderTutorialStep();
      }
    });

    document.getElementById('btn-tutorial-skip').addEventListener('click', () => {
      audio.playMechanicalClick(0.9);
      closeTutorial();
    });

    document.getElementById('btn-skill-tutorial-next').addEventListener('click', () => {
      audio.playMechanicalClick(1.1);
      advanceSkillTutorial();
    });

    document.getElementById('btn-skill-tutorial-skip').addEventListener('click', () => {
      audio.playMechanicalClick(0.9);
      dismissSkillTutorial(true);
    });

    document.getElementById('btn-exit-game').addEventListener('click', () => {
      audio.init();
      audio.playMechanicalClick(0.8);
      document.getElementById('main-menu-view').classList.add('hidden');
      document.getElementById('gameover-view').classList.remove('hidden');
      document.getElementById('overlay-subtitle').textContent = 'SESSIONE TERMINATA';
      document.getElementById('overlay-title').textContent = 'ARRIVEDERCI';
      document.getElementById('gameover-stats').classList.add('hidden');
      document.getElementById('new-record-badge').classList.add('hidden');
      document.getElementById('lb-panel-gameover')?.classList.add('hidden');
    });

    document.getElementById('btn-back-main-menu').addEventListener('click', () => {
      audio.playMechanicalClick(0.95);
      audio.setBossMusicMode(false);
      audio.setPausedMute(false);
      gameState.phase = 'TITLE';
      renderDifficultySelectorUI();
      updateContinueRunButtonUI();
      renderPersonalBestUI();
      document.getElementById('gameover-view').classList.add('hidden');
      document.getElementById('modal-pause').classList.add('hidden');
      document.getElementById('main-menu-view').classList.remove('hidden');
      document.getElementById('modal-overlay').classList.remove('hidden');
      requestAnimationFrame(() => requestAnimationFrame(maybeShowMenuUnlockTutorial));
    });

    document.getElementById('btn-open-collection').addEventListener('click', () => {
      audio.playMechanicalClick(1.05);
      openCollection();
    });
    document.getElementById('btn-close-collection').addEventListener('click', () => {
      audio.playMechanicalClick(0.9);
      closeCollection();
    });

    const btnOpenBlackMarket = document.getElementById('btn-open-black-market');
    if (btnOpenBlackMarket) {
      btnOpenBlackMarket.addEventListener('click', () => {
        if (btnOpenBlackMarket.dataset.locked === '1') {
          audio.playMechanicalClick(0.6);
          showBlackMarketLockedHint();
          return;
        }
        audio.playMechanicalClick(1.0);
        openBlackMarket();
      });
      // Passando/dragando il mouse sopra, se bloccato, spiega come sbloccarlo
      btnOpenBlackMarket.addEventListener('mouseenter', () => {
        if (btnOpenBlackMarket.dataset.locked === '1') {
          showBlackMarketLockedHint();
        }
      });
    }
    ['bm-close', 'bm-back'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', () => {
        audio.playMechanicalClick(0.9);
        closeBlackMarket();
      });
    });
    const btnBuySeal = document.getElementById('bm-buy-seal');
    if (btnBuySeal) {
      btnBuySeal.addEventListener('click', buySealWithMoney);
    }
    const btnBmIntroOk = document.getElementById('btn-bm-intro-ok');
    if (btnBmIntroOk) {
      btnBmIntroOk.addEventListener('click', () => {
        audio.playMechanicalClick(0.9);
        hideBmIntro();
      });
    }

    const btnToggleMenuLb = document.getElementById('btn-toggle-menu-leaderboard');
    if (btnToggleMenuLb) {
      btnToggleMenuLb.addEventListener('click', () => {
        audio.playMechanicalClick(0.95);
        const collapse = document.getElementById('menu-leaderboard-collapse');
        const caret = document.getElementById('menu-leaderboard-caret');
        if (!collapse) return;
        const wasHidden = collapse.classList.contains('hidden');
        collapse.classList.toggle('hidden', !wasHidden);
        if (caret) caret.style.transform = wasHidden ? 'rotate(180deg)' : 'rotate(0deg)';
      });
    }

    document.getElementById('btn-resume-game').addEventListener('click', () => {
      if (gameState.phase === 'PAUSED') {
        togglePauseMenu();
      }
    });

    document.getElementById('btn-pause-to-menu').addEventListener('click', () => {
      audio.playMechanicalClick(0.9);
      saveRunToStorage();
      audio.setBossMusicMode(false);
      audio.setPausedMute(false);
      gameState.phase = 'TITLE';
      renderDifficultySelectorUI();
      updateContinueRunButtonUI();
      renderPersonalBestUI();
      document.getElementById('modal-pause').classList.add('hidden');
      document.getElementById('gameover-view').classList.add('hidden');
      document.getElementById('main-menu-view').classList.remove('hidden');
      document.getElementById('modal-overlay').classList.remove('hidden');
    });

    // Impostazioni Volumi & Schermo Intero
    document.getElementById('btn-menu-settings').addEventListener('click', openAudioSettings);
    document.getElementById('btn-pause-settings').addEventListener('click', openAudioSettings);
    document.getElementById('btn-open-settings-hud').addEventListener('click', openAudioSettings);
    document.getElementById('btn-close-settings').addEventListener('click', () => {
      audio.playMechanicalClick(1.1);
      document.getElementById('modal-audio-settings').classList.add('hidden');
    });

    // Modale Controlli (tastiera / gamepad / touch)
    function openControlsModal() {
      audio.init();
      audio.playMechanicalClick(1.05);
      updateGamepadStatusUI();
      document.getElementById('modal-controls').classList.remove('hidden');
      refreshI18n(true);
    }

    function closeControlsModal() {
      audio.playMechanicalClick(0.95);
      document.getElementById('modal-controls').classList.add('hidden');
    }

    document.getElementById('btn-menu-controls').addEventListener('click', openControlsModal);
    document.getElementById('btn-close-controls').addEventListener('click', closeControlsModal);

    document.getElementById('btn-toggle-fullscreen').addEventListener('click', () => {
      audio.playMechanicalClick(1.05);
      autoFullscreenEnabled = !autoFullscreenEnabled;
      try {
        localStorage.setItem(FULLSCREEN_PREF_KEY, String(autoFullscreenEnabled));
      } catch (e) {}
      updateFullscreenButtonUI();
      if (autoFullscreenEnabled) {
        requestAutoFullscreen();
      } else if (document.fullscreenElement || document.webkitFullscreenElement) {
        const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
        if (exitFs) {
          try { exitFs.call(document); } catch (e) {}
        }
      }
    });

    /* ---------------------- Selettore lingua IT / EN ---------------------- */
    document.querySelectorAll('[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!window.i18n) return;
        audio.playMechanicalClick(1.05);
        window.i18n.setLang(btn.dataset.lang);
        updateLanguageButtonsUI();
        // I testi dinamici (HUD, banner, tooltip) vanno rigenerati subito.
        updateHUD();
        refreshI18n(true);
      });
    });
    updateLanguageButtonsUI();

    const masterSlider = document.getElementById('slider-master-vol');
    const musicSlider = document.getElementById('slider-music-vol');
    const sfxSlider = document.getElementById('slider-sfx-vol');

    function syncAudioSliders() {
      const mVal = Number(masterSlider.value);
      const muVal = Number(musicSlider.value);
      const sVal = Number(sfxSlider.value);
      document.getElementById('val-master-vol').textContent = `${mVal}%`;
      document.getElementById('val-music-vol').textContent = `${muVal}%`;
      document.getElementById('val-sfx-vol').textContent = `${sVal}%`;
      audio.setVolumes(mVal, muVal, sVal);
    }

    masterSlider.addEventListener('input', syncAudioSliders);
    musicSlider.addEventListener('input', syncAudioSliders);
    sfxSlider.addEventListener('input', () => {
      syncAudioSliders();
      audio.playMechanicalClick(1.0);
    });

    document.getElementById('btn-open-skill-tree').addEventListener('click', () => {
      const enc = getCurrentEncounter();
      const totalScore = getLiveRoundTotal();
      if (!gameState.endlessMode && enc.isFinalBoss && gameState.ante >= enc.maxAnte) {
        document.getElementById('modal-round-summary').classList.add('hidden');
        openAnteVictoryModal(enc, totalScore);
        return;
      }
      openSkillTree(true);
    });

    document.getElementById('btn-confirm-skills').addEventListener('click', () => {
      confirmPendingSkills();
    });

    document.getElementById('btn-reset-pending-skills').addEventListener('click', () => {
      clearPendingSkillSelections();
      audio.playMechanicalClick(0.8);
      renderSkillTree();
    });

    document.getElementById('btn-open-tree-hud').addEventListener('click', () => {
      if (gameState.phase === 'PLAYING') {
        openSkillTree(false);
      }
    });

    const btnOpenTreeMobile = document.getElementById('btn-open-tree-mobile');
    if (btnOpenTreeMobile) {
      btnOpenTreeMobile.addEventListener('click', () => {
        if (gameState.phase === 'PLAYING') {
          openSkillTree(false);
        }
      });
    }

    const btnMobileAudioBox = document.getElementById('btn-mobile-audio-box');
    if (btnMobileAudioBox) {
      btnMobileAudioBox.addEventListener('click', openAudioSettings);
    }

    document.getElementById('btn-next-round').addEventListener('click', (e) => {
      const totals = getPendingTotals();
      if (totals.totalSelectedCount > 0) {
        confirmPendingSkills();
      }
      const mode = e.currentTarget.dataset.mode;
      document.getElementById('modal-skill-tree').classList.add('hidden');
      audio.playCarriageReturn();

      if (mode === 'advance') {
        const diffCfg = getActiveDifficultyConfig();
        if (diffCfg.onlyFinalBosses) {
          gameState.ante++;
          gameState.manche = 3;
        } else if (gameState.manche < 3) {
          gameState.manche++;
        } else {
          gameState.ante++;
          gameState.manche = 1;
        }
        startEncounter();
      } else {
        gameState.phase = 'PLAYING';
        updateHUD();
      }
    });

    document.getElementById('btn-toggle-sound').addEventListener('click', (e) => {
      audio.init();
      const muted = audio.toggleMute();
      const label = muted ? 'AUDIO: OFF' : 'AUDIO: ON';
      e.target.textContent = label;
      const mobAudioLabel = document.getElementById('mobile-audio-status-label');
      if (mobAudioLabel) {
        mobAudioLabel.textContent = label;
        mobAudioLabel.style.color = muted ? '#ef4444' : '#fde047';
      }
    });

    window.addEventListener('resize', () => {
      if (gameState.phase === 'SKILL_TREE') {
        drawTreeConnections();
      }
      if (tutorialState.active) {
        positionTutorialOverlay();
      }
      if (SKILL_TUT_STATE.active) {
        positionSkillTutorialHighlights();
      }
    });

    // Attivazione automatica schermo intero alla prima interazione utente
    function handleFirstFullscreenGesture() {
      requestAutoFullscreen();
      window.removeEventListener('pointerdown', handleFirstFullscreenGesture);
      window.removeEventListener('keydown', handleFirstFullscreenGesture);
    }
    window.addEventListener('pointerdown', handleFirstFullscreenGesture, { passive: true });
    window.addEventListener('keydown', handleFirstFullscreenGesture, { passive: true });

    // Inizializzazione iniziale
    try {
      resizeCanvas();
      updateFullscreenButtonUI();
      renderDifficultySelectorUI();
      updateContinueRunButtonUI();
      renderPersonalBestUI();
      initCollectibles();
      updateHUD();
      updateGamepadStatusUI();
      requestAnimationFrame(gameLoop);
      // Se il tutorial di sblocco MEDIA era rimasto in sospeso, mostralo nel menu.
      setTimeout(maybeShowMenuUnlockTutorial, 700);
    } catch (err) {
      console.error('Errore inizializzazione gioco:', err);
    }