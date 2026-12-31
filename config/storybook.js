const requireOptional = require('./requireOptional');

// ESM only package, so this needs a Node version with `require(esm)`:
// ^20.19.0 || >=22.12.0
const { default: storybook } = requireOptional(
  'eslint-plugin-storybook',
  'storybook',
);

const storyRules = storybook.configs['flat/recommended'].find(({ files }) =>
  files?.some((pattern) => pattern.includes('.stories.')),
).rules;

module.exports = [
  {
    name: 'antero/storybook/plugin',
    plugins: { storybook },
  },
  {
    // Only the plugin's story rules. Its `.storybook/main` and `*.story.*`
    // entries have never applied through this config, because the eslintrc
    // version was scoped to `*.stories.*`.
    name: 'antero/storybook',
    files: ['**/*.stories.@(js|jsx|ts|tsx)'],
    rules: {
      ...storyRules,

      // Added to the recommended rules in version 11 of the plugin. ESLint
      // ignores the line with version 10, which does not have the rule.
      'storybook/static-csf-properties': 'off',
    },
  },
];
