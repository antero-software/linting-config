const jest = require('eslint-plugin-jest');

const recommended = jest.configs['flat/recommended'];
const style = jest.configs['flat/style'];

module.exports = [
  {
    name: 'antero/jest/plugin',
    plugins: { jest },
  },
  {
    name: 'antero/jest',
    files: ['**/*.test.{ts,js,jsx,tsx}', '**/*.spec.{ts,js,jsx,tsx}'],
    languageOptions: { globals: recommended.languageOptions.globals },
    settings: {
      // vitest projects don't have jest installed, so give
      // eslint-plugin-jest an explicit version to work against instead of
      // letting it fail while trying to detect one
      jest: {
        version: 29,
      },
    },
    rules: {
      ...recommended.rules,
      ...style.rules,

      'import/no-extraneous-dependencies': [
        'error',
        {
          devDependencies: [
            '**/*.test.+(js|jsx|ts|tsx)',
            '**/*.spec.+(js|jsx|ts|tsx)',
          ],
        },
      ],
    },
  },
];
