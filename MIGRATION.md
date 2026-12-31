# Migrating from v1 to v2

Version 2 needs ESLint 9 and a flat config file, and is published to GitHub
Packages instead of installed from a Git tag. The rules, severities and options
are the same as in version 1, and so are the rule names, so existing
`eslint-disable` comments keep working. Mostly, only the project's ESLint setup
has to change. Newer plugin versions report a few things differently, which can
mean small edits to some files: see [step 6](#6-compare-the-results).

The Cypress, MDX and Storybook rules are no longer in the main config. A project
that uses one of them adds it back in step 4.

There is no rush. The Git tags stay, so a project on
`github:antero-software/linting-config#v1.0.8` keeps working until it moves.

## 1. Check Node

Use Node `^20.19.0 || ^22.13.0 || >=24.0.0`. With the MDX entry and
`engine-strict`, use `^22.22.2 || ^24.15.0 || >=26.0.0`, which dependencies of
the MDX plugin ask for.

## 2. Set up GitHub Packages

The project's `.npmrc` needs the scope line, and developers and CI need a token
with `read:packages`. The [README](README.md#how-to-use) has both. Do this
before the next step: without the scope line, npm looks for the package on the
public registry, where Antero does not control the name.

## 3. Swap the packages

Uninstall first. If the old packages are still in the lockfile, npm stops with
an `ERESOLVE` peer dependency conflict. Do not get around that with `--force` or
`--legacy-peer-deps`.

```sh
npm uninstall eslint @antero-software/linting-config \
  @eslint-community/eslint-plugin-eslint-comments \
  @typescript-eslint/eslint-plugin @typescript-eslint/parser \
  eslint-config-airbnb eslint-config-prettier \
  eslint-plugin-cypress eslint-plugin-import eslint-plugin-jest \
  eslint-plugin-jsx-a11y eslint-plugin-mdx eslint-plugin-prettier \
  eslint-plugin-react eslint-plugin-react-hooks \
  eslint-plugin-simple-import-sort eslint-plugin-storybook \
  jsonc-eslint-parser

npm install --save-dev eslint@^9.39.5 "@antero-software/linting-config@^2"
```

- Keep `prettier` and `typescript`. They are peer dependencies. Leave Prettier
  at the version in the lockfile until [step 7](#7-update-prettier-separately).
- `eslint-plugin-react-hooks` was a peer dependency of version 1, but none of
  its rules were on. If the project turns them on itself, keep the plugin, in a
  version that supports ESLint 9, and register it in the project's config.
- `npx antero-eslint-install` no longer exists. There is nothing left to
  install.
- Check the project's `overrides` in `package.json`. Entries that only patched
  ESLint 8's dependencies (such as `rimraf` under `flat-cache`) can go. Confirm
  with `npm ls <package>` and `npm audit`.

## 4. Add back Cypress, MDX or Storybook

Skip this when the project uses none of them. Otherwise install the plugin and
spread the entry after `...antero` in the config from the next step:

| Used for                 | Install                          | Entry                                       |
| ------------------------ | -------------------------------- | ------------------------------------------- |
| Cypress specs (`*.cy.*`) | `eslint-plugin-cypress@6.4.4`    | `@antero-software/linting-config/cypress`   |
| `*.mdx`                  | `eslint-plugin-mdx@3.10.3`       | `@antero-software/linting-config/mdx`       |
| Stories (`*.stories.*`)  | `eslint-plugin-storybook@11.1.2` | `@antero-software/linting-config/storybook` |

The Storybook entry also loads with version 10 of the plugin. Version 11 no
longer has the rule `storybook/meta-inline-properties`. It was never on in this
config, but a project that turned it on itself has to remove it from its config,
which does not load otherwise, and delete any disable comment that names it,
which is an error. Its replacement, `storybook/static-csf-properties`, is off
here. Turn it on in the project if you want it.

Without the entry:

- `*.mdx` files are not linted
- `.jsx` stories and Cypress specs are not linted. The other specs and stories
  are, by the general rules.
- a disable comment that names a rule of the missing plugin is an error

## 5. Translate the config

Replace `.eslintrc.*` and `.eslintignore` with an `eslint.config.js`:

```js
const antero = require('@antero-software/linting-config');

module.exports = [
  {
    ignores: [
      // From .eslintignore
      'src/generated/',

      // Version 1 did not lint these, see "Which files are linted"
      '**/.*',
      '**/*.cjs',
      '**/*.mjs',
    ],
  },
  ...antero,
  {
    rules: {
      // The top level `rules` from .eslintrc
    },
  },
  // Each entry of `overrides` from .eslintrc, in the same order
];
```

| `.eslintrc`                                | `eslint.config.js`                                                                                    |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `root: true`                               | Remove it. There is no cascade.                                                                       |
| `extends: [require.resolve('...')]`        | `...antero`                                                                                           |
| top level `rules`, `settings`              | An entry without `files`, after `...antero`                                                           |
| `overrides: [{ files, rules }]`            | One entry each, same order, after the top level rules                                                 |
| `excludedFiles`                            | `ignores`, in the same entry as `files`                                                               |
| `files: ['*.test.ts']` (no slash)          | `files: ['**/*.test.ts']`. Without `**/` it only matches in the project root.                         |
| `files: ['src/**/*.ts']` (with a slash)    | Unchanged                                                                                             |
| `env: { node: true }`                      | `languageOptions: { globals: { ...globals.node } }`, from the `globals` package                       |
| `globals`                                  | `languageOptions.globals`                                                                             |
| `parser: 'name'`                           | `languageOptions: { parser: require('name') }`                                                        |
| `parserOptions`                            | `languageOptions.parserOptions`. `ecmaVersion` and `sourceType` go directly in `languageOptions`.     |
| `plugins: ['name']`                        | Remove it for plugins this package has. Otherwise `plugins: { name: require('eslint-plugin-name') }`. |
| `extends` inside an override               | Spread the plugin's flat config, and add `files` to each entry                                        |
| `reportUnusedDisableDirectives`            | `linterOptions.reportUnusedDisableDirectives`                                                         |
| `.eslintignore`                            | An entry with only `ignores`. A pattern without a slash needs `**/` (`*.json` becomes `**/*.json`).   |
| nested `.eslintrc` files in subdirectories | Entries with `files: ['that/directory/**/*']`                                                         |

On the command line:

- `--ext` is not needed. The `files` patterns decide what is linted in a
  directory.
- `--no-eslintrc` is now `--no-config-lookup`, and `--ignore-path` is gone.
- Look for scripts, editor settings and documentation that mention
  `.eslintrc.js` by name.

## Which files are linted

With a directory as the argument, version 2 lints the files that version 1 did
(`.js`, `.ts`, `.tsx`, `.mts`, `.cts`, `.json` and `.jsx` tests, and with the
opt-in entries `.mdx` files and `.jsx` stories and Cypress specs). ESLint 9 adds
to that by default:

- `.mjs` and `.cjs` files
- files and directories whose name starts with a dot

The example above ignores both, for the same result as before. Remove those
lines when the project is ready to lint them. The ignores also apply to a file
that is named on the command line or open in an editor.

## 6. Compare the results

Run `npx eslint` before and after, and compare. Expect few differences. Fix the
new problems (`npx eslint --fix` does the import order), then commit.

### What you may notice

From newer plugin versions:

- **Import order.** Several imports from the same source are now sorted too:
  namespace, then default, then named. Custom `groups` do not change that.
  `--fix` reorders them.
- **Jest and Vitest tests.** An `expect` outside a test is now also found after
  a `` test.each`...` `` table. There are fewer false alarms about promises that
  are awaited, and about a `length` that is not a number.
- **Browser globals, in JavaScript files.** Newer ones, such as `URLPattern`,
  are no longer undefined. Old ones, such as `applicationCache`, now are. A
  `/* global */` comment for a name that is now known is an error. Delete it. In
  every file, assigning to a newly known global, such as `navigation`, is an
  error.
- **Stories**, with the Storybook entry. `userEvent` imported from
  `storybook/test` must be awaited (`--fix` adds it). A story name that repeats
  the export name is also found in stories that use `satisfies` or `as`. Stories
  written with `preview.meta()` and `meta.story()` are now checked.
- **Cypress waits**, with the Cypress entry. `cy.wait(ms)` is also reported when
  `ms` is a parameter with a number as its default, such as
  `(ms = 500) => cy.wait(ms)`. In TypeScript files linted with type information,
  `cypress/unsafe-to-chain-command` also follows chains that start with a helper
  function.

A disable comment for a problem that is no longer reported becomes an unused
one, which is an error. Delete it.

From ESLint 9 and flat config:

- **Unused disable comments** were errors in version 1, through
  `@eslint-community/eslint-comments/no-unused-disable`. That rule cannot work
  with flat config, so ESLint reports them itself. They are still errors on the
  same line, and `--fix` still removes them, but the message has no rule id. A
  project that had the rule off must set
  `linterOptions: { reportUnusedDisableDirectives: 'off' }` instead.
- **Core rules that now understand TypeScript.** ESLint 9 no longer reports, for
  example, a constructor with only parameter properties
  (`no-useless-constructor`, `no-empty-function`). `default-param-last`,
  `no-loop-func`, `no-restricted-globals`, `no-use-before-define` and `no-var`
  have similar, rarer cases. A disable comment for such a problem becomes an
  unused one, which is an error. Remove the comment, or, to leave the source
  alone, switch the report off for those files:

  ```js
  {
    files: ['src/services/LoggableService.ts'],
    linterOptions: { reportUnusedDisableDirectives: 'off' },
  },
  ```

  In two rare cases ESLint 9 reports more: `default-param-last` for parameter
  properties, and `class-methods-use-this` for `accessor` fields.

- **`/* eslint-env */` comments** have no effect in flat config. ESLint 9 prints
  a warning, and `no-undef` then reports the globals in JavaScript files. Use
  `/* global */` comments, or `languageOptions.globals`.
- **`require-jsdoc` and `valid-jsdoc`** no longer exist. Remove them from the
  project's rules.

## 7. Update Prettier separately

Prettier is the project's own dependency, and this package works with any
version 3. A newer one formats some code differently, and every difference is a
lint error. Version 3.9 for example keeps a union type on one line when it fits.

So finish and merge the steps above first, on the Prettier version in the
lockfile. Then update it in a commit with nothing else in it:

```sh
npm install --save-dev prettier@^3.10.3
npx eslint --fix ./src
```

Use the directories that the project lints. List the commit in
`.git-blame-ignore-revs`, so that `git blame` skips it. (With a squash merge,
that is the hash of the commit on the main branch.)

Look out for a lockfile refresh before then: a range such as `^3.6.2` allows the
newer version.
