declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

const BGM_MELODY = [523.25, 659.25, 783.99, 659.25, 523.25, 392.0, 440.0, 523.25]; // C E G E C G A C
const BGM_STEP_SECONDS = 0.35;

class SoundManager {
  private ctx: AudioContext | null = null;
  private muted = false;
  private bgmTimer: number | null = null;
  private bgmStep = 0;

  private getCtx(): AudioContext | null {
    if (!this.ctx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted() {
    return this.muted;
  }

  // Retro Jump Sound
  playJump() {
    if (this.muted) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  }

  // Heart Collect Coin Sound
  playCoin() {
    if (this.muted) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(987.77, ctx.currentTime); // B5
    osc.frequency.setValueAtTime(1318.51, ctx.currentTime + 0.08); // E6
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  }

  // Victory Sound Jingle
  playWin() {
    if (this.muted) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99]; // C E G C E G
    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.2, ctx.currentTime + index * 0.1);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + index * 0.1 + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + index * 0.1);
      osc.stop(ctx.currentTime + index * 0.1 + 0.2);
    });
  }

  // Gift Unwrap Sparkle Sound
  playSparkle() {
    if (this.muted) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    const freqs = [1046.5, 1318.51, 1568.0, 2093.0]; // C6 E6 G6 C7
    freqs.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + index * 0.06;
      gain.gain.setValueAtTime(0.12, start);
      gain.gain.linearRampToValueAtTime(0.0001, start + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.2);
    });
  }

  // Soft looping 8-bit chiptune, self-scheduling one note at a time
  startBgm() {
    if (this.bgmTimer !== null) return;
    const ctx = this.getCtx();
    if (!ctx) return;

    const scheduleStep = () => {
      if (!this.ctx) return;
      if (!this.muted) {
        const freq = BGM_MELODY[this.bgmStep % BGM_MELODY.length];
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + BGM_STEP_SECONDS * 0.9);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + BGM_STEP_SECONDS);
      }
      this.bgmStep++;
      this.bgmTimer = window.setTimeout(scheduleStep, BGM_STEP_SECONDS * 1000);
    };
    scheduleStep();
  }

  stopBgm() {
    if (this.bgmTimer !== null) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.bgmStep = 0;
  }
}

export const soundFx = new SoundManager();
