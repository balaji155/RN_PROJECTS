const fs = require('node:fs');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '..');

const featuresDir = path.join(rootDir, 'src/features');

const features = fs
  .readdirSync(featuresDir, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name);

const featureIsolationZones = features.flatMap(sourceBranch =>
  features
    .filter(targetBranch => targetBranch !== sourceBranch)
    .map(targetFeature => ({
      target: `./src/features/${sourceBranch}`,
      from: `./src/features/${targetFeature}`,
      except: ['./index.ts', './domain.ts', './ui.ts'],
      message: `Access ${targetFeature} through its public API instead of importing its internal files.`,
    })),
);

const selfImportZones = features.flatMap(feature =>
  ['domain', 'ui', 'data'].map(layer => ({
    target: `./src/features/${feature}/${layer}`,

    from: [
      `./src/features/${feature}/index.ts`,
      `./src/features/${feature}/domain.ts`,
      `./src/features/${feature}/ui.ts`,
    ],

    message:
      'Do not import your own feature public APIs. ' + 'Use direct internal imports instead.',
  })),
);

const publicApiZones = [
  {
    target: ['./src/features/*/domain/**', './src/features/*/data/**'],

    from: ['./src/features/*/index.ts', './src/features/*/ui.ts'],

    message: 'Domain and Data must use domain-safe public APIs.',
  },
];

const publicApiIntegrityZones = [
  {
    target: './src/features/*/domain.ts',

    from: [
      './src/features/*/ui/**',
      './src/features/*/data/**',
      './src/features/*/ui.ts',
      './src/features/*/index.ts',
      './src/app/**',
      './src/shared/ui/**',
      './src/shared/hooks/**',
    ],

    message: 'Domain public APIs must expose domain-safe dependencies only.',
  },
  {
    target: './src/features/*/ui.ts',

    from: ['./src/features/*/data/**', './src/features/*/index.ts', './src/app/**'],

    message: 'UI public APIs must not expose infrastructure implementations.',
  },
  {
    target: './src/features/*/index.ts',

    from: ['./src/features/*/data/**'],

    message: 'General public APIs must not expose Data implementations.',
  },
];

const architecture = {
  files: ['src/**/*.{js,jsx,ts,tsx}'],

  rules: {
    'import/no-restricted-paths': [
      'error',
      {
        basePath: rootDir,

        zones: [
          // Domain boundaries
          {
            target: './src/features/*/domain/**',
            from: [
              './src/features/*/data/**',
              './src/features/*/ui/**',
              './src/app/**',
              './src/shared/ui/**',
              './src/shared/hooks/**',
            ],
            message: 'Domain must remain independent of UI and infrastructure.',
          },

          // UI boundaries
          {
            target: './src/features/*/ui/**',
            from: ['./src/features/*/data/**', './src/app/**'],
            message: 'UI must depend on Domain, not Data or App.',
          },

          // Data boundaries
          {
            target: './src/features/*/data/**',
            from: [
              './src/features/*/ui/**',
              './src/app/**',
              './src/shared/ui/**',
              './src/shared/hooks/**',
            ],
            message: 'Data must remain independent of presentation.',
          },

          // Core boundaries
          {
            target: './src/core/**',
            from: ['./src/features/**', './src/shared/**', './src/app/**'],
            message: 'Core must remain independent of higher-level modules.',
          },

          // Shared boundaries
          {
            target: './src/shared/**',
            from: ['./src/features/**', './src/app/**'],
            message: 'Shared modules must remain feature-independent.',
          },

          //New feature isolation rules
          ...featureIsolationZones,

          //prevent self-barrel imports,
          ...selfImportZones,

          ...publicApiZones,

          ...publicApiIntegrityZones,
        ],
      },
    ],
  },
};

const domainExternalRestrictions = {
  files: ['src/features/*/domain/**/*.{ts,tsx,js,jsx}', 'src/features/*/domain.ts'],

  rules: {
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: 'react',
            message: 'Domain must not depend on React.',
          },
          {
            name: 'react-native',
            message: 'Domain must not depend on React Native.',
          },
          {
            name: 'axios',
            message: 'Network requests belong in the Data layer.',
          },
        ],

        patterns: [
          {
            group: [
              'react/*',
              'react-native/*',
              '@react-native/*',
              '@react-navigation/*',
              '@react-native-async-storage/*',
              '@react-native-firebase/*',
              'firebase',
              'firebase/*',
              'react-native-*',
            ],

            message:
              'Domain must remain independent of UI frameworks ' + 'and infrastructure libraries.',
          },
        ],
      },
    ],
  },
};

module.exports = [architecture, domainExternalRestrictions];
