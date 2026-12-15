/// <reference lib="webworker" />
/**
 * Service worker: guarda o app no aparelho para jogar offline depois da primeira visita.
 *
 * - Instalação: baixa todos os arquivos do build (lista injetada pelo plugin `precache`).
 * - Navegação: rede primeiro (pega a versão nova logo), com o index.html guardado se offline.
 * - Demais arquivos: cache primeiro. Os do build têm hash no nome, então nunca ficam velhos;
 *   os que não foram pré-carregados (ex.: fontes de outros alfabetos) entram no primeiro uso.
 */
import type { PrecacheManifest } from './manifest';

declare const self: ServiceWorkerGlobalScope;

/** Trocado pelo plugin `precache` no build; nunca chega assim ao navegador. */
const manifest = '__PRECACHE_MANIFEST__' as unknown as PrecacheManifest;

const PREFIX = 'hangman-';
const CACHE = `${PREFIX}${manifest.version}`;
/** A página do app, guardada pelo endereço da raiz. */
const SHELL = '/';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(manifest.files))
      .then(() => self.skipWaiting()),
  );
});

// Apaga as versões antigas e assume as abas abertas.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(PREFIX) && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(request.mode === 'navigate' ? fromNetwork(request) : fromCache(request));
});

async function fromNetwork(request: Request): Promise<Response> {
  try {
    return await fetch(request);
  } catch {
    const shell = await caches.match(SHELL);
    if (shell) return shell;
    throw new Error('Offline e sem o app guardado');
  }
}

async function fromCache(request: Request): Promise<Response> {
  // Sem Vary: scripts de módulo pedem com o cabeçalho Origin, a pré-carga não; o arquivo é o mesmo.
  const cached = await caches.match(request, { ignoreVary: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}
