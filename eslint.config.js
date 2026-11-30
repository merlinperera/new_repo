import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/', 'cypress/videos/', 'cypress/screenshots/'] },
  js.configs.recommended,
  {
    files: ['src/**/*.js', 'scripts/**/*.mjs', 'test/**/*.js', '*.config.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['public/**/*.js'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['cypress/**/*.js', 'solutions/**/*.js'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.mocha, cy: 'readonly', Cypress: 'readonly', expect: 'readonly', assert: 'readonly' },
    },
  },
];
