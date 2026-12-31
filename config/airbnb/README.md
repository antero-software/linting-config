# Vendored airbnb rules

`rules/` is a local copy of the rule files from:

- [`eslint-config-airbnb-base`](https://www.npmjs.com/package/eslint-config-airbnb-base)
  15.0.0 (`best-practices`, `errors`, `node`, `style`, `variables`, `es6`,
  `imports`, `strict`)
- [`eslint-config-airbnb`](https://www.npmjs.com/package/eslint-config-airbnb)
  19.0.4 (`react`, `react-a11y`)

Both are copyright (c) 2012 Airbnb and MIT licensed. The licence text is in
[`LICENSE.md`](LICENSE.md) and must stay with these files.

They are vendored because neither package supports ESLint 9 or flat config.

## Changes from upstream

- `env`, `parserOptions` and `plugins` are expressed as flat config
  (`languageOptions` and plugin objects). `settings` are untouched.
- `require-jsdoc` and `valid-jsdoc` are gone. ESLint 9 removed both rules, and
  upstream had both set to `off`.
- `no-constant-condition`, `no-inner-declarations`, `no-use-before-define` and
  `no-useless-computed-key` have explicit options, because ESLint 9 changed
  their defaults. The options restore the ESLint 8 behaviour.
- The runtime ESLint version check in `function-paren-newline` is resolved to
  the value it had for every ESLint version since 6.

House rules do not belong here. Put them in the modules in `config/`.
