const eslintComments = require('@eslint-community/eslint-plugin-eslint-comments');
const prettierConfig = require('eslint-config-prettier');
const prettierPlugin = require('eslint-plugin-prettier');
const globals = require('globals');

const airbnb = require('./airbnb');

module.exports = [
  ...airbnb,
  {
    name: 'antero/prettier-compat',
    rules: prettierConfig.rules,
  },
  {
    name: 'antero/base',
    plugins: {
      prettier: prettierPlugin,
      '@eslint-community/eslint-comments': eslintComments,
    },
    linterOptions: {
      // `@eslint-community/eslint-comments/no-unused-disable` (see
      // overrides.js) works by patching ESLint's eslintrc code path, so it
      // never reports under flat config. This is the built in equivalent. It
      // reports the same directives, but without a rule id.
      reportUnusedDisableDirectives: 'error',
    },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,

        // `ecmaVersion: 'latest'` also defines the globals added after ES2021.
        // The config has always been `env: { es2021: true }`, so keep
        // `no-undef` reporting them until we opt in.
        AsyncDisposableStack: 'off',
        DisposableStack: 'off',
        Float16Array: 'off',
        Iterator: 'off',
        SuppressedError: 'off',
      },
    },
    rules: {
      // Cross Platform Dev
      'linebreak-style': 'off',

      indent: 'off',

      // On in the airbnb rules, and switched off by eslint-config-prettier from
      // 10.3.0. Keep it on whichever version is installed.
      'import/newline-after-import': 'error',

      'prettier/prettier': [
        'error',
        {
          endOfLine: 'auto',
        },
      ],
    },
  },
];
