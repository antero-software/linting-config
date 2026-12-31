/**
 * Flat config array for ESLint 9. Order matters: a later entry wins over an
 * earlier one for the files it matches.
 *
 * Cypress, MDX and Storybook are separate, opt-in entries. See README.md.
 */
module.exports = [
  ...require('./config/base'),
  ...require('./config/imports'),
  ...require('./config/typescript'),
  ...require('./config/json'),
  ...require('./config/view'),
  ...require('./config/testing'),
  ...require('./config/overrides'),
  ...require('./config/generators'),
];
