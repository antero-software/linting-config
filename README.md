# linting-config

The shared [ESLint](https://eslint.org) and [Prettier](https://prettier.io)
configuration for Antero's JavaScript and TypeScript projects.

It enforces some sensible code styling guidelines and encourages consistency
across our projects.

Version 2 is a
[flat config](https://eslint.org/docs/latest/use/configure/configuration-files)
for ESLint 9. Moving a project from version 1? See
[`MIGRATION.md`](MIGRATION.md).

## Requirements

- ESLint 9 (`^9.39.5`)
- Prettier 3
- TypeScript (`>=4.8.4 <6.1.0`), also in projects without TypeScript files,
  because its parser handles every file
- Node `^20.19.0 || ^22.13.0 || >=24.0.0`

The other plugins and parsers are dependencies of this package, each at one
exact version. Do not install them in the project as well. The
[opt-in entries](#opt-in-entries) are the exception.

ESLint 9.39.5 is the target on purpose, although ESLint marks version 9 as no
longer supported: that is an accepted risk, decided on 2026-12-31. ESLint 10 has
to wait for releases of `eslint-plugin-react`, `eslint-plugin-jsx-a11y` and
`eslint-plugin-import` that allow it.

## How to use

1. Point the `@antero-software` scope at GitHub Packages, in the project's
   `.npmrc`:

   ```ini
   @antero-software:registry=https://npm.pkg.github.com
   //npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
   ```

   **Never install the package by name without the scope line.** npm would look
   for it on the public registry, where Antero does not control the
   `@antero-software` scope, so whoever does could publish something under this
   name.

2. Set `GITHUB_PACKAGES_TOKEN`. GitHub Packages needs a token to install,
   whatever the visibility of the package.
   - Developers: a classic personal access token with only the `read:packages`
     scope, set in the shell profile. Authorise it for the organisation if SSO
     asks. Never commit it.
   - GitHub Actions: no new token. Give the project's repository **Read** under
     **Manage Actions access** in this package's settings, then:

     ```yaml
     permissions:
       contents: read
       packages: read

     # and in the job's steps
     - run: npm ci
       env:
         GITHUB_PACKAGES_TOKEN: ${{ secrets.GITHUB_TOKEN }}
     ```

   - Other CI: a `read:packages` token, stored as a secret.

3. Install the config, with its peer dependencies:

   ```sh
   npm install --save-dev eslint@^9.39.5 prettier typescript@^5 "@antero-software/linting-config@^2"
   ```

4. Create `eslint.config.js`:

   ```js
   const antero = require('@antero-software/linting-config');

   module.exports = [...antero];
   ```

   In a project with `"type": "module"`, or in an `eslint.config.mjs`:

   ```js
   import antero from '@antero-software/linting-config';

   export default [...antero];
   ```

5. Lint the project:

   ```sh
   npx eslint ./src
   ```

### Opt-in entries

Cypress, MDX and Storybook rules are separate. A project that uses one of these
tools installs the plugin and adds the entry after the main config:

```js
const antero = require('@antero-software/linting-config');
const storybook = require('@antero-software/linting-config/storybook');

module.exports = [...antero, ...storybook];
```

| Entry                                       | Files                                | Install                          | Node                                     |
| ------------------------------------------- | ------------------------------------ | -------------------------------- | ---------------------------------------- |
| `@antero-software/linting-config/cypress`   | `*.cy.*`                             | `eslint-plugin-cypress@6.4.4`    | As above                                 |
| `@antero-software/linting-config/mdx`       | `*.mdx`, and the code blocks in them | `eslint-plugin-mdx@3.10.3`       | `^22.22.2`, `^24.15.0` or `>=26.0.0` (1) |
| `@antero-software/linting-config/storybook` | `*.stories.*`                        | `eslint-plugin-storybook@11.1.2` | As above (2)                             |

1. Asked for by the plugin's own dependencies. Below that, npm prints
   `EBADENGINE` warnings, and stops if `engine-strict` is set.
2. The plugin is an ES module, which needs a Node version that can `require()`
   one. Every version this package supports can.

These are the versions this package is tested with. Install them exactly: other
ones can report different problems, and version 7 of the Cypress plugin needs
ESLint 10. The Storybook entry also loads with version 10 of its plugin, for a
project that is not ready for 11.

npm does not check these plugins, because they are not declared as peer
dependencies: GitHub Packages does not pass on that a peer is optional, so every
project would get all three. When one is missing, ESLint fails to load the
config, and the message has the install command.

### Local rules

The config is an array, and later entries win. Add project rules after it:

```js
const antero = require('@antero-software/linting-config');

module.exports = [
  // An entry with only `ignores` applies to the whole project
  { ignores: ['dist/', 'src/generated/'] },

  ...antero,

  {
    rules: {
      'react/jsx-props-no-spreading': 'off',
    },
  },
  {
    files: ['src/core/**/*'],
    ignores: ['src/core/**/api/**'],
    rules: {
      'no-restricted-imports': ['error', { paths: ['axios'] }],
    },
  },
];
```

The plugins are already registered under their usual names (`import`, `react`,
`jsx-a11y`, `@typescript-eslint`, `jest`, `prettier`, `simple-import-sort`,
`@eslint-community/eslint-comments`), so a project can configure any of their
rules without a `plugins` key. Registering a second copy of one of them fails
with `Cannot redefine plugin`.

### What it covers

| Files                  | Module in `config/`                                                                             |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| Every linted file      | `airbnb/`, `base.js`, `imports.js`, `typescript.js`, `view.js`, `overrides.js`, `generators.js` |
| `*.json`               | `json.js` (parser only)                                                                         |
| `*.test.*`, `*.spec.*` | `testing.js`                                                                                    |

`config/airbnb` is a local copy of the airbnb rules, which have no ESLint 9
release. See [its README](config/airbnb/README.md) for the source, licence and
changes.

## Prettier

To share the Prettier configuration, replace any existing `.prettierrc` with
`.prettierrc.js` containing:

```js
module.exports = require('@antero-software/linting-config/prettier');
```

You can extend or override rules by exporting an object that merges in this base
config.

## Working on this package

```sh
npm install
npm test
```

The tests lint the files in `test/fixtures` and compare the resolved rules and
the reported problems with a snapshot of version 1. A deliberate change to a
rule goes in `test/differences.js`. See
[`test/reference/README.md`](test/reference/README.md).

To update a plugin, see
[Updating dependencies](RELEASING_VERSIONS.md#updating-dependencies).

## Releasing

See [`RELEASING_VERSIONS.md`](RELEASING_VERSIONS.md) for the full release
checklist using GitHub Actions.
