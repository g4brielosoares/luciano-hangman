import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig } from 'eslint/config';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';
import svelteConfig from './svelte.config.js';

export default defineConfig(
  { ignores: ['dist', '.wrangler', 'playwright-report', 'test-results'] },

  js.configs.recommended,
  ts.configs.strict,
  svelte.configs.recommended,
  prettier,
  svelte.configs.prettier,

  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
    languageOptions: {
      parserOptions: { parser: ts.parser, extraFileExtensions: ['.svelte'], svelteConfig },
    },
  },

  // O domínio é TS puro: sem Svelte, sem DOM e sem as camadas de cima.
  {
    files: ['src/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'svelte',
                'svelte/*',
                '*.svelte',
                '**/services/**',
                '**/stores/**',
                '**/ui/**',
                '**/features/**',
                '**/app/**',
                '**/i18n/**',
              ],
              message: 'domain/ é lógica pura: não pode depender de UI, serviços ou do navegador.',
            },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        ...[
          'window',
          'document',
          'navigator',
          'localStorage',
          'sessionStorage',
          'AudioContext',
        ].map((name) => ({ name, message: 'domain/ não acessa APIs do navegador.' })),
      ],
    },
  },
);
