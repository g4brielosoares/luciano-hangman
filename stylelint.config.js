/**
 * Garante a uniformidade visual: cores, espaçamentos, raios, sombras, fontes e
 * durações só podem vir de design tokens (custom properties de src/styles/tokens.css).
 */
const TOKEN_ONLY_PROPERTIES = [
  '/color$/',
  'fill',
  'stroke',
  '/^(margin|padding)/',
  '/gap$/',
  '/radius$/',
  'box-shadow',
  'text-shadow',
  'font-family',
  'font-size',
  'font-weight',
  'z-index',
  'transition-duration',
  'transition-timing-function',
  'animation-duration',
  'animation-timing-function',
];

/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard', 'stylelint-config-html/svelte'],
  plugins: ['stylelint-declaration-strict-value'],
  rules: {
    'scale-unlimited/declaration-strict-value': [
      TOKEN_ONLY_PROPERTIES,
      {
        expandShorthand: true,
        ignoreFunctions: false,
        ignoreValues: [
          '0',
          'auto',
          'none',
          'inherit',
          'initial',
          'unset',
          'transparent',
          'currentcolor',
        ],
        disableFix: true,
        message: 'Use um design token (var(--…)) em "${property}" em vez de "${value}".',
      },
    ],
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global'] }],
    // Linhas em branco separam os grupos de tokens (cores, espaços…).
    'custom-property-empty-line-before': null,
  },
  overrides: [
    {
      // Único lugar onde valores literais são permitidos: é onde os tokens nascem.
      files: ['src/styles/tokens.css'],
      rules: { 'scale-unlimited/declaration-strict-value': null },
    },
  ],
};
