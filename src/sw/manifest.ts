/** Lista de pré-carregamento que o plugin `precache` injeta no service worker. */
export interface PrecacheManifest {
  /** Muda sempre que algum arquivo muda: vira o nome do cache. */
  version: string;
  /** Caminhos absolutos dos arquivos a baixar na instalação. */
  files: string[];
}

/** Marcador no código do service worker, trocado pelo manifesto no build. */
export const PRECACHE_PLACEHOLDER = '__PRECACHE_MANIFEST__';
