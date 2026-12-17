/**
 * Procedural Web Audio API Sound and Adaptive Music Engine
 * Self-contained without external audio dependencies.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private isMuted: boolean = false;
  private currentTheme: "school" | "college" | "work" | "march" | "none" = "none";
  private musicInterval: number | null = null;
  private musicStep: number = 0;

  constructor() {
    // Lazy initialize on first gesture
  }

  private initContext() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.6;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.45;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.55;
      this.sfxGain.connect(this.masterGain);
    } catch {
      // Audio context might fail silently in restricted environments
    }
  }

  public unlock() {
    this.initContext();
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : 0.6, this.ctx.currentTime);
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public play(type: "jump" | "duck" | "land" | "stumble" | "hold_tick" | "hold_complete" | "notify" | "shatter" | "click" | "heartbeat" | "paper") {
    if (this.isMuted) return;
    this.unlock();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;

    switch (type) {
      case "jump": {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(220, t);
        osc.frequency.exponentialRampToValueAtTime(560, t + 0.14);
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.linearRampToValueAtTime(0.01, t + 0.16);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.16);
        break;
      }
      case "duck": {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(280, t);
        osc.frequency.exponentialRampToValueAtTime(140, t + 0.12);
        gain.gain.setValueAtTime(0.25, t);
        gain.gain.linearRampToValueAtTime(0.01, t + 0.14);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.14);
        break;
      }
      case "land": {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(120, t);
        osc.frequency.exponentialRampToValueAtTime(50, t + 0.1);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.linearRampToValueAtTime(0.01, t + 0.1);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.1);
        break;
      }
      case "stumble": {
        // Dull thud + noise burst
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(110, t);
        osc.frequency.linearRampToValueAtTime(40, t + 0.22);
        gain.gain.setValueAtTime(0.4, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.22);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.22);
        break;
      }
      case "notify": {
        // Gentle double marimba/phone chime
        [523.25, 659.25, 783.99].forEach((freq, i) => {
          if (!this.ctx || !this.sfxGain) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, t + i * 0.08);
          gain.gain.setValueAtTime(0.28, t + i * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.25);
          osc.connect(gain);
          gain.connect(this.sfxGain);
          osc.start(t + i * 0.08);
          osc.stop(t + i * 0.08 + 0.26);
        });
        break;
      }
      case "hold_tick": {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(440 + Math.random() * 20, t);
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.linearRampToValueAtTime(0.001, t + 0.04);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.04);
        break;
      }
      case "hold_complete": {
        // Warm luminous major chord
        [329.63, 392.00, 493.88, 587.33].forEach((freq, idx) => {
          if (!this.ctx || !this.sfxGain) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, t + idx * 0.06);
          gain.gain.setValueAtTime(0.3, t + idx * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.06 + 0.8);
          osc.connect(gain);
          gain.connect(this.sfxGain);
          osc.start(t + idx * 0.06);
          osc.stop(t + idx * 0.06 + 0.82);
        });
        break;
      }
      case "shatter": {
        // High sparkling chord + bursting noise
        [587.33, 739.99, 880.00, 1174.66, 1479.98].forEach((freq) => {
          if (!this.ctx || !this.sfxGain) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.2, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
          osc.connect(gain);
          gain.connect(this.sfxGain);
          osc.start(t);
          osc.stop(t + 0.7);
        });
        break;
      }
      case "click": {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(800, t);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.linearRampToValueAtTime(0.001, t + 0.03);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.03);
        break;
      }
      case "paper": {
        // Low rustle
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(90, t);
        osc.frequency.linearRampToValueAtTime(60, t + 0.15);
        gain.gain.setValueAtTime(0.15, t);
        gain.gain.linearRampToValueAtTime(0.001, t + 0.15);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.15);
        break;
      }
      case "heartbeat": {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(65, t);
        osc.frequency.exponentialRampToValueAtTime(38, t + 0.15);
        gain.gain.setValueAtTime(0.4, t);
        gain.gain.linearRampToValueAtTime(0.01, t + 0.16);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.16);
        break;
      }
    }
  }

  public setPressureTone(pressure: number) {
    // At high pressure (70-100), adjust low-pass filter on music
    if (!this.ctx || !this.musicGain) return;
    const norm = Math.min(100, Math.max(0, pressure)) / 100;
    // Muffle music when pressured
    const targetVol = 0.45 * (1 - norm * 0.4);
    this.musicGain.gain.setValueAtTime(targetVol, this.ctx.currentTime);
  }

  public playTheme(theme: "school" | "college" | "work" | "march" | "none") {
    if (this.currentTheme === theme) return;
    this.currentTheme = theme;
    this.unlock();

    if (this.musicInterval) {
      window.clearInterval(this.musicInterval);
      this.musicInterval = null;
    }

    if (theme === "none" || this.isMuted) return;

    this.musicStep = 0;
    const tempo = theme === "work" ? 220 : theme === "march" ? 240 : theme === "college" ? 320 : 280;

    this.musicInterval = window.setInterval(() => {
      this.tickThemeNote();
    }, tempo);
  }

  private tickThemeNote() {
    if (!this.ctx || !this.musicGain || this.isMuted) return;

    const t = this.ctx.currentTime;
    const step = this.musicStep;
    this.musicStep = (this.musicStep + 1) % 32;

    switch (this.currentTheme) {
      case "school": {
        // Pentatonic bright, playful progression: C, D, E, G, A
        const notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25];
        // Bassline every 4 steps
        if (step % 4 === 0) {
          const bassFreqs = [130.81, 146.83, 164.81, 174.61];
          const bOsc = this.ctx.createOscillator();
          const bGain = this.ctx.createGain();
          bOsc.type = "triangle";
          bOsc.frequency.setValueAtTime(bassFreqs[(step / 4) % bassFreqs.length], t);
          bGain.gain.setValueAtTime(0.18, t);
          bGain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
          bOsc.connect(bGain);
          bGain.connect(this.musicGain);
          bOsc.start(t);
          bOsc.stop(t + 0.36);
        }
        // Melody pattern
        const melodyIdx = [0, 2, 4, 3, 1, 3, 5, 2, 4, 1, 3, 0][step % 12];
        if (step % 2 === 0 && melodyIdx !== undefined) {
          const mOsc = this.ctx.createOscillator();
          const mGain = this.ctx.createGain();
          mOsc.type = "sine";
          mOsc.frequency.setValueAtTime(notes[melodyIdx], t);
          mGain.gain.setValueAtTime(0.12, t);
          mGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
          mOsc.connect(mGain);
          mGain.connect(this.musicGain);
          mOsc.start(t);
          mOsc.stop(t + 0.23);
        }
        break;
      }

      case "college": {
        // Warm, spacious indie acoustic / synth arpeggio (Fmaj7 - C - G - Am)
        const chordRoots = [174.61, 130.81, 196.00, 220.00];
        const chordIdx = Math.floor(step / 8) % 4;
        if (step % 8 === 0) {
          // Warm pad root
          const padOsc = this.ctx.createOscillator();
          const padGain = this.ctx.createGain();
          padOsc.type = "triangle";
          padOsc.frequency.setValueAtTime(chordRoots[chordIdx], t);
          padGain.gain.setValueAtTime(0.16, t);
          padGain.gain.linearRampToValueAtTime(0.001, t + 2.0);
          padOsc.connect(padGain);
          padGain.connect(this.musicGain);
          padOsc.start(t);
          padOsc.stop(t + 2.05);
        }
        // Arpeggios
        const arpPattern = [349.23, 440.00, 523.25, 659.25, 523.25, 440.00, 392.00, 329.63];
        const aOsc = this.ctx.createOscillator();
        const aGain = this.ctx.createGain();
        aOsc.type = "sine";
        aOsc.frequency.setValueAtTime(arpPattern[step % 8], t);
        aGain.gain.setValueAtTime(0.09, t);
        aGain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
        aOsc.connect(aGain);
        aGain.connect(this.musicGain);
        aOsc.start(t);
        aOsc.stop(t + 0.4);
        break;
      }

      case "work": {
        // Compressed, rhythmic, clock-like, mechanical pulse
        // Constant low hum
        if (step % 2 === 0) {
          const tickOsc = this.ctx.createOscillator();
          const tickGain = this.ctx.createGain();
          tickOsc.type = "sawtooth";
          tickOsc.frequency.setValueAtTime(step % 4 === 0 ? 160 : 120, t);
          tickGain.gain.setValueAtTime(0.08, t);
          tickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
          tickOsc.connect(tickGain);
          tickGain.connect(this.musicGain);
          tickOsc.start(t);
          tickOsc.stop(t + 0.09);
        }
        // Dull corporate chord pulse
        if (step % 8 === 0) {
          [220, 261.63, 311.13].forEach((f) => {
            if (!this.ctx || !this.musicGain) return;
            const cOsc = this.ctx.createOscillator();
            const cGain = this.ctx.createGain();
            cOsc.type = "triangle";
            cOsc.frequency.setValueAtTime(f, t);
            cGain.gain.setValueAtTime(0.07, t);
            cGain.gain.linearRampToValueAtTime(0.001, t + 0.8);
            cOsc.connect(cGain);
            cGain.connect(this.musicGain);
            cOsc.start(t);
            cOsc.stop(t + 0.82);
          });
        }
        break;
      }

      case "march": {
        // Expansive, triumphant, radiant brassy synth chords and driving beat
        const marchRoots = [261.63, 329.63, 392.00, 523.25];
        // Kick/drum pulse
        if (step % 2 === 0) {
          const drumOsc = this.ctx.createOscillator();
          const drumGain = this.ctx.createGain();
          drumOsc.type = "sine";
          drumOsc.frequency.setValueAtTime(140, t);
          drumOsc.frequency.exponentialRampToValueAtTime(45, t + 0.12);
          drumGain.gain.setValueAtTime(0.24, t);
          drumGain.gain.linearRampToValueAtTime(0.001, t + 0.14);
          drumOsc.connect(drumGain);
          drumGain.connect(this.musicGain);
          drumOsc.start(t);
          drumOsc.stop(t + 0.14);
        }
        // Uplifting chords
        if (step % 4 === 0) {
          const chord = [
            [261.63, 329.63, 392.00], // C
            [293.66, 369.99, 440.00], // D
            [329.63, 392.00, 493.88], // Em
            [349.23, 440.00, 523.25], // F
          ][(step / 4) % 4];

          chord.forEach((freq) => {
            if (!this.ctx || !this.musicGain) return;
            const sOsc = this.ctx.createOscillator();
            const sGain = this.ctx.createGain();
            sOsc.type = "triangle";
            sOsc.frequency.setValueAtTime(freq, t);
            sGain.gain.setValueAtTime(0.11, t);
            sGain.gain.linearRampToValueAtTime(0.001, t + 0.45);
            sOsc.connect(sGain);
            sGain.connect(this.musicGain);
            sOsc.start(t);
            sOsc.stop(t + 0.46);
          });
        }
        break;
      }
    }
  }

  public stopAll() {
    if (this.musicInterval) {
      window.clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    this.currentTheme = "none";
  }
}

export const AudioManager = new SoundEngine();
