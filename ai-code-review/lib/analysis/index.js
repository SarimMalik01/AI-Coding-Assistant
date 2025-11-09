const { enrichContexts } = require("./semantic-analyzer");
const { tagContexts } = require("./tagger");
const fs = require("fs");
const path = require("path");

const RAW_CONTEXT_PATH = path.join(__dirname, "../../data/raw/node_contexts.json");

function runFullAnalysis() {
  console.log("🔍 Starting full analysis pipeline...");
  enrichContexts();
  tagContexts();
  console.log("✅ Full analysis + tagging completed!");
}

if (require.main === module) {
  runFullAnalysis();
}

module.exports = { runFullAnalysis };
