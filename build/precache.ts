/**
 * Plugin do Vite que monta o service worker: gera `sw.js` na raiz do build e injeta nele a
 * lista de arquivos a pré-carregar, com uma versão que muda quando qualquer arquivo muda.
 */
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';
import { PRECACHE_PLACEHOLDER, type PrecacheManifest } from '../src/sw/manifest.ts';

const ENTRY = 'src/sw/service-worker.ts';
const OUTPUT = 'sw.js';

/** Arquivos que não vão para o cache: config do servidor, robots e mapas de código. */
const SKIP = [/^_headers$/, /^robots\.txt$/, /\.map$/];

/**
 * Fontes de outros alfabetos só baixam se a página usar esses caracteres: ficam de fora
 * da instalação e entram no cache no primeiro uso.
 */
const LAZY = /rubik-(?!latin)[\w-]+\.woff2$/;

export function precache(): Plugin {
  let config: ResolvedConfig;

  return {
    name: 'precache',
    apply: 'build',

    config: () => ({
      build: {
        rollupOptions: {
          input: { main: 'index.html', sw: ENTRY },
          output: {
            entryFileNames: (chunk) => (chunk.name === 'sw' ? OUTPUT : 'assets/[name]-[hash].js'),
          },
        },
      },
    }),

    configResolved(resolved) {
      config = resolved;
    },

    // Depois dos outros plugins: o index.html só entra no bundle no fim.
    generateBundle: {
      order: 'post',
      async handler(_options, bundle) {
        const sw = bundle[OUTPUT];
        if (sw?.type !== 'chunk') this.error(`${OUTPUT} não foi gerado`);

        const hash = createHash('sha256');
        const files: string[] = [];
        const add = (path: string, content: string | Uint8Array) => {
          if (SKIP.some((re) => re.test(path)) || LAZY.test(path)) return;
          // O index.html fica guardado como "/": a Cloudflare redireciona /index.html para /, e
          // uma resposta redirecionada não pode abrir a página.
          files.push(path === 'index.html' ? '/' : `/${path}`);
          hash.update(path).update(content);
        };

        for (const [path, item] of Object.entries(bundle)) {
          if (path === OUTPUT) continue;
          add(path, item.type === 'chunk' ? item.code : item.source);
        }
        for (const path of await listFiles(config.publicDir)) {
          add(path, await readFile(join(config.publicDir, path)));
        }

        files.sort();
        const manifest: PrecacheManifest = { version: hash.digest('hex').slice(0, 12), files };
        const placeholder = new RegExp(`(['"\`])${PRECACHE_PLACEHOLDER}\\1`);
        if (!placeholder.test(sw.code))
          this.error(`marcador ${PRECACHE_PLACEHOLDER} não encontrado`);
        sw.code = sw.code.replace(placeholder, JSON.stringify(manifest));
      },
    },
  };
}

/** Caminhos (com /) de todos os arquivos de uma pasta, recursivamente. */
async function listFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)).split(sep).join('/'));
}
