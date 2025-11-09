const fs = require("fs");
const path = require("path");
const escomplex = require("escomplex");

const RAW_CONTEXT_FILE = path.join(__dirname, "../../data/raw/node_contexts.json");
const SEMANTIC_FILE = path.join(__dirname, "../../data/semantic/semantic_contexts.json");

// Helper: basic I/O and network side-effect patterns
const SIDE_EFFECT_PATTERNS = [
  "fs.",
  "fetch(",
  "axios.",
  "http.",
  "https.",
  "process.env",
  "exec(",
  "writeFile",
  "readFile",
  "console.log"
];

function detectSideEffects(code) {
  return SIDE_EFFECT_PATTERNS.some(p => code.includes(p));
}

function computeLOC(code) {
  return code.split("\n").filter(line => line.trim() !== "").length;
}

function analyzeFunctionMetrics(contextObj) {
  const code = contextObj.codeSnippet;
  const analysis = escomplex.analyse(code, {});

  const report = analysis?.functions?.[0];
  return {
    complexity: report?.cyclomatic || 0,
    params: report?.params || 0,
    linesOfCode: computeLOC(code),
    hasSideEffects: detectSideEffects(code),
  };
}

function extractCallees(code) {
  const callPattern = /([A-Za-z0-9_$]+\.[A-Za-z0-9_$]+)\s*\(/g;
  const callees = new Set();
  let match;
  while ((match = callPattern.exec(code))) {
    callees.add(match[1]);
  }
  return [...callees];
}

function enrichContexts() {
  if (!fs.existsSync(RAW_CONTEXT_FILE)) {
    console.error("No context file found. Run ESLint capture first.");
    return;
  }

  const contexts = JSON.parse(fs.readFileSync(RAW_CONTEXT_FILE, "utf-8"));
  const enriched = [];

  for (const ctx of contexts) {
    if (!ctx.codeSnippet) continue;

    const metrics = analyzeFunctionMetrics(ctx);
    const callees = extractCallees(ctx.codeSnippet);

    enriched.push({
      ...ctx,
      metrics,
      callees,
    });
  }

  // Write enriched data
  const dir = path.dirname(SEMANTIC_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(SEMANTIC_FILE, JSON.stringify(enriched, null, 2));
  console.log(`✅ Semantic analysis complete. Saved to ${SEMANTIC_FILE}`);
}

if (require.main === module) {
  enrichContexts();
}

module.exports = { enrichContexts };
