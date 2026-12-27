/**
 * Zero-dependency Web Audio Synthesizer & Makoto Shinkai / "Your Name" Style Anime Soundtrack
 * Built for WeChat / QQ mobile WebViews (zero external MP3/CDN files).
 *
 * 2027 Mode BGM Tracks (switchable):
 * - Track 0: 《黄昏之时 · 彗星序曲》 — Inspired by "Your Name" (Sparkle / Katawaredoki):
 *   Crystalline E-Major anime grand piano ostinato + soaring lyrical right-hand melody +
 *   warm cello & swelling cinema strings entering on the emotional chorus + spacious hall reverb!
 * - Track 1: 《星夜独奏 · 温柔钢琴》 — Intimate Mitsuha-style tender 3/4 solo anime piano & celesta.
 *
 * 2026 Mode BGM: Soft cyber ambient pulse.
 */

const NOTE = {
  E2: 82.41, Fs2: 92.50, Gs2: 103.83, A2: 110.0, B2: 123.47,
  Cs3: 138.59, D3: 146.83, Ds3: 155.56, E3: 164.81, Fs3: 185.0, G3: 196.0, Gs3: 207.65, A3: 220.0, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Ds4: 311.13, E4: 329.63, Fs4: 369.99, G4: 392.0, Gs4: 415.30, A4: 440.0, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, E5: 659.25, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.0, B5: 987.77,
  Cs6: 1108.73, D6: 1174.66, Ds6: 1244.51, E6: 1318.51, Fs6: 1479.98, Gs6: 1661.22,
};

/**
 * Track 0: 《黄昏之时 · 彗星序曲》 (E Major, ~88 BPM -> 340ms per 8th-note)
 * Phrase A (Bars 1-8): Sparkling crystalline anime piano ostinato + tender bittersweet melody (Sparkle intro vibe)
 * Phrase B (Bars 9-16): Soaring high-register melody + warm cinema strings & cello swell (Katawaredoki climax!)
 */
