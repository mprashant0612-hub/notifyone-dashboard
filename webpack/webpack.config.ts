import { mergeWithRules } from 'webpack-merge';
import commonConfig from './webpack.common';

module.exports = (envVars: any) => {
  const { env } = envVars;
  const envConfig = require(`./webpack.${env}.ts`);
  // A rule in an env file replaces the common rule with the same test.
  const config = mergeWithRules({
    module: { rules: { test: 'match', use: 'replace' } },
  })(commonConfig, envConfig);

  return config;
};
