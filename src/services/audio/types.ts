/** Uma nota sintetizada. Tempos em segundos, relativos ao início do som. */
export interface Tone {
  readonly wave: OscillatorType;
  readonly freq: number;
  /** Frequência final (desliza até ela ao longo da nota). */
  readonly to?: number;
  readonly start?: number;
  readonly duration: number;
  /** Volume de pico, 0–1. Ondas quadradas e dente-de-serra pedem valores baixos. */
  readonly gain: number;
  readonly vibrato?: { readonly rate: number; readonly depth: number };
}

export interface SfxPreset {
  readonly tones: readonly Tone[];
  /** Intervalo mínimo entre dois disparos do mesmo som (chutes muito rápidos). */
  readonly throttleMs?: number;
}