const YOUR_NAME_BARS = [
  // --- Phrase A: Sparkling twilight piano (intimate & crystalline) ---
  { // Bar 1: Amaj7(9)
    bass: NOTE.A2,
    arp: [NOTE.A3, NOTE.E4, NOTE.B4, NOTE.Cs5, NOTE.E5, NOTE.B4, NOTE.Gs4, NOTE.E4],
    mel: [NOTE.E5, 0, NOTE.Fs5, NOTE.Gs5, NOTE.B5, 0, NOTE.Gs5, NOTE.Fs5],
    strings: null,
    sparkle: [0, 0, 0, 0, NOTE.E6, 0, 0, 0],
  },
  { // Bar 2: B6(add11)
    bass: NOTE.B2,
    arp: [NOTE.B3, NOTE.Fs4, NOTE.B4, NOTE.Ds5, NOTE.Fs5, NOTE.Ds5, NOTE.B4, NOTE.Fs4],
    mel: [NOTE.Fs5, 0, NOTE.Gs5, NOTE.Fs5, NOTE.Ds5, 0, 0, NOTE.B4],
    strings: null,
    sparkle: [0, 0, 0, 0, 0, 0, NOTE.Fs6, 0],
  },
  { // Bar 3: G#m7
    bass: NOTE.Gs2,
    arp: [NOTE.Gs3, NOTE.Ds4, NOTE.Gs4, NOTE.B4, NOTE.Ds5, NOTE.B4, NOTE.Gs4, NOTE.Ds4],
    mel: [NOTE.B5, 0, NOTE.Gs5, NOTE.Fs5, NOTE.Gs5, 0, NOTE.Fs5, NOTE.E5],
    strings: null,
    sparkle: [NOTE.Ds6, 0, 0, 0, 0, 0, 0, 0],
  },
  { // Bar 4: C#m7(9)
    bass: NOTE.Cs3,
    arp: [NOTE.Cs4, NOTE.Gs4, NOTE.B4, NOTE.Ds5, NOTE.E5, NOTE.B4, NOTE.Gs4, NOTE.E4],
    mel: [NOTE.E5, 0, NOTE.Fs5, NOTE.Gs5, NOTE.E5, 0, 0, 0],
    strings: [NOTE.Cs4, NOTE.Gs4, NOTE.B4],
    sparkle: [0, 0, 0, 0, NOTE.B5, 0, NOTE.Cs6, 0],
  },
  { // Bar 5: F#m7(9)
    bass: NOTE.Fs2,
    arp: [NOTE.Fs3, NOTE.Cs4, NOTE.Fs4, NOTE.A4, NOTE.Gs4, NOTE.Fs4, NOTE.Cs4, NOTE.A3],
    mel: [NOTE.A5, 0, NOTE.Gs5, NOTE.Fs5, NOTE.E5, 0, NOTE.Fs5, NOTE.Gs5],
    strings: [NOTE.Fs3, NOTE.A3, NOTE.Cs4, NOTE.E4],
    sparkle: [0, 0, 0, 0, 0, 0, 0, NOTE.Cs6],
  },
  { // Bar 6: B7sus4 -> B
    bass: NOTE.B2,
    arp: [NOTE.B3, NOTE.Fs4, NOTE.A4, NOTE.E5, NOTE.Ds5, NOTE.B4, NOTE.Fs4, NOTE.Ds4],
    mel: [NOTE.Fs5, 0, 0, NOTE.E5, NOTE.Ds5, 0, NOTE.E5, NOTE.Fs5],
    strings: [NOTE.B3, NOTE.Ds4, NOTE.Fs4],
    sparkle: [0, 0, 0, 0, NOTE.B5, 0, 0, 0],
  },
  { // Bar 7: Emaj7(9)
    bass: NOTE.E2,
    arp: [NOTE.E3, NOTE.B3, NOTE.Fs4, NOTE.Gs4, NOTE.B4, NOTE.E5, NOTE.B4, NOTE.Gs4],
    mel: [NOTE.Gs5, 0, NOTE.B5, 0, NOTE.E6, 0, NOTE.B5, NOTE.Gs5],
    strings: [NOTE.E3, NOTE.B3, NOTE.Gs4, NOTE.B4],
    sparkle: [0, 0, 0, 0, NOTE.Gs6, 0, 0, 0],
  },
  { // Bar 8: E/G# gentle emotional lift into chorus
    bass: NOTE.Gs2,
    arp: [NOTE.Gs3, NOTE.B3, NOTE.E4, NOTE.Fs4, NOTE.Gs4, NOTE.B4, NOTE.E5, NOTE.B4],
    mel: [NOTE.Fs5, 0, NOTE.Gs5, 0, NOTE.B5, 0, NOTE.Cs6, NOTE.Ds6],
    strings: [NOTE.Gs3, NOTE.B3, NOTE.E4, NOTE.Gs4],
    sparkle: [0, 0, 0, 0, 0, 0, NOTE.E6, 0],
  },

  // --- Phrase B: Katawaredoki / Comet Bloom (Soaring piano + warm swelling strings!) ---
  { // Bar 9: Amaj7(9) soaring peak
    bass: NOTE.A2,
    arp: [NOTE.A3, NOTE.E4, NOTE.A4, NOTE.B4, NOTE.Cs5, NOTE.E5, NOTE.B4, NOTE.E4],
    mel: [NOTE.E6, 0, NOTE.Ds6, NOTE.Cs6, NOTE.B5, 0, NOTE.Cs6, NOTE.Ds6],
    strings: [NOTE.A3, NOTE.Cs4, NOTE.E4, NOTE.Gs4, NOTE.B4],
    sparkle: [NOTE.E6, 0, 0, 0, 0, 0, 0, 0],
  },
  { // Bar 10: B6(add9)
    bass: NOTE.B2,
    arp: [NOTE.B3, NOTE.Fs4, NOTE.B4, NOTE.Cs5, NOTE.Ds5, NOTE.Fs5, NOTE.Ds5, NOTE.B4],
    mel: [NOTE.B5, 0, NOTE.Cs6, NOTE.B5, NOTE.Fs5, 0, NOTE.Gs5, NOTE.A5],
    strings: [NOTE.B3, NOTE.Ds4, NOTE.Fs4, NOTE.Gs4],
    sparkle: [0, 0, NOTE.Fs6, 0, 0, 0, 0, 0],
  },
  { // Bar 11: G#m7 -> soaring leap
    bass: NOTE.Gs2,
    arp: [NOTE.Gs3, NOTE.Ds4, NOTE.Gs4, NOTE.B4, NOTE.Ds5, NOTE.Fs5, NOTE.Ds5, NOTE.B4],
    mel: [NOTE.Gs5, 0, NOTE.B5, NOTE.Cs6, NOTE.Ds6, 0, NOTE.Cs6, NOTE.B5],
    strings: [NOTE.Gs3, NOTE.B3, NOTE.Ds4, NOTE.Fs4],
    sparkle: [0, 0, 0, 0, NOTE.Gs6, 0, 0, 0],
  },
  { // Bar 12: C#m7(11) bittersweet tenderness
    bass: NOTE.Cs3,
    arp: [NOTE.Cs4, NOTE.Gs4, NOTE.B4, NOTE.E5, NOTE.Fs5, NOTE.E5, NOTE.B4, NOTE.Gs4],
    mel: [NOTE.Cs6, 0, NOTE.B5, 0, NOTE.Gs5, 0, NOTE.Fs5, NOTE.Gs5],
    strings: [NOTE.Cs4, NOTE.E4, NOTE.Gs4, NOTE.B4],
    sparkle: [0, 0, 0, NOTE.E6, 0, 0, 0, 0],
  },
  { // Bar 13: F#m7 -> yearning climb
    bass: NOTE.Fs2,
    arp: [NOTE.Fs3, NOTE.Cs4, NOTE.Fs4, NOTE.A4, NOTE.Cs5, NOTE.A4, NOTE.Fs4, NOTE.Cs4],
    mel: [NOTE.A5, 0, NOTE.B5, NOTE.Cs6, NOTE.B5, 0, NOTE.A5, NOTE.Gs5],
    strings: [NOTE.Fs3, NOTE.A3, NOTE.Cs4, NOTE.E4],
    sparkle: [0, 0, 0, 0, NOTE.E6, 0, 0, 0],
  },
  { // Bar 14: B7sus4 -> B7 warm heart-tug cadence
    bass: NOTE.B2,
    arp: [NOTE.B3, NOTE.Fs4, NOTE.B4, NOTE.E5, NOTE.Ds5, NOTE.B4, NOTE.Fs4, NOTE.B3],
    mel: [NOTE.Fs5, 0, NOTE.Gs5, NOTE.A5, NOTE.Fs5, 0, NOTE.E5, NOTE.Ds5],
    strings: [NOTE.B3, NOTE.E4, NOTE.Fs4, NOTE.A4],
    sparkle: [0, 0, 0, 0, 0, 0, NOTE.B5, 0],
  },
  { // Bar 15: Emaj7(9) radiant home resolution
    bass: NOTE.E2,
    arp: [NOTE.E3, NOTE.B3, NOTE.E4, NOTE.Gs4, NOTE.B4, NOTE.E5, NOTE.Fs5, NOTE.B4],
    mel: [NOTE.E5, 0, NOTE.Gs5, NOTE.B5, NOTE.E6, 0, 0, 0],
    strings: [NOTE.E3, NOTE.B3, NOTE.E4, NOTE.Gs4, NOTE.B4],
    sparkle: [0, 0, 0, 0, NOTE.Gs6, 0, NOTE.Fs6, 0],
  },
  { // Bar 16: Eadd9 shimmering tail before seamless repeat
    bass: NOTE.E2,
    arp: [NOTE.E3, NOTE.B3, NOTE.Fs4, NOTE.Gs4, NOTE.B4, NOTE.Fs4, NOTE.E4, NOTE.B3],
    mel: [NOTE.B5, 0, NOTE.Gs5, 0, NOTE.E5, 0, 0, 0],
    strings: [NOTE.E3, NOTE.B3, NOTE.Fs4, NOTE.Gs4],
    sparkle: [0, 0, 0, 0, NOTE.E6, 0, 0, 0],
  },
];

