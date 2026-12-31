const tsPlugin = require('@typescript-eslint/eslint-plugin');
const tsParser = require('@typescript-eslint/parser');

module.exports = [
  // Parser and plugin for every file (JavaScript included), then the rules that
  // TypeScript makes redundant (TypeScript files only), then the recommended set
  ...tsPlugin.configs['flat/recommended'],
  {
    name: 'antero/typescript',
    languageOptions: { parser: tsParser },
    rules: {
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/no-duplicate-enum-values': 'warn',
      '@typescript-eslint/no-shadow': 'error',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],

      'import/no-unresolved': 'off',
      'import/extensions': ['error', { ts: 'never', tsx: 'never' }],

      'no-shadow': 'off',
    },
  },
];
