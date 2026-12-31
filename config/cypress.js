const globals = require('globals');

const requireOptional = require('./requireOptional');

const cypress = requireOptional('eslint-plugin-cypress', 'cypress');

module.exports = [
  {
    name: 'antero/cypress/plugin',
    plugins: { cypress },
  },
  {
    name: 'antero/cypress',
    files: ['**/*.cy.{ts,js,tsx,jsx}'],
    languageOptions: {
      // The same set as the plugin's `configs.globals`, but with the browser
      // globals from this package's own version of `globals`, so that Cypress
      // files and all other files agree on them.
      globals: {
        ...globals.browser,
        ...globals.mocha,
        Cypress: false,
        assert: false,
        chai: false,
        cy: false,
        expect: false,
      },
    },
    rules: cypress.configs.recommended.rules,
  },
];
