/**
 * Local flat config copy of `eslint-config-airbnb` (see README.md next to this
 * file for provenance). Equivalent to the eslintrc `extends: ['airbnb']`, in
 * the same order.
 */
module.exports = [
  require('./rules/best-practices'),
  require('./rules/errors'),
  require('./rules/node'),
  require('./rules/style'),
  require('./rules/variables'),
  require('./rules/es6'),
  require('./rules/imports'),
  require('./rules/strict'),
  {
    name: 'antero/airbnb/base',
    languageOptions: {
      ecmaVersion: 2018,
      sourceType: 'module',
    },
  },
  require('./rules/react'),
  require('./rules/react-a11y'),
];
