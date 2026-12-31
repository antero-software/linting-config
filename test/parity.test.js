/**
 * v2 (ESLint 9, flat config) must resolve to the same configuration, and report
 * the same problems, as v1 (ESLint 8, eslintrc). `reference/v1.json` holds what
 * v1 does with every fixture.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { before, describe, it } = require('node:test');

const { ESLint } = require('eslint');
const { builtinRules } = require('eslint/use-at-your-own-risk');

const defaultExport = require('..');
const differences = require('./differences');
const {
  normaliseGlobals,
  normaliseMessages,
  normaliseRules,
  sortKeys,
} = require('./normalise');
const reference = require('./reference/v1.json');

// v1 included the opt-in entries, so parity is for all of them together
const antero = [
  ...defaultExport,
  ...differences.optIn.flatMap((entry) => require(`../config/${entry}`)),
];

const root = path.resolve(__dirname, '..');
const fixtures = path.join(__dirname, 'fixtures');

const ecmaGlobals = require(
  path.join(
    path.dirname(require.resolve('eslint/package.json')),
    'conf/globals',
  ),
);

const plugins = Object.assign({}, ...antero.map((entry) => entry.plugins));

const getRule = (ruleId) => {
  if (builtinRules.has(ruleId)) return builtinRules.get(ruleId);
  const slash = ruleId.lastIndexOf('/');
  return plugins[ruleId.slice(0, slash)]?.rules[ruleId.slice(slash + 1)];
};

const isObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const mergeDefault = (base, value) => {
  if (value === undefined) return base;
  if (!isObject(base) || !isObject(value)) return value;
  return Object.fromEntries(
    Object.keys({ ...base, ...value }).map((key) => [
      key,
      mergeDefault(base[key], value[key]),
    ]),
  );
};

/** ESLint 9 resolves a rule's options with its `defaultOptions` filled in. */
const withDefaults = (ruleId, [severity, ...options]) => {
  const defaults = getRule(ruleId)?.meta?.defaultOptions ?? [];
  const length = Math.max(defaults.length, options.length);
  return [
    severity,
    ...Array.from({ length }, (_, i) => mergeDefault(defaults[i], options[i])),
  ];
};

const allDefaults = (rules) =>
  Object.fromEntries(
    Object.entries(rules).map(([id, entry]) => [id, withDefaults(id, entry)]),
  );

/** The globals of v1 with the intentional differences applied. */
const applyGlobals = (globals) => {
  const { added, changed, removed } = differences.globals;
  for (const key of Object.keys(added)) assert.ok(!(key in globals), key);
  for (const key of removed) assert.ok(key in globals, key);
  const kept = Object.entries(globals).filter(
    ([key]) => !removed.includes(key),
  );
  return sortKeys({ ...Object.fromEntries(kept), ...changed, ...added });
};

/**
 * Takes one message out for each entry, and fails if there is none, so that the
 * list of differences cannot go stale.
 */
const without = (messages, entries = []) => {
  const rest = [...messages];
  for (const { ruleId, line } of entries) {
    const index = rest.findIndex(
      (message) => message.ruleId === ruleId && message.line === line,
    );
    assert.notEqual(index, -1, `${ruleId} is not reported on line ${line}`);
    rest.splice(index, 1);
  }
  return rest;
};

const createESLint = (overrideConfig) =>
  new ESLint({
    cwd: root,
    ignore: false,
    overrideConfigFile: true,
    overrideConfig,
  });

