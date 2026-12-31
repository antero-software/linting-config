const jsoncParser = require('jsonc-eslint-parser');

module.exports = [
  {
    name: 'antero/json',
    files: ['**/*.json'],
    languageOptions: { parser: jsoncParser },
  },
];
