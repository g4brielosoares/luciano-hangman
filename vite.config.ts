import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';
import { precache } from './build/precache.ts';

export default defineConfig({
  plugins: [svelte(), precache()],
  test: {
    include: ['src/**/*.test.ts'],
    passWithNoTests: true,
  },
});
