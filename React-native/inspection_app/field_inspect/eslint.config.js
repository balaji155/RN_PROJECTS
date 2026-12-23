const reactNativeConfig = require('@react-native/eslint-config/flat');
const prettierConfig = require('eslint-config-prettier/flat');
const importPlugin = require('eslint-plugin-import');
const unusedImports = require('eslint-plugin-unused-imports');

const architecture = require('./eslint/architecture');

module.exports = [
  // ─── Global ignores ──────────────────────────────────
  {
    name: 'field-inspect/ignores',
    ignores: [
      '**/node_modules/**',
      'vendor/**',
      '.bundle/**',
      'android/**',
      'ios/**',
      'coverage/**',
      'build/**',
      'dist/**',
    ],
  },

  // ─── React Native recommended rules ──────────────────
  ...reactNativeConfig,
  //architecture
  ...architecture,
  // ─── General application rules ───────────────────────
  {
    name: 'field-inspect/general',

    files: ['**/*.{js,jsx,ts,tsx}'],

    plugins: {
      import: importPlugin,
      'unused-imports': unusedImports,
    },

    settings: {
      'import/extensions': ['.js', '.jsx', '.ts', '.tsx'],

      'import/parsers': {
        '@typescript-eslint/parser': ['.ts', '.tsx'],
      },

      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },

        node: {
          extensions: ['.js', '.jsx', '.ts', '.tsx'],
        },
      },
    },

    rules: {
      // JavaScript
      'no-console': 'error',
      'no-debugger': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: ['error', 'always'],
      curly: ['error', 'all'],
      'no-eval': 'error',
      'no-alert': 'warn',

      // Unused variables and imports
      'no-unused-vars': 'off',
      'unused-imports/no-unused-imports': 'error',

      'unused-imports/no-unused-vars': [
        'error',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'all',
          argsIgnorePattern: '^_',
        },
      ],

      // Import quality
      'import/no-duplicates': 'error',
      'import/no-self-import': 'error',
      'import/first': 'error',
      'import/newline-after-import': 'error',
      'import/no-cycle': 'error',

      // Import ordering
      'import/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index'], 'type'],
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
        },
      ],
    },
  },

  // ─── TypeScript ──────────────────────────────────────
  {
    name: 'field-inspect/typescript',

    files: ['**/*.{ts,tsx}'],

    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'warn',

      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'separate-type-imports',
        },
      ],

      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-expect-error': 'allow-with-description',
          'ts-ignore': true,
          'ts-nocheck': true,
        },
      ],
    },
  },

  // ─── React Hooks ─────────────────────────────────────
  {
    name: 'field-inspect/hooks',

    files: ['**/*.{js,jsx,ts,tsx}'],

    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },

  // ─── React and React Native ──────────────────────────
  {
    name: 'field-inspect/react',

    files: ['**/*.{jsx,tsx}'],

    rules: {
      'react/react-in-jsx-scope': 'off',
      'react/jsx-key': 'error',
      'react/no-array-index-key': 'warn',
      'react/no-unstable-nested-components': 'error',
      'react-native/no-unused-styles': 'error',
    },
  },

  // ─── Centralized logger ──────────────────────────────
  {
    name: 'field-inspect/logger',

    files: ['src/core/logger/logger.ts'],

    rules: {
      'no-console': 'off',
    },
  },

  // ─── Unit and integration tests ──────────────────────
  {
    name: 'field-inspect/tests',

    files: ['**/__tests__/**/*.{ts,tsx}', '**/*.{test,spec}.{ts,tsx}'],

    rules: {
      'no-console': 'off',
      '@typescript-eslint/consistent-type-imports': 'off',
    },
  },

  // ─── Prettier compatibility (always last) ─────────────
  prettierConfig,
];