/** Track 1: 《星夜独奏 · 温柔钢琴》 — Tender Mitsuha-style 3/4 solo piano & celesta in G Major */
const TENDER_WALTZ_BARS = [
  { pad: [NOTE.G3, NOTE.B3, NOTE.D4], bass: [NOTE.G3, 0, NOTE.D4, NOTE.B4, NOTE.D4, 0], box: [NOTE.B5, 0, NOTE.D6, 0, NOTE.Fs6, NOTE.E6] },
  { pad: [NOTE.D3, NOTE.Fs3, NOTE.A3], bass: [NOTE.D3, 0, NOTE.A3, NOTE.Fs4, NOTE.A3, 0], box: [NOTE.D6, 0, NOTE.A5, 0, NOTE.B5, NOTE.A5] },
  { pad: [NOTE.E3, NOTE.G3, NOTE.B3], bass: [NOTE.E3, 0, NOTE.B3, NOTE.G4, NOTE.B3, 0], box: [NOTE.G5, 0, NOTE.B5, 0, NOTE.E6, NOTE.D6] },
  { pad: [NOTE.B2, NOTE.Fs3, NOTE.B3], bass: [NOTE.B2, 0, NOTE.Fs3, NOTE.D4, NOTE.Fs3, 0], box: [NOTE.B5, 0, NOTE.Fs5, 0, 0, NOTE.A5] },
  { pad: [NOTE.C3, NOTE.E3, NOTE.G3], bass: [NOTE.C3, 0, NOTE.G3, NOTE.E4, NOTE.G3, 0], box: [NOTE.G5, 0, NOTE.C6, 0, NOTE.E6, NOTE.D6] },
  { pad: [NOTE.G3, NOTE.B3, NOTE.D4], bass: [NOTE.B2, 0, NOTE.G3, NOTE.D4, NOTE.G3, 0], box: [NOTE.B5, 0, NOTE.G5, 0, NOTE.A5, NOTE.B5] },
  { pad: [NOTE.A2, NOTE.E3, NOTE.G3], bass: [NOTE.A2, 0, NOTE.E3, NOTE.C4, NOTE.E3, 0], box: [NOTE.C6, 0, NOTE.B5, 0, NOTE.A5, NOTE.G5] },
  { pad: [NOTE.D3, NOTE.Fs3, NOTE.A3], bass: [NOTE.D3, 0, NOTE.A3, NOTE.Fs4, NOTE.D4, 0], box: [NOTE.A5, 0, NOTE.D6, 0, 0, 0] },
];

