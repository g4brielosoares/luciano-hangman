/** Tipos públicos dos componentes do kit de UI. */

export type KeyState = 'idle' | 'correct' | 'wrong';

export type TileState = 'hidden' | 'revealed' | 'hinted' | 'missed' | 'symbol';

export interface Option<V extends string> {
  value: V;
  title: string;
  detail?: string | undefined;
}
