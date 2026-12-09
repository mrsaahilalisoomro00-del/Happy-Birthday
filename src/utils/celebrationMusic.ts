/**
 * Traditional "Happy Birthday to You" melody engine using Web Audio API
 * with real-time AnalyserNode data for the animated music visualizer,
 * plus support for custom uploaded audio tracks and mute/unmute controls.
 */

interface NoteStep {
  freq: number;
  beats: number;
  harmony?: number;
}

const MELODY_NOTES: NoteStep[] = [
  // Happy birthday to you
  { freq: 261.63, beats: 0.75, harmony: 174.61 },
  { freq: 261.63, beats: 0.25 },
  { freq: 293.66, beats: 1.0, harmony: 174.61 },
  { freq: 261.63, beats: 1.0, harmony: 220.0 },
  { freq: 349.23, beats: 1.0, harmony: 261.63 },
  { freq: 329.63, beats: 2.0, harmony: 196.0 },

  // Happy birthday to you
  { freq: 261.63, beats: 0.75, harmony: 196.0 },
  { freq: 261.63, beats: 0.25 },
  { freq: 293.66, beats: 1.0, harmony: 196.0 },
  { freq: 261.63, beats: 1.0, harmony: 233.08 },
  { freq: 392.0, beats: 1.0, harmony: 261.63 },
  { freq: 349.23, beats: 2.0, harmony: 220.0 },

  // Happy birthday dear [Name]
  { freq: 261.63, beats: 0.75, harmony: 174.61 },
  { freq: 261.63, beats: 0.25 },
  { freq: 523.25, beats: 1.0, harmony: 261.63 },
  { freq: 440.0, beats: 1.0, harmony: 349.23 },
  { freq: 349.23, beats: 1.0, harmony: 233.08 },
  { freq: 329.63, beats: 1.0, harmony: 196.0 },
  { freq: 293.66, beats: 1.75, harmony: 233.08 },

  // Happy birthday to you
  { freq: 466.16, beats: 0.75, harmony: 233.08 },
  { freq: 466.16, beats: 0.25 },
  { freq: 440.0, beats: 1.0, harmony: 261.63 },
  { freq: 349.23, beats: 1.0, harmony: 220.0 },
  { freq: 392.0, beats: 1.0, harmony: 261.63 },
  { freq: 349.23, beats: 2.5, harmony: 174.61 },
];

export class BirthdayMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqBins: Uint8Array<ArrayBuffer> | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private customUrl: string | null = null;
  private isPlayingState = false;
  private mutedState = false;
  private schedulerTimer: number | null = null;
  private stepIndex = 0;
  private nextNoteTime = 0;
  private volume = 0.45;
  private lastNotePulse = 0;

  private ensureAudioContext(): void {
    if (this.ctx) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.analyser.smoothingTimeConstant = 0.78;
    this.freqBins = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

    this.masterGain.gain.value = this.mutedState ? 0 : this.volume;
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  public setMuted(muted: boolean): void {
    this.mutedState = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
    if (this.audioEl) {
      this.audioEl.muted = muted;
    }
  }

  public isMuted(): boolean {
    return this.mutedState;
  }

  public setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    if (!this.mutedState && this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
    if (this.audioEl) {
      this.audioEl.volume = this.volume;
    }
  }

  public setCustomTrack(url: string | null): void {
    const wasPlaying = this.isPlayingState;
    this.pause();

    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }

    this.customUrl = url;
    if (url) {
      const audio = new Audio(url);
      audio.loop = true;
      audio.volume = this.volume;
      audio.muted = this.mutedState;
      this.audioEl = audio;
    }

    if (wasPlaying) {
      void this.play();
    }
  }

  public async play(): Promise<void> {
    if (this.isPlayingState) return;

    if (this.customUrl && this.audioEl) {
      try {
        this.audioEl.volume = this.volume;
        this.audioEl.muted = this.mutedState;
        await this.audioEl.play();
        this.isPlayingState = true;
      } catch {
        this.isPlayingState = false;
      }
      return;
    }

    this.ensureAudioContext();
    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.isPlayingState = true;
    this.nextNoteTime = this.ctx.currentTime + 0.06;
    this.scheduleLoop();
  }

  public pause(): void {
    this.isPlayingState = false;
    if (this.schedulerTimer !== null) {
      window.clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  public getVisualizerBands(count = 16): number[] {
    if (!this.isPlayingState || this.mutedState) {
      return new Array<number>(count).fill(0.14);
    }

    // Use real FFT analyser data for synthesized Web Audio melody
    if (!this.customUrl && this.analyser && this.freqBins) {
      this.analyser.getByteFrequencyData(this.freqBins);
      const bands: number[] = [];
      const maxBin = Math.min(this.freqBins.length, count);
      for (let i = 0; i < count; i++) {
        const val = this.freqBins[i % maxBin] / 255;
        const decay = Math.max(0.16, this.lastNotePulse * 0.55);
        bands.push(Math.min(1, Math.max(0.16, val * 1.45, decay * (0.65 + (i % 3) * 0.15))));
      }
      this.lastNotePulse *= 0.94;
      return bands;
    }

    // Smooth organic rhythm bars for custom <audio> playback
    const t = performance.now() / 180;
    const bands: number[] = [];
    for (let i = 0; i < count; i++) {
      const wave =
        0.48 +
        0.28 * Math.sin(t + i * 0.65) +
        0.18 * Math.cos(t * 1.4 - i * 0.45);
      bands.push(Math.max(0.18, Math.min(1, wave)));
    }
    return bands;
  }

  public destroy(): void {
    this.pause();
    if (this.audioEl) {
      this.audioEl.src = '';
      this.audioEl = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.analyser = null;
      this.freqBins = null;
    }
  }

  private scheduleLoop(): void {
    if (!this.isPlayingState || !this.ctx || !this.masterGain) return;

    const beatDuration = 0.54;
    while (this.nextNoteTime < this.ctx.currentTime + 0.35) {
      const step = MELODY_NOTES[this.stepIndex];
      this.triggerChime(step.freq, this.nextNoteTime, step.beats * beatDuration, 0.24);
      if (step.harmony) {
        this.triggerChime(
          step.harmony,
          this.nextNoteTime,
          step.beats * beatDuration * 1.15,
          0.11
        );
      }
      this.lastNotePulse = 1;
      this.nextNoteTime += step.beats * beatDuration;
      this.stepIndex = (this.stepIndex + 1) % MELODY_NOTES.length;
    }

    this.schedulerTimer = window.setTimeout(() => this.scheduleLoop(), 110);
  }

  private triggerChime(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);
    overtoneGain.gain.setValueAtTime(0.08, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      startTime + Math.max(0.25, duration * 1.1)
    );

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.3);
    overtone.stop(startTime + duration + 0.3);
  }
}
