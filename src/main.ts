import '@fontsource-variable/rubik';
import { mount } from 'svelte';
import './styles/tokens.css';
import './styles/base.css';
import './styles/textures.css';
import './styles/surfaces.css';
import { registerServiceWorker } from './services/pwa';

const target = document.getElementById('app');
if (!target) throw new Error('Elemento #app não encontrado no index.html');

/** Vitrine do kit de UI (/?ui), só em desenvolvimento: fica fora do build de produção. */
const wantsShowcase = import.meta.env.DEV && new URLSearchParams(location.search).has('ui');

const { default: Root } = wantsShowcase
  ? await import('./dev/Showcase.svelte')
  : await import('./app/App.svelte');

mount(Root, { target });
registerServiceWorker();
