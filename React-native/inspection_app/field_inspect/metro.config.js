const path = require('node:path');

const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const aliases = {
  '@app/': 'src/app/',
  '@core/': 'src/core/',
  '@shared/': 'src/shared/',
  '@features/': 'src/features/',
};

const config = {
  resolver: {
    resolveRequest: (context, moduleName, platform) => {
      for (const [alias, target] of Object.entries(aliases)) {
        if (moduleName.startsWith(alias)) {
          const remainingPath = moduleName.slice(alias.length);
          const resolvedPath = path.resolve(__dirname, target, remainingPath);

          return context.resolveRequest(context, resolvedPath, platform);
        }
      }
      return context.resolveRequest(context, moduleName, platform);
    },
  },
};

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
