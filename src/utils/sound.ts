import type { AtmosphereMood } from '../components/JungleBackdrop';

class ArcadeSoundEngine {
  private ctx: AudioContext | null = null;
  private masterOut: AudioNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;

  private ensureContext(): { ctx: AudioContext; out: AudioNode } | null {
    if (this.muted || typeof window === 'undefined') {
      return null;
    }

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) {
        return null;
      }

      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Gentle master limiter/compressor prevents clipping when splash, bamboo, and squawk overlap
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-12, ctx.currentTime);
      compressor.knee.setValueAtTime(16, ctx.currentTime);
      compressor.ratio.setValueAtTime(4, ctx.currentTime);
      compressor.attack.setValueAtTime(0.003, ctx.currentTime);
      compressor.release.setValueAtTime(0.14, ctx.currentTime);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.92, ctx.currentTime);

      masterGain.connect(compressor);
      compressor.connect(ctx.destination);
      this.masterOut = masterGain;

      // Pre-generate 1 second reusable white-noise buffer for wing whooshes, splashes, and bamboo cracks
      const bufferSize = ctx.sampleRate;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (!this.masterOut) {
      return null;
    }

    return { ctx: this.ctx, out: this.masterOut };
  }

  private playNoiseBurst(
    ctx: AudioContext,
    out: AudioNode,
    options: {
      startTime: number;
      duration: number;
      filterType: BiquadFilterType;
      freqStart: number;
      freqEnd: number;
      q?: number;
      peakGain: number;
    }
  ) {
    if (!this.noiseBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = options.filterType;
    filter.frequency.setValueAtTime(options.freqStart, options.startTime);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(40, options.freqEnd),
      options.startTime + options.duration
    );
    if (options.q !== undefined) {
      filter.Q.setValueAtTime(options.q, options.startTime);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, options.startTime);
    gain.gain.linearRampToValueAtTime(
      options.peakGain,
      options.startTime + Math.min(0.014, options.duration * 0.25)
    );
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      options.startTime + options.duration
    );

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);

    src.start(options.startTime, Math.random() * 0.4, options.duration + 0.02);
    src.stop(options.startTime + options.duration + 0.02);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  playFlap() {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;

    const now = ctx.currentTime;
    const jitter = 0.96 + Math.random() * 0.08;

    // Soft feathered lift tone
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(235 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(500 * jitter, now + 0.075);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.095);

    // Subtle crisp wing-whoosh air burst
    this.playNoiseBurst(ctx, out, {
      startTime: now,
      duration: 0.07,
      filterType: 'bandpass',
      freqStart: 700,
      freqEnd: 1650,
      q: 1.5,
      peakGain: 0.055,
    });
  }

  playScore() {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.setValueAtTime(988, now + 0.065);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

    osc.connect(gain);
    gain.connect(out);

    osc.start(now);
    osc.stop(now + 0.22);
  }

  playFruit(bonus: number, multiplier = 1) {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;

    const now = ctx.currentTime;
    const pitchBoost = 1 + Math.min(3, Math.max(0, multiplier - 1)) * 0.1;

    // 1. Juicy tropical nectar splash burst
    this.playNoiseBurst(ctx, out, {
      startTime: now,
      duration: 0.11,
      filterType: 'bandpass',
      freqStart: 1200,
      freqEnd: 3800,
      q: 1.8,
      peakGain: 0.095,
    });

    // 2. Splashy liquid droplet pops
    const droplets = bonus >= 3 ? [0, 0.028, 0.058] : [0, 0.032];
    droplets.forEach((offset, idx) => {
      const pop = ctx.createOscillator();
      const popGain = ctx.createGain();
      const start = now + offset;
      const base = (390 + idx * 140) * pitchBoost;

      pop.type = 'sine';
      pop.frequency.setValueAtTime(base, start);
      pop.frequency.exponentialRampToValueAtTime(base * 2.45, start + 0.055);

      popGain.gain.setValueAtTime(0.001, start);
      popGain.gain.linearRampToValueAtTime(0.085, start + 0.008);
      popGain.gain.exponentialRampToValueAtTime(0.001, start + 0.062);

      pop.connect(popGain);
      popGain.connect(out);
      pop.start(start);
      pop.stop(start + 0.068);
    });

    // 3. Bright tropical marimba chime scaled by fruit tier and streak multiplier
    const notes =
      bonus >= 3
        ? [587, 784, 1046, 1318]
        : bonus === 2
        ? [587, 880, 1174]
        : [523, 784];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const overtoneGain = ctx.createGain();
      const start = now + 0.015 + idx * 0.045;
      const noteFreq = freq * pitchBoost;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(noteFreq, start);

      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(noteFreq * 2, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.125, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.19);

      overtoneGain.gain.setValueAtTime(0.001, start);
      overtoneGain.gain.linearRampToValueAtTime(0.04, start + 0.008);
      overtoneGain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      gain.connect(out);
      overtoneGain.connect(out);

      osc.start(start);
      overtone.start(start);
      osc.stop(start + 0.2);
      overtone.stop(start + 0.12);
    });
  }

  playHit() {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;

    const now = ctx.currentTime;

    // 1. Hollow bamboo cylinder primary thud (body resonance)
    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(190, now);
    body.frequency.exponentialRampToValueAtTime(58, now + 0.17);
    bodyGain.gain.setValueAtTime(0.24, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    body.connect(bodyGain);
    bodyGain.connect(out);
    body.start(now);
    body.stop(now + 0.2);

    // 2. Hollow bamboo woody overtone knock (resonating cane wall)
    const knock = ctx.createOscillator();
    const knockGain = ctx.createGain();
    knock.type = 'sine';
    knock.frequency.setValueAtTime(430, now);
    knock.frequency.exponentialRampToValueAtTime(245, now + 0.085);
    knockGain.gain.setValueAtTime(0.14, now);
    knockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    knock.connect(knockGain);
    knockGain.connect(out);
    knock.start(now);
    knock.stop(now + 0.1);

    // 3. Sharp bamboo slap / crack transient
    this.playNoiseBurst(ctx, out, {
      startTime: now,
      duration: 0.045,
      filterType: 'bandpass',
      freqStart: 1600,
      freqEnd: 780,
      q: 3.0,
      peakGain: 0.18,
    });

    // 4. Quick feather tumble sweep
    const sweep = ctx.createOscillator();
    const sweepGain = ctx.createGain();
    sweep.type = 'sawtooth';
    sweep.frequency.setValueAtTime(230, now + 0.02);
    sweep.frequency.exponentialRampToValueAtTime(65, now + 0.24);
    sweepGain.gain.setValueAtTime(0.08, now + 0.02);
    sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    sweep.connect(sweepGain);
    sweepGain.connect(out);
    sweep.start(now + 0.02);
    sweep.stop(now + 0.27);

    // 5. Procedural startled macaw squawk
    this.playParrotSquawk(0.038);
  }

  playGroundThud() {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;

    const now = ctx.currentTime;

    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(118, now);
    thud.frequency.exponentialRampToValueAtTime(42, now + 0.11);
    thudGain.gain.setValueAtTime(0.14, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    thud.connect(thudGain);
    thudGain.connect(out);
    thud.start(now);
    thud.stop(now + 0.13);

    this.playNoiseBurst(ctx, out, {
      startTime: now,
      duration: 0.06,
      filterType: 'lowpass',
      freqStart: 620,
      freqEnd: 210,
      peakGain: 0.08,
    });
  }

  playParrotSquawk(delayOffset = 0) {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;

    const now = ctx.currentTime + delayOffset;
    const pitchScale = 0.93 + Math.random() * 0.15;

    // Dual-formant vocal tract filters give a natural brassy macaw squawk
    const formantLow = ctx.createBiquadFilter();
    formantLow.type = 'bandpass';
    formantLow.frequency.setValueAtTime(980 * pitchScale, now);
    formantLow.frequency.exponentialRampToValueAtTime(450 * pitchScale, now + 0.25);
    formantLow.Q.setValueAtTime(3.6, now);

    const formantHigh = ctx.createBiquadFilter();
    formantHigh.type = 'bandpass';
    formantHigh.frequency.setValueAtTime(1920 * pitchScale, now);
    formantHigh.frequency.exponentialRampToValueAtTime(960 * pitchScale, now + 0.22);
    formantHigh.Q.setValueAtTime(4.2, now);

    const carrier = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const throatLfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const lowGain = ctx.createGain();
    const highGain = ctx.createGain();

    carrier.type = 'sawtooth';
    carrier.frequency.setValueAtTime(760 * pitchScale, now);
    carrier.frequency.exponentialRampToValueAtTime(390 * pitchScale, now + 0.25);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(1140 * pitchScale, now);
    harmonic.frequency.exponentialRampToValueAtTime(590 * pitchScale, now + 0.25);

    // Rapid syrinx rasp modulation
    throatLfo.type = 'sine';
    throatLfo.frequency.setValueAtTime(38, now);
    lfoGain.gain.setValueAtTime(46, now);

    lowGain.gain.setValueAtTime(0.001, now);
    lowGain.gain.linearRampToValueAtTime(0.14, now + 0.018);
    lowGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    highGain.gain.setValueAtTime(0.001, now);
    highGain.gain.linearRampToValueAtTime(0.085, now + 0.016);
    highGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    throatLfo.connect(lfoGain);
    lfoGain.connect(carrier.frequency);
    lfoGain.connect(harmonic.frequency);

    carrier.connect(formantLow);
    harmonic.connect(formantHigh);
    formantLow.connect(lowGain);
    formantHigh.connect(highGain);
    lowGain.connect(out);
    highGain.connect(out);

    throatLfo.start(now);
    carrier.start(now);
    harmonic.start(now);
    throatLfo.stop(now + 0.27);
    carrier.stop(now + 0.27);
    harmonic.stop(now + 0.27);

    // Breathy parrot squawk attack puff
    this.playNoiseBurst(ctx, out, {
      startTime: now,
      duration: 0.08,
      filterType: 'bandpass',
      freqStart: 1500 * pitchScale,
      freqEnd: 900 * pitchScale,
      q: 2.5,
      peakGain: 0.06,
    });
  }

  playTropicalBirdCall(mood: AtmosphereMood = 'morning') {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;

    const now = ctx.currentTime;
    const jitter = 0.96 + Math.random() * 0.08;

    if (mood === 'morning') {
      // Bright rainforest macaw/oriole trill
      const notes = [
        { freq: 920, endFreq: 1240, offset: 0, dur: 0.09 },
        { freq: 1180, endFreq: 1520, offset: 0.1, dur: 0.09 },
        { freq: 1380, endFreq: 1020, offset: 0.21, dur: 0.14 },
      ];
      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + n.offset;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.freq * jitter, start);
        osc.frequency.exponentialRampToValueAtTime(
          n.endFreq * jitter,
          start + n.dur
        );
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.075, start + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, start + n.dur);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + n.dur + 0.01);
      });
    } else if (mood === 'sunset') {
      // Warm dusk toucan/dove two-note call
      const notes = [
        { freq: 640, endFreq: 540, offset: 0, dur: 0.16 },
        { freq: 520, endFreq: 590, offset: 0.19, dur: 0.22 },
      ];
      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + n.offset;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.freq * jitter, start);
        osc.frequency.exponentialRampToValueAtTime(
          n.endFreq * jitter,
          start + n.dur
        );
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.08, start + 0.028);
        gain.gain.exponentialRampToValueAtTime(0.001, start + n.dur);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + n.dur + 0.01);
      });
    } else {
      // Soft moonlit nocturnal canopy trill
      const notes = [1046, 1318, 1568];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.085;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * jitter, start);
        osc.frequency.exponentialRampToValueAtTime(
          freq * 1.04 * jitter,
          start + 0.11
        );
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.06, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + 0.19);
      });
    }
  }

  playMarimbaLoop() {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;

    const now = ctx.currentTime;
    const arpeggio = [523, 659, 784, 1046, 784, 659, 587, 659];
    arpeggio.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.18;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.045, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);

      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.17);
    });
  }

  playJunglePercussion() {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;

    const now = ctx.currentTime;
    // Bongo & Conga tribal cadence: Low - High - Slap - Low
    const hits = [
      { pitch: 135, endPitch: 75, offset: 0, gain: 0.14, isSlap: false },
      { pitch: 260, endPitch: 160, offset: 0.18, gain: 0.11, isSlap: false },
      { pitch: 340, endPitch: 220, offset: 0.36, gain: 0.15, isSlap: true },
      { pitch: 140, endPitch: 70, offset: 0.54, gain: 0.13, isSlap: false },
    ];

    hits.forEach((hit) => {
      const t = now + hit.offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hit.pitch, t);
      osc.frequency.exponentialRampToValueAtTime(hit.endPitch, t + 0.09);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(hit.gain, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.13);

      if (hit.isSlap) {
        this.playNoiseBurst(ctx, out, {
          startTime: t,
          duration: 0.04,
          filterType: 'bandpass',
          freqStart: 1800,
          freqEnd: 800,
          peakGain: 0.08,
        });
      }
    });
  }

  playInteractiveMarimbaNote(streak: number) {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;

    const scale = [523, 587, 659, 784, 880, 1046, 1174, 1318];
    const noteFreq = scale[Math.min(scale.length - 1, Math.max(0, streak))];
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(noteFreq, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(noteFreq * 2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    overtone.connect(gain);
    gain.connect(out);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 0.24);
    overtone.stop(now + 0.24);
  }

  playUnlock() {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;

    const now = ctx.currentTime;
    const chord = [523, 659, 784, 1046];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.06;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.115, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }
}

export const soundEngine = new ArcadeSoundEngine();
