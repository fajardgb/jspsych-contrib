const config = require("@jspsych/config/jest").makePackageConfig(__dirname);

// @jspsych/test-utils sits at the repo root, where npm hoists jsPsych 7. Point every import of
// "jspsych" (including test-utils') at this package's own jsPsych 8, so the tests run against
// the version the plugin targets.
module.exports = {
  ...config,
  moduleNameMapper: {
    ...config.moduleNameMapper,
    "^jspsych$": require.resolve("jspsych", { paths: [__dirname] }),
  },
};
