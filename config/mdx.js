const requireOptional = require('./requireOptional');

const mdx = requireOptional('eslint-plugin-mdx', 'mdx');

module.exports = [
  {
    name: 'antero/mdx/plugin',
    plugins: { mdx },
  },
  {
    // Flat equivalent of the plugin's eslintrc `recommended` config. Its
    // `configs.flat` differs: it also covers `*.md` and leaves out
    // `react/jsx-no-undef`.
    name: 'antero/mdx',
    files: ['**/*.mdx'],
    languageOptions: {
      parser: mdx.configs.flat.languageOptions.parser,
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        React: false,
      },
    },
    processor: 'mdx/remark',
    settings: {
      'mdx/code-blocks': true,
    },
    rules: {
      'react/jsx-no-undef': ['error', { allowGlobals: true }],
      'react/react-in-jsx-scope': 'off',
      'mdx/remark': 'warn',
      'no-unused-expressions': 'error',
    },
  },
  {
    // The document itself, and the code blocks extracted from it
    name: 'antero/mdx/code-blocks',
    files: ['**/*.mdx', '**/*.mdx/**'],
    rules: {
      'react/jsx-filename-extension': 'off',
    },
  },
];
