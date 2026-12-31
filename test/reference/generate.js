/**
 * Writes v1.json: what v1 of this package resolves to, and reports, for every
 * fixture. See README.md in this directory.
 *
 * Usage: node test/reference/generate.js <directory of an installed v1>
 */
const fs = require('node:fs');
const { createRequire } = require('node:module');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');

const {
  normaliseGlobals,
  normaliseMessages,
  normaliseRules,
  sortKeys,
} = require('../normalise');

const v1Dir = path.resolve(process.argv[2]);
const v1Require = createRequire(path.join(v1Dir, 'index.js'));
const { ESLint } = v1Require('eslint');
const eslintRequire = createRequire(v1Require.resolve('eslint'));
const {
  Legacy: { environments },
} = eslintRequire('@eslint/eslintrc');

const root = path.resolve(__dirname, '../..');
const fixtures = path.join(root, 'test/fixtures');

const versionOf = (name) => {
  const file = path.join(v1Dir, 'node_modules', name, 'package.json');
  return JSON.parse(fs.readFileSync(file, 'utf8')).version;
};

const getEnvironment = (name) => {
  if (environments.has(name)) return environments.get(name);
  const [plugin, environment] = name.split('/');
  return v1Require(`eslint-plugin-${plugin}`).environments[environment];
};

/** Same steps as ESLint 8's Linter: enabled envs in order, then globals. */
const resolveLanguage = ({ env, globals, parserOptions }) => {
  const enabled = Object.entries({ builtin: true, ...env })
    .filter(([, on]) => on)
    .map(([name]) => getEnvironment(name));
  return {
    globals: normaliseGlobals(
      Object.assign({}, ...enabled.map((e) => e.globals), globals),
    ),
    parserOptions: sortKeys(parserOptions),
  };
};

/**
 * Moves the entries that are the same for every fixture out of `files`, to keep
 * the reference small enough to review.
 */
const takeCommon = (files, key) => {
  const all = Object.values(files).map((file) => file[key]);
  const same = Object.entries(all[0]).filter(([name, value]) =>
    all.every((entries) => isDeepStrictEqual(entries[name], value)),
  );
  for (const [name] of same) for (const entries of all) delete entries[name];
  return Object.fromEntries(same);
};

const main = async () => {
  const eslint = new ESLint({
    cwd: root,
    ignore: false,
    overrideConfigFile: path.join(v1Dir, 'index.js'),
    resolvePluginsRelativeTo: v1Dir,
    useEslintrc: false,
  });

  const files = {};
  const names = fs.readdirSync(fixtures).filter((n) => n !== 'README.md');
  for (const name of names.sort()) {
    const file = path.join(fixtures, name);
    const config = await eslint.calculateConfigForFile(file);
    const [result] = await eslint.lintFiles([file]);
    files[name] = {
      parser: path
        .relative(path.join(v1Dir, 'node_modules'), config.parser)
        .match(/^(@[^/]+\/)?[^/]+/)[0],
      ...resolveLanguage(config),
      settings: config.settings,
      rules: normaliseRules(config.rules),
      messages: normaliseMessages(result.messages),
      suppressed: normaliseMessages(result.suppressedMessages),
    };
  }

  const common = {
    globals: takeCommon(files, 'globals'),
    rules: takeCommon(files, 'rules'),
  };

  // The files v1 picks up when it is given a directory
  const linted = (await eslint.lintFiles([fixtures])).map(({ filePath }) =>
    path.basename(filePath),
  );

  const {
    dependencies = {},
    peerDependencies,
    version,
  } = v1Require('./package.json');
  const packages = Object.keys({ ...dependencies, ...peerDependencies });
  const reference = {
    version,
    packages: Object.fromEntries(packages.map((p) => [p, versionOf(p)])),
    linted: linted.sort(),
    common,
    files,
  };
  fs.writeFileSync(
    path.join(__dirname, 'v1.json'),
    `${JSON.stringify(reference, null, 2)}\n`,
  );
};

main();
