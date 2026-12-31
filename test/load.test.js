const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { it } = require('node:test');

const {
  dependencies,
  devDependencies,
  peerDependencies,
  peerDependenciesMeta,
} = require('../package.json');

const name = '@antero-software/linting-config';
const cwd = path.resolve(__dirname, '..');

// The package imports itself by name, so these go through `exports`
const run = (inputType, code) =>
  execFileSync(
    process.execPath,
    [`--input-type=${inputType}`, '--eval', code],
    { cwd, encoding: 'utf8' },
  );

it('loads from a CommonJS eslint.config.js', () => {
  const output = run(
    'commonjs',
    `const antero = require('${name}');
     module.exports = [...antero, { rules: {} }];
     console.log(module.exports.length);`,
  );
  assert.equal(Number(output), require('..').length + 1);
});

it('loads from an ESM eslint.config.mjs', () => {
  const output = run(
    'module',
    `import antero from '${name}';
     console.log([...antero, { rules: {} }].length);`,
  );
  assert.equal(Number(output), require('..').length + 1);
});

it('does not load the opt-in plugins from the default export', () => {
  const output = run(
    'commonjs',
    `require('${name}');
     console.log(Object.keys(require.cache).filter((file) =>
       /eslint-plugin-(cypress|mdx|storybook)/.test(file)).length);`,
  );
  assert.equal(Number(output), 0);
});

for (const entry of ['cypress', 'mdx', 'storybook']) {
  it(`loads the ${entry} entry from CommonJS and ESM`, () => {
    const { length } = require(`${name}/${entry}`);
    assert.ok(length > 0);
    const commonjs = `console.log([...require('${name}/${entry}')].length)`;
    const esm = `import entry from '${name}/${entry}'; console.log([...entry].length)`;
    assert.equal(Number(run('commonjs', commonjs)), length);
    assert.equal(Number(run('module', esm)), length);
  });

  it(`names the package to install when ${entry}'s plugin is missing`, (t) => {
    // A copy outside this repository, where the plugin cannot be resolved
    const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'linting-config-'));
    t.after(() => fs.rmSync(copy, { recursive: true }));
    for (const file of [
      'package.json',
      'config/requireOptional.js',
      `config/${entry}.js`,
    ]) {
      fs.cpSync(path.join(cwd, file), path.join(copy, file));
    }
    fs.cpSync(
      path.dirname(require.resolve('globals/package.json')),
      path.join(copy, 'node_modules/globals'),
      { recursive: true },
    );
    const { status, stderr } = spawnSync(
      process.execPath,
      [path.join(copy, `config/${entry}.js`)],
      { cwd: copy, encoding: 'utf8' },
    );
    assert.notEqual(status, 0);
    const plugin = `eslint-plugin-${entry}`;
    assert.ok(
      stderr.includes(
        `linting-config/${entry} needs ${plugin}, which is not installed. ` +
          `Run: npm install --save-dev "${plugin}@${devDependencies[plugin]}"`,
      ),
      stderr,
    );
  });
}

it('names every entry, for the ESLint config inspector and error messages', () => {
  const optIn = ['cypress', 'mdx', 'storybook'].flatMap((entry) =>
    require(`${name}/${entry}`),
  );
  for (const entry of [...require('..'), ...optIn]) assert.ok(entry.name);
});

it('has no optional peers, which GitHub Packages would serve as required', () => {
  assert.equal(peerDependenciesMeta, undefined);
  assert.deepEqual(Object.keys(peerDependencies).sort(), [
    'eslint',
    'prettier',
    'typescript',
  ]);
});

it('pins every plugin, so that an update is always a deliberate change', () => {
  const optIn = Object.entries(devDependencies).filter(([plugin]) =>
    plugin.startsWith('eslint-plugin-'),
  );
  for (const [plugin, version] of [...Object.entries(dependencies), ...optIn]) {
    assert.match(version, /^\d+\.\d+\.\d+$/, plugin);
  }
});

it('exports the Prettier config', () => {
  assert.deepEqual(require(`${name}/prettier`), {
    useTabs: false,
    trailingComma: 'all',
    singleQuote: true,
    arrowParens: 'always',
    proseWrap: 'always',
    jsxBracketSameLine: false,
    bracketSpacing: true,
  });
});