/**
 * 2026 Mode: Earth Online Cyber-Digital Synthwave / Chiptune Engine
 * Key: C# minor (relative minor of 2027's E major for a seamless harmonic midnight transition!)
 * 4-bar 16th-note loop (64 steps, 134ms/step ≈ 112 BPM)
 */
const CYBER_BARS_2026 = [
  { // Bar 1: C#m7
    bass: NOTE.Cs3,
    arp: [NOTE.Cs4, NOTE.Gs4, NOTE.B4, NOTE.E5, NOTE.Gs5, NOTE.E5, NOTE.B4, NOTE.Gs4, NOTE.Cs4, NOTE.Gs4, NOTE.B4, NOTE.E5, NOTE.Fs5, NOTE.E5, NOTE.B4, NOTE.Gs4],
    lead: [NOTE.Gs5, 0, 0, NOTE.Fs5, 0, 0, NOTE.E5, 0, 0, 0, NOTE.Ds5, 0, NOTE.E5, 0, 0, 0],
    pad: [NOTE.Cs4, NOTE.E4, NOTE.Gs4, NOTE.B4],
  },
  { // Bar 2: Amaj7
    bass: NOTE.A2,
    arp: [NOTE.A3, NOTE.E4, NOTE.Gs4, NOTE.Cs5, NOTE.E5, NOTE.Cs5, NOTE.Gs4, NOTE.E4, NOTE.A3, NOTE.E4, NOTE.Gs4, NOTE.B4, NOTE.Cs5, NOTE.B4, NOTE.Gs4, NOTE.E4],
    lead: [NOTE.Cs5, 0, 0, NOTE.E5, 0, 0, NOTE.Gs5, 0, 0, 0, NOTE.Fs5, 0, NOTE.E5, 0, 0, 0],
    pad: [NOTE.A3, NOTE.Cs4, NOTE.E4, NOTE.Gs4],
  },
  { // Bar 3: B6
    bass: NOTE.B2,
    arp: [NOTE.B3, NOTE.Fs4, NOTE.B4, NOTE.Ds5, NOTE.Fs5, NOTE.Ds5, NOTE.B4, NOTE.Fs4, NOTE.B3, NOTE.Fs4, NOTE.Gs4, NOTE.Ds5, NOTE.Fs5, NOTE.Ds5, NOTE.B4, NOTE.Fs4],
    lead: [NOTE.Ds5, 0, 0, NOTE.Fs5, 0, 0, NOTE.B5, 0, 0, 0, NOTE.Gs5, 0, NOTE.Fs5, 0, 0, 0],
    pad: [NOTE.B3, NOTE.Ds4, NOTE.Fs4, NOTE.Gs4],
  },
  { // Bar 4: G#m7 -> suspenseful cyber turnaround
    bass: NOTE.Gs2,
    arp: [NOTE.Gs3, NOTE.Ds4, NOTE.Gs4, NOTE.B4, NOTE.Ds5, NOTE.B4, NOTE.Gs4, NOTE.Ds4, NOTE.Gs3, NOTE.Ds4, NOTE.Fs4, NOTE.B4, NOTE.Ds5, NOTE.Fs5, NOTE.Gs5, NOTE.Ds5],
    lead: [NOTE.Gs5, 0, 0, NOTE.Fs5, 0, 0, NOTE.Ds5, 0, NOTE.E5, 0, NOTE.Fs5, 0, NOTE.Ds5, 0, 0, 0],
    pad: [NOTE.Gs3, NOTE.B3, NOTE.Ds4, NOTE.Fs4],
  },
];

