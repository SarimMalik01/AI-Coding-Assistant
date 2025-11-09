const eslintPlugin = require("./ai-code-review");

module.exports = [
  {
    files: ["**/*.js"],
    plugins: {
      "ai-code-review": eslintPlugin,
    },
    rules: {
      "ai-code-review/context-capture": "warn",
    },
  },
];