describe('parity with v1', () => {
  const eslint = createESLint(antero);

  it('was generated from the installed plugin versions', (t) => {
    // Not a failure, but a difference below may then come from the plugin
    // instead of from this package
    for (const [name, version] of Object.entries(reference.packages)) {
      if (name !== 'eslint' && !differences.removedPackages.includes(name)) {
        const { version: installed } = JSON.parse(
          fs.readFileSync(
            path.join(root, 'node_modules', name, 'package.json'),
          ),
        );
        if (installed !== version) {
          t.diagnostic(`${name}: reference ${version}, installed ${installed}`);
        }
      }
    }
  });

  it('lints the same files by default', async () => {
    const results = await eslint.lintFiles([fixtures]);
    assert.deepEqual(
      results.map(({ filePath }) => path.basename(filePath)).sort(),
      reference.linted,
    );
  });

  for (const [name, expected] of Object.entries(reference.files)) {
    describe(name, () => {
      const file = path.join(fixtures, name);
      let config;

      before(async () => {
        config = await eslint.calculateConfigForFile(file);
      });

      it('has the same rules, severities and options', () => {
        assert.deepEqual(
          sortKeys(allDefaults(normaliseRules(config.rules))),
          sortKeys({
            ...allDefaults(reference.common.rules),
            ...allDefaults(expected.rules),
            ...differences.rules,
          }),
        );
      });

      it('has the same settings', () => {
        assert.deepEqual(config.settings, expected.settings);
      });

      it('has the same language options', () => {
        const { languageOptions } = config;
        const { ecmaFeatures } = languageOptions.parserOptions;
        const { ecmaVersion, sourceType, ...parserOptions } =
          expected.parserOptions;

        assert.deepEqual({ ecmaFeatures }, parserOptions);
        assert.equal(languageOptions.sourceType, sourceType);
        assert.equal(ecmaVersion, 'latest');
        assert.equal(
          languageOptions.ecmaVersion,
          Math.max(
            ...Object.keys(ecmaGlobals)
              .filter((key) => /^es\d{4}$/.test(key))
              .map((key) => Number(key.slice(2))),
          ),
        );
      });

      it('has the same parser', () => {
        const parser = require(
          expected.parser === 'eslint-mdx'
            ? require.resolve('eslint-mdx')
            : expected.parser,
        );
        assert.equal(
          config.languageOptions.parser.parseForESLint,
          parser.parseForESLint,
        );
      });

      it('has the same globals', () => {
        const { ecmaVersion, globals } = config.languageOptions;
        assert.deepEqual(
          normaliseGlobals({ ...ecmaGlobals[`es${ecmaVersion}`], ...globals }),
          applyGlobals({ ...reference.common.globals, ...expected.globals }),
        );
      });

      it('reports the same problems', async () => {
        const [result] = await eslint.lintFiles([file]);
        assert.deepEqual(
          without(
            normaliseMessages(result.messages),
            differences.newlyReported[name],
          ).map(differences.mapMessage),
          without(expected.messages, differences.noLongerReported[name]).map(
            differences.mapMessage,
          ),
        );
        assert.deepEqual(
          normaliseMessages(result.suppressedMessages),
          expected.suppressed,
        );
      });
    });
  }
});

describe('the default export without the opt-in entries', () => {
  const eslint = createESLint(defaultExport);
  const optInFiles = Object.values(differences.optInFiles).flat();

  it('has none of their plugins', () => {
    const registered = defaultExport.flatMap((entry) =>
      Object.keys(entry.plugins ?? {}),
    );
    for (const entry of differences.optIn) {
      assert.ok(!registered.includes(entry), entry);
    }
  });

  it('lints the same files, except those only an entry adds', async () => {
    const results = await eslint.lintFiles([fixtures]);
    assert.deepEqual(
      results.map(({ filePath }) => path.basename(filePath)).sort(),
      reference.linted.filter((name) => !differences.optInOnly.includes(name)),
    );
  });

  for (const name of Object.keys(reference.files)) {
    if (!optInFiles.includes(name)) {
      it(`resolves ${name} to the same config with and without them`, async () => {
        const file = path.join(fixtures, name);
        const [without, withAll] = await Promise.all(
          [eslint, createESLint(antero)].map((instance) =>
            instance.calculateConfigForFile(file),
          ),
        );
        for (const key of ['rules', 'settings', 'linterOptions']) {
          assert.deepEqual(without[key], withAll[key]);
        }
        assert.deepEqual(
          without.languageOptions.globals,
          withAll.languageOptions.globals,
        );
        assert.equal(
          without.languageOptions.parser,
          withAll.languageOptions.parser,
        );
      });
    }
  }
});
