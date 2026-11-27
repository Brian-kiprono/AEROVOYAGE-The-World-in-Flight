/**
 * 100% Procedural Web Audio API Aviation Ambience & Chime Synthesizer.
 * Never plays automatically — strictly triggered by explicit user action.
 */
export class FlightAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private turbineOsc: OscillatorNode | null = null;
  private isMuted = true;

  public start(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.setMuted(false);
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    // Generate 3 seconds of warm pink/brown noise for cabin & airflow ambience
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.025 * white) / 1.025;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    this.filterNode = filter;

    const cabinGain = ctx.createGain();
    cabinGain.gain.value = 0.22;

    noise.connect(filter);
    filter.connect(cabinGain);
    cabinGain.connect(masterGain);
    noise.start();
    this.noiseSource = noise;

    // Subtle low-frequency turbofan hum
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 72;

    const engGain = ctx.createGain();
    engGain.gain.value = 0.04;
    this.engineGain = engGain;

    osc.connect(engGain);
    engGain.connect(masterGain);
    osc.start();
    this.turbineOsc = osc;

    this.setMuted(false);
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.45, now, 0.18);
  }

  public setThrottle(throttle: number): void {
    if (!this.ctx || !this.filterNode || !this.turbineOsc || !this.engineGain) return;
    const now = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, throttle));
    this.filterNode.frequency.setTargetAtTime(220 + clamped * 680, now, 0.35);
    this.turbineOsc.frequency.setTargetAtTime(58 + clamped * 64, now, 0.35);
    this.engineGain.gain.setTargetAtTime(0.025 + clamped * 0.06, now, 0.35);
  }

  public playCabinChime(): void {
    if (this.isMuted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const playTone = (freq: number, startOffset: number, duration: number) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.08, now + startOffset + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.05);
    };

    playTone(587.33, 0, 0.45); // D5
    playTone(783.99, 0.18, 0.65); // G5
  }

  public dispose(): void {
    try {
      this.noiseSource?.stop();
      this.turbineOsc?.stop();
      void this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
    this.ctx = null;
    this.masterGain = null;
  }
}
