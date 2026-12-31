# v1 reference

`v1.json` records what v1.0.8 of this package (ESLint 8, eslintrc) resolves to
and reports for each file in `test/fixtures`. `test/parity.test.js` checks that
the current config does the same, apart from the differences listed in
`test/differences.js`.

Regenerate it after changing a fixture. Use the plugin versions that these
commands install, not the ones this package has now: a difference between them
is what the test has to find. (The generator records the versions, and the test
prints any that differ.)

```sh
mkdir -p /tmp/linting-config-v1
git archive v1.0.8 | tar -x -C /tmp/linting-config-v1
(cd /tmp/linting-config-v1 && npm ci && npm install --no-save eslint-plugin-mdx@3.10.3 typescript@5.9.3)
node test/reference/generate.js /tmp/linting-config-v1
```

When a rule is changed on purpose, do not edit `v1.json`. Add the rule to
`test/differences.js` with the reason.
