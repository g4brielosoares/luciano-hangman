import type { SfxPreset } from './types';

const ATTACK_S = 0.008;
const SILENCE = 0.0001;
const DETUNE_RANGE = 0.02; // ±2%: evita que sons repetidos cansem.

/**
 * Motor de som: um AudioContext, criado no primeiro gesto do usuário (política de
 * autoplay dos navegadores). Cadeia: notas → volume geral → compressor → saída.
 */
class AudioEngine {
  #context: AudioContext | null = null;
  #master: GainNode | null = null;
  #volume = 0.7;
  #muted = false;
  readonly #lastPlayed = new Map<SfxPreset, number>();

  /** Chame num gesto do usuário (toque, clique, tecla). Seguro chamar várias vezes. */
  unlock(): void {
    if (typeof AudioContext === 'undefined') return;
    if (!this.#context) {
      const context = new AudioContext({ latencyHint: 'interactive' });
      const master = context.createGain();
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.ratio.value = 6;
      master.connect(compressor).connect(context.destination);
      this.#context = context;
      this.#master = master;
      this.#applyVolume();
    }
    if (this.#context.state === 'suspended') void this.#context.resume();
  }

  setVolume(volume: number): void {
    this.#volume = Math.min(Math.max(volume, 0), 1);
    this.#applyVolume();
  }

  setMuted(muted: boolean): void {
    this.#muted = muted;
    this.#applyVolume();
  }

  /** Toca um preset. `pitch` multiplica todas as frequências (1 = original). */
  play(preset: SfxPreset, pitch = 1): void {
    const context = this.#context;
    const master = this.#master;
    if (!context || !master || this.#muted || this.#volume === 0 || context.state !== 'running') {
      return;
    }

    const now = performance.now();
    const last = this.#lastPlayed.get(preset) ?? -Infinity;
    if (preset.throttleMs && now - last < preset.throttleMs) return;
    this.#lastPlayed.set(preset, now);

    const t0 = context.currentTime + 0.005;
    const detune = pitch * (1 + (Math.random() * 2 - 1) * DETUNE_RANGE);

    for (const tone of preset.tones) {
      const start = t0 + (tone.start ?? 0);
      const end = start + tone.duration;

      const oscillator = context.createOscillator();
      oscillator.type = tone.wave;
      oscillator.frequency.setValueAtTime(tone.freq * detune, start);
      if (tone.to) oscillator.frequency.exponentialRampToValueAtTime(tone.to * detune, end);

      if (tone.vibrato) {
        const lfo = context.createOscillator();
        const depth = context.createGain();
        lfo.frequency.value = tone.vibrato.rate;
        depth.gain.value = tone.vibrato.depth;
        lfo.connect(depth).connect(oscillator.frequency);
        lfo.start(start);
        lfo.stop(end);
      }

      const envelope = context.createGain();
      envelope.gain.setValueAtTime(SILENCE, start);
      envelope.gain.linearRampToValueAtTime(tone.gain, start + ATTACK_S);
      envelope.gain.exponentialRampToValueAtTime(SILENCE, end);

      oscillator.connect(envelope).connect(master);
      oscillator.start(start);
      oscillator.stop(end + 0.02);
    }
  }

  #applyVolume(): void {
    if (!this.#master || !this.#context) return;
    // Curva quadrática: o controle soa linear ao ouvido.
    const level = this.#muted ? 0 : this.#volume ** 2;
    this.#master.gain.setTargetAtTime(level, this.#context.currentTime, 0.02);
  }
}

export const audio = new AudioEngine();
