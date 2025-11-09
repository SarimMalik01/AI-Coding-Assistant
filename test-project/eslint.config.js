const eslintPluginBaseline = require("../ai-code-review/index.js");

module.exports = [
  {
    files: ["**/*.js"],
    languageOptions: { sourceType: "module" },
    plugins: {
      baseline: eslintPluginBaseline,
    },
    rules: {
      "baseline/context-capture": "warn",
    },
  },
];