export const TRACK_META = [
  { id: 0, short: '🎹 黄昏之时', title: '《黄昏之时 · 彗星序曲》· 你的名字风钢琴弦乐' },
  { id: 1, short: '🎼 星夜独奏', title: '《星夜独奏 · 温柔钢琴》· 治愈三拍钢琴八音盒' },
];

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.reverbBus = null;
    this.muted = false;
    this.bgmEnabled = false;
    this.bgmTimer = null;
    this.stepIndex = 0;
    this.phase = '2026';
    this.trackIndex = 0;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
        this.setupAudioGraph();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setupAudioGraph() {
    const ctx = this.ctx;
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.88;
    this.masterGain.connect(ctx.destination);

    // Spacious Makoto Shinkai concert-hall reverb bus (3-tap filtered feedback network)
    const d1 = ctx.createDelay(1.0);
    const d2 = ctx.createDelay(1.0);
    const d3 = ctx.createDelay(1.0);
    d1.delayTime.value = 0.23;
    d2.delayTime.value = 0.37;
    d3.delayTime.value = 0.53;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2800;

    const fb1 = ctx.createGain();
    fb1.gain.value = 0.34;
    const fb2 = ctx.createGain();
    fb2.gain.value = 0.28;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.42;

    this.reverbBus = ctx.createGain();
    this.reverbBus.gain.value = 1.0;

    this.reverbBus.connect(d1);
    this.reverbBus.connect(d2);
    this.reverbBus.connect(d3);

    d1.connect(lp);
    d2.connect(lp);
    d3.connect(lp);
    lp.connect(wetGain);

    lp.connect(fb1);
    fb1.connect(d2);
    d2.connect(fb2);
    fb2.connect(d3);

    wetGain.connect(this.masterGain);
  }

  unlockFromGesture() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.bgmEnabled && !this.muted) {
      this.bgmEnabled = true;
      this.startBgmLoop();
    }
  }

  setPhase(phase) {
    if (this.phase === phase) return;
    this.phase = phase;
    this.stepIndex = 0;
    if (this.bgmEnabled && !this.muted) {
      this.startBgmLoop();
    }
  }

  cycleTrack() {
    this.trackIndex = (this.trackIndex + 1) % TRACK_META.length;
    this.stepIndex = 0;
    if (this.muted) {
      this.muted = false;
      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.88, ctx.currentTime, 0.08);
      }
    }
    this.bgmEnabled = true;
    this.startBgmLoop();
    this.playAnimeGrandPiano(this.trackIndex === 0 ? NOTE.B5 : NOTE.D6, 0.06, 1.2, true);
    return TRACK_META[this.trackIndex];
  }

  getCurrentTrack() {
    return TRACK_META[this.trackIndex];
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopBgmLoop();
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05);
      }
    } else {
      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.88, ctx.currentTime, 0.08);
      }
      this.bgmEnabled = true;
      this.startBgmLoop();
      this.playAnimeGrandPiano(NOTE.B5, 0.055, 1.0, true);
    }
    return !this.muted;
  }

  startBgmLoop() {
    this.stopBgmLoop();
    if (this.muted || !this.bgmEnabled) return;

    const tick = () => {
      if (this.muted || !this.bgmEnabled) return;
      const ctx = this.ensureContext();
      if (ctx && document.visibilityState === 'visible') {
        if (this.phase === '2027') {
          if (this.trackIndex === 0) {
            this.playYourNameStep(this.stepIndex);
          } else {
            this.playTenderWaltzStep(this.stepIndex);
          }
        } else if (this.phase === '2026') {
          this.playCyberStep(this.stepIndex);
        }
        this.stepIndex += 1;
      }
      // Expressive slight rubato on phrase turnarounds for 2027 piano; crisp 16th-note pulse for 2026 cyber!
      const baseMs = this.phase === '2027' ? (this.trackIndex === 0 ? 345 : 375) : 136;
      const isPhraseEnd = this.phase === '2027' && this.trackIndex === 0 && (this.stepIndex % 64 === 0);
      this.bgmTimer = window.setTimeout(tick, isPhraseEnd ? baseMs + 140 : baseMs);
    };
    this.bgmTimer = window.setTimeout(tick, 140);
  }

  stopBgmLoop() {
    if (this.bgmTimer) {
      window.clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  playYourNameStep(step) {
    const barIdx = Math.floor(step / 8) % YOUR_NAME_BARS.length;
    const beat = step % 8;
    const bar = YOUR_NAME_BARS[barIdx];
    const isChorus = barIdx >= 8;

    // Beat 0: Deep warm resonant piano bass root + optional swelling cinema strings
    if (beat === 0) {
      if (bar.bass) {
        this.playAnimeGrandPiano(bar.bass, isChorus ? 0.062 : 0.048, 2.7, false);
      }
      if (bar.strings) {
        this.playCinemaStrings(bar.strings, isChorus ? 0.017 : 0.011, 2.95);
      }
    }

    // Sparkling Makoto Shinkai / RADWIMPS piano arpeggio ostinato
    const arpFreq = bar.arp[beat];
    if (arpFreq) {
      const vel = beat === 0 ? 0.044 : (beat === 4 ? 0.038 : 0.028);
      this.playAnimeGrandPiano(arpFreq, vel, 1.55, false);
    }

    // Soaring emotional anime grand piano right-hand lead
    const melFreq = bar.mel[beat];
    if (melFreq) {
      this.playAnimeGrandPiano(melFreq, isChorus ? 0.072 : 0.06, 2.3, true);
    }

    // High crystalline piano/celesta starlight accent
    const spFreq = bar.sparkle[beat];
    if (spFreq) {
      this.playCelesta(spFreq, 0.026, 1.85);
    }
  }

  playTenderWaltzStep(step) {
    const barIdx = Math.floor(step / 6) % TENDER_WALTZ_BARS.length;
    const beat = step % 6;
    const bar = TENDER_WALTZ_BARS[barIdx];

    if (beat === 0 && bar.pad) {
      this.playCinemaStrings(bar.pad, 0.011, 2.4);
    }
    const bassFreq = bar.bass[beat];
    if (bassFreq) {
      this.playAnimeGrandPiano(bassFreq, beat === 0 ? 0.045 : 0.028, 1.4, false);
    }
    const boxFreq = bar.box[beat];
    if (boxFreq) {
      this.playAnimeGrandPiano(boxFreq, 0.045, 1.8, true);
      this.playCelesta(boxFreq, 0.024, 1.7);
    }
  }

  playCyberStep(step) {
    const barIdx = Math.floor(step / 16) % CYBER_BARS_2026.length;
    const sub = step % 16;
    const bar = CYBER_BARS_2026[barIdx];

    // 1. Driving 8th-note neon synthwave bass pulse
    if (sub % 2 === 0) {
      const octaveBoost = (sub === 6 || sub === 14) ? 2 : 1;
      this.playCyberBass(bar.bass * octaveBoost, sub % 4 === 0 ? 0.055 : 0.036, 0.22);
    }

    // 2. Crisp 16th-note chiptune / holographic data arpeggio
    const arpFreq = bar.arp[sub];
    if (arpFreq) {
      const accent = sub % 4 === 0 ? 0.024 : 0.015;
      this.playCyberBitArp(arpFreq, accent, 0.13);
    }

    // 3. Nostalgic cyber synth lead melody
    const leadFreq = bar.lead[sub];
    if (leadFreq) {
      this.playCyberLead(leadFreq, 0.034, 0.42);
    }

    // 4. Sleek futuristic electronic beat (kick + digital hi-hat + crisp clap)
    if (sub % 4 === 0) {
      this.playCyberKick();
    }
    if (sub % 2 === 1) {
      this.playCyberHat(sub % 4 === 3 ? 0.016 : 0.009);
    }
    if (sub === 4 || sub === 12) {
      this.playCyberSnare();
    }

    // 5. Subtle cyber glass pad on bar start
    if (sub === 0) {
      this.playCinemaStrings(bar.pad, 0.007, 2.2);
    }
  }

  /** Punchy resonant sawtooth synthwave bass */
  playCyberBass(freq, peak = 0.05, dur = 0.22) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(980, now);
    filter.frequency.exponentialRampToValueAtTime(190, now + dur);
    filter.Q.value = 3.2;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  /** Crisp 16th-note digital chiptune/square arpeggio blip */
  playCyberBitArp(freq, peak = 0.02, dur = 0.13) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(Math.min(4200, freq * 2.2), now);
    filter.Q.value = 1.6;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);
    if (this.reverbBus) env.connect(this.reverbBus);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  /** Futuristic glassy digital lead synth */
  playCyberLead(freq, peak = 0.034, dur = 0.42) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc1.type = 'square';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq, now);
    osc2.detune.setValueAtTime(9, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, now);
    filter.frequency.exponentialRampToValueAtTime(850, now + dur);
    filter.Q.value = 2.0;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);
    if (this.reverbBus) env.connect(this.reverbBus);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.04);
    osc2.stop(now + dur + 0.04);
  }

  /** Soft punchy electronic kick drum */
  playCyberKick() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
    env.gain.setValueAtTime(0.068, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /** Crisp subtle digital hi-hat tick */
  playCyberHat(peak = 0.012) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.04);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.0);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7200;
    const env = ctx.createGain();
    env.gain.setValueAtTime(peak, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    src.connect(hp);
    hp.connect(env);
    env.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.045);
  }

  /** Sleek filtered electronic clap/snare accent */
  playCyberSnare() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.1);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2100;
    bp.Q.value = 1.2;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.024, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
    src.connect(bp);
    bp.connect(env);
    env.connect(this.masterGain);
    if (this.reverbBus) env.connect(this.reverbBus);
    src.start(now);
    src.stop(now + 0.105);
  }

  /**
   * Crystalline Japanese Anime Grand Piano (inspired by Your Name / RADWIMPS acoustic piano):
   * - Clean fundamental + warm 2nd harmonic + luminous 3rd harmonic with dynamic lowpass decay
   * - Crisp gentle hammer transient for realistic acoustic sparkle
   */
  playAnimeGrandPiano(freq, peak = 0.06, dur = 2.0, isLead = false) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc3.type = 'sine';

    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);
    osc3.frequency.setValueAtTime(freq * 3, now);
    osc2.detune.setValueAtTime(1.8, now);
    osc3.detune.setValueAtTime(-2.2, now);

    const g1 = ctx.createGain();
    const g2 = ctx.createGain();
    const g3 = ctx.createGain();
    g1.gain.value = 0.72;
    g2.gain.value = isLead ? 0.32 : 0.22;
    g3.gain.value = isLead ? 0.14 : 0.07;

    // Bright hammer attack fading gently into warm wood resonance
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isLead ? 4800 : 2800, now);
    filter.frequency.exponentialRampToValueAtTime(isLead ? 1250 : 680, now + dur * 0.75);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.009);
    env.gain.exponentialRampToValueAtTime(peak * 0.42, now + 0.28);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc1.connect(g1);
    osc2.connect(g2);
    osc3.connect(g3);
    g1.connect(filter);
    g2.connect(filter);
    g3.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);
    if (this.reverbBus) env.connect(this.reverbBus);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + dur + 0.06);
    osc2.stop(now + dur + 0.06);
    osc3.stop(now + dur + 0.06);
  }

  /** Silky warm swelling anime cinema strings */
  playCinemaStrings(freqs, gainPerVoice = 0.015, dur = 3.0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.linearRampToValueAtTime(1180, now + dur * 0.5);
    filter.frequency.linearRampToValueAtTime(680, now + dur);
    filter.Q.value = 0.65;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(1.0, now + 0.85);
    env.gain.setValueAtTime(1.0, now + Math.max(0.9, dur - 0.85));
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    filter.connect(env);
    env.connect(this.masterGain);
    if (this.reverbBus) env.connect(this.reverbBus);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const vg = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - (freqs.length - 1) / 2) * 5.2, now);
      vg.gain.value = gainPerVoice;
      osc.connect(vg);
      vg.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.08);
    });
  }

  /** Crystalline anime celesta sparkle */
  playCelesta(freq, peak = 0.04, dur = 1.5) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    osc.type = 'sine';
    overtone.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    overtone.frequency.setValueAtTime(freq * 3, now);

    const og = ctx.createGain();
    og.gain.setValueAtTime(0.08, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(env);
    overtone.connect(og);
    og.connect(env);
    env.connect(this.masterGain);
    if (this.reverbBus) env.connect(this.reverbBus);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + dur + 0.05);
    overtone.stop(now + dur + 0.05);
  }

  playCyberPluck(freq, gainPeak = 0.026, dur = 0.5) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(280, now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    if (this.reverbBus) gain.connect(this.reverbBus);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  playChime(freq = 880, vol = 0.05, dur = 0.65) {
    this.playCelesta(freq, vol, dur);
  }

  playSheepTap(zone = 'body') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (zone === 'head') {
      [NOTE.Gs5, NOTE.B5, NOTE.E6].forEach((f, i) => {
        window.setTimeout(() => this.playAnimeGrandPiano(f, 0.055, 1.1, true), i * 70);
      });
    } else if (zone === 'bell') {
      [NOTE.E6, NOTE.Fs6, NOTE.Gs6].forEach((f, i) => {
        window.setTimeout(() => this.playCelesta(f, 0.045, 0.75), i * 52);
      });
    } else if (zone === 'cheer' || zone === 'wink') {
      [NOTE.E5, NOTE.Gs5, NOTE.B5, NOTE.E6].forEach((f, i) => {
        window.setTimeout(() => this.playAnimeGrandPiano(f, 0.06, 1.0, true), i * 60);
      });
    } else if (zone === 'hug' || zone === 'wish') {
      [NOTE.A5, NOTE.B5, NOTE.Cs6, NOTE.E6].forEach((f, i) => {
        window.setTimeout(() => this.playAnimeGrandPiano(f, 0.056, 1.35, true), i * 75);
      });
    } else {
      [NOTE.Fs5, NOTE.B5, NOTE.Ds6].forEach((f, i) => {
        window.setTimeout(() => this.playCelesta(f, 0.048, 0.75), i * 58);
      });
    }
  }

  playFireworkBurst(isCyber = false) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = isCyber ? 'square' : 'sine';
    osc.frequency.setValueAtTime(isCyber ? 320 : 140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.18);
    og.gain.setValueAtTime(isCyber ? 0.028 : 0.066, now);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(og);
    og.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.24);

    const bufferSize = Math.floor(ctx.sampleRate * 0.35);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isCyber ? 2400 : 1450, now);
    filter.Q.setValueAtTime(1.1, now);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.055, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    noise.connect(filter);
    filter.connect(ng);
    ng.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.36);

    if (!isCyber) {
      const sparklePool = [NOTE.B5, NOTE.Cs6, NOTE.E6, NOTE.Fs6, NOTE.Gs6];
      const f = sparklePool[Math.floor(Math.random() * sparklePool.length)];
      this.playCelesta(f, 0.025, 0.7);
    }
  }

  playTransitionComet() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(246.94, now);
    osc.frequency.exponentialRampToValueAtTime(NOTE.E6, now + 1.45);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.058, now + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
    osc.connect(gain);
    gain.connect(this.masterGain);
    if (this.reverbBus) gain.connect(this.reverbBus);
    osc.start(now);
    osc.stop(now + 1.85);

    const chord = [NOTE.E5, NOTE.Gs5, NOTE.B5, NOTE.E6, NOTE.Gs6];
    chord.forEach((f, idx) => {
      window.setTimeout(() => this.playAnimeGrandPiano(f, 0.06, 2.2, true), 1350 + idx * 80);
    });
  }

  playGiftFanfare() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [NOTE.E5, NOTE.Gs5, NOTE.B5, NOTE.Cs6, NOTE.E6, NOTE.Gs6];
    notes.forEach((f, idx) => {
      window.setTimeout(() => this.playAnimeGrandPiano(f, 0.062, 1.5, true), idx * 82);
    });
  }
}
