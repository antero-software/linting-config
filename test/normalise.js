/**
 * Reduces a resolved ESLint config and lint results to a form that is the same
 * whether they came from ESLint 8 (eslintrc) or ESLint 9 (flat config).
 */
const SEVERITY = { off: 0, warn: 1, error: 2 };

const sortKeys = (object) =>
  Object.fromEntries(
    Object.entries(object).sort(([a], [b]) => (a < b ? -1 : 1)),
  );

/** Active rules only: options on a rule that is off have no effect. */
const normaliseRules = (rules) =>
  sortKeys(
    Object.fromEntries(
      Object.entries(rules)
        .map(([ruleId, entry]) => {
          const [severity, ...options] = [entry].flat(1);
          return [ruleId, [SEVERITY[severity] ?? severity, ...options]];
        })
        .filter(([, [severity]]) => severity !== 0),
    ),
  );

/** `{ name: writable }`, without the globals that are switched off. */
const normaliseGlobals = (globals) =>
  sortKeys(
    Object.fromEntries(
      Object.entries(globals)
        .filter(([, value]) => value !== 'off')
        .map(([name, value]) => [
          name,
          value === true || value === 'writable' || value === 'writeable',
        ]),
    ),
  );

const normaliseMessages = (messages) =>
  messages.map(
    ({ ruleId, severity, line, column, endLine, endColumn, message, fix }) => ({
      ruleId,
      severity,
      line,
      column,
      endLine: endLine ?? null,
      endColumn: endColumn ?? null,
      message,
      fixable: Boolean(fix),
    }),
  );

module.exports = {
  normaliseGlobals,
  normaliseMessages,
  normaliseRules,
  sortKeys,
};
