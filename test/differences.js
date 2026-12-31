/**
 * Every intentional difference between v1 and v2. Anything else that differs
 * fails the parity test.
 *
 * `require-jsdoc` and `valid-jsdoc` do not exist in ESLint 9. They are not
 * listed because v1 had both off, and the comparison covers active rules only.
 */
module.exports = {
  // Vendored (airbnb), or installed by v1 without being used (react-hooks)
  removedPackages: ['eslint-config-airbnb', 'eslint-plugin-react-hooks'],

  // Part of v1, but separate entries in v2 that a project adds when it uses the
  // tool. The parity test adds all three to the default export.
  optIn: ['cypress', 'mdx', 'storybook'],

  // The fixtures each entry applies to
  optInFiles: {
    cypress: ['flow.cy.js', 'flow.cy.ts', 'waiting.cy.js'],
    mdx: ['document.mdx'],
    storybook: [
      'component.stories.tsx',
      'factory.stories.tsx',
      'interactions.stories.tsx',
      'typed.stories.tsx',
    ],
  },

  // Not linted at all without the entry. (Stories and Cypress specs are, by the
  // general rules, except when they are `.jsx`.)
  optInOnly: ['document.mdx'],

  // Same behaviour as v1, spelt out, because ESLint 9 changed the defaults
  rules: {
    // Default is now `allExceptWhileTrue`. ESLint 8 checked every loop.
    'no-constant-condition': [1, { checkLoops: 'all' }],
    // `blockScopedFunctions` is new and defaults to `allow`. ESLint 8 behaved
    // like `disallow`.
    'no-inner-declarations': [
      2,
      'functions',
      { blockScopedFunctions: 'disallow' },
    ],
    // `ignoreTypeReferences` is new and defaults to `true`. ESLint 8 reported
    // type references.
    'no-use-before-define': [
      2,
      {
        functions: true,
        classes: true,
        variables: true,
        allowNamedExports: false,
        enums: true,
        typedefs: true,
        ignoreTypeReferences: false,
      },
    ],
    // Default is now `true`
    'no-useless-computed-key': [2, { enforceForClassMembers: false }],
  },

  /**
   * globals 15.0.0 to 17.15.1 (v1 had 13.24.0): the browser and Node globals
   * that were added, removed, or are now read-only. `true` is writable. The
   * same in every file.
   */
  globals: require('./globals.json'),

  /**
   * Problems that v1 reported and v2 does not, one entry for each.
   *
   * ESLint 9 made some core rules TypeScript aware, so they no longer report
   * code that is only a problem in plain JavaScript. There is no option for the
   * old behaviour. `default-param-last`, `no-loop-func`, `no-restricted-globals`
   * and `no-var` have rarer cases of the same kind.
   */
  noLongerReported: {
    'browser.js': [
      // globals 15.0.0 and later know these
      { ruleId: 'no-undef', line: 3 },
      { ruleId: 'no-undef', line: 8 },
    ],
    'calls.test.ts': [
      // eslint-plugin-jest 29.18.7: more ways of awaiting a promise
      { ruleId: 'jest/valid-expect-in-promise', line: 9 },
      { ruleId: 'jest/valid-expect-in-promise', line: 12 },
      // eslint-plugin-jest 29.18.13: a call chained after a matcher was
      // reported twice. It still is reported once.
      { ruleId: 'jest/prefer-to-be', line: 23 },
      { ruleId: 'jest/valid-expect', line: 24 },
      // eslint-plugin-jest 29.18.12: a length that is not a number
      { ruleId: 'jest/prefer-to-have-length', line: 29 },
    ],
    'factory.stories.tsx': [
      // eslint-plugin-storybook 11.0.0: not a story, in a file that uses
      // `meta.story()`
      { ruleId: 'storybook/prefer-pascal-case', line: 9 },
    ],
    'sameSource.ts': [
      // eslint-plugin-simple-import-sort 14.0.0: sorts quoted names correctly
      { ruleId: 'simple-import-sort/exports', line: 7 },
    ],
    'typescriptAware.ts': [
      // ESLint 9: a constructor that only declares parameter properties
      { ruleId: 'no-useless-constructor', line: 3 },
      { ruleId: 'no-empty-function', line: 3 },
    ],
  },

  /** Problems that v2 reports and v1 did not, one entry for each. */
  newlyReported: {
    'browser.js': [
      // globals 15.0.0 and later: declared again in a `global` comment, removed
      // from the list, and read-only
      { ruleId: 'no-redeclare', line: 1 },
      { ruleId: 'no-undef', line: 4 },
      { ruleId: 'no-global-assign', line: 8 },
      { ruleId: 'no-global-assign', line: 9 },
    ],
    'calls.test.ts': [
      // eslint-plugin-jest 29.17.2: outside a test, after a `test.each` table
      { ruleId: 'jest/no-standalone-expect', line: 40 },
      { ruleId: 'jest/no-standalone-expect', line: 43 },
    ],
    'component.tsx': [
      // eslint-plugin-simple-import-sort 13.0.0: imports from the same source
      // are sorted, default before named
      { ruleId: 'simple-import-sort/imports', line: 1 },
    ],
    'factory.stories.tsx': [
      // eslint-plugin-storybook 11.0.0: `preview.meta()` and `meta.story()`
      { ruleId: 'storybook/hierarchy-separator', line: 5 },
      { ruleId: 'storybook/no-redundant-story-name', line: 7 },
    ],
    'interactions.stories.tsx': [
      // eslint-plugin-storybook 11.0.0: imported from `storybook/test`
      { ruleId: 'storybook/await-interactions', line: 11 },
    ],
    'sameSource.ts': [
      // eslint-plugin-simple-import-sort 13.0.0: namespace before named
      { ruleId: 'simple-import-sort/imports', line: 1 },
    ],
    'typed.stories.tsx': [
      // eslint-plugin-storybook 11.0.0: a story with `satisfies`
      { ruleId: 'storybook/no-redundant-story-name', line: 11 },
    ],
    'waiting.cy.js': [
      // eslint-plugin-cypress 6.2.3: a wait whose time is a parameter with a
      // number as its default, destructured or not
      { ruleId: 'cypress/no-unnecessary-waiting', line: 1 },
      { ruleId: 'cypress/no-unnecessary-waiting', line: 3 },
    ],
  },

  /**
   * An unused disable directive is still an error on the same line, but ESLint
   * itself reports it now instead of
   * `@eslint-community/eslint-comments/no-unused-disable`, which cannot work
   * under flat config (see config/base.js). The rule id, the wording and the
   * column differ, so only what must stay the same is compared.
   */
  mapMessage: (message) => {
    const isUnusedDirective =
      message.ruleId ===
        '@eslint-community/eslint-comments/no-unused-disable' ||
      (message.ruleId === null &&
        /^Unused eslint-(disable|enable) directive/.test(message.message));
    if (!isUnusedDirective) return message;
    const { fixable, line, severity } = message;
    return { unusedDirective: true, fixable, line, severity };
  },
};
