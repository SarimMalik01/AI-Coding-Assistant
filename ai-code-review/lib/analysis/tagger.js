const fs = require("fs");
const path = require("path");

const SEMANTIC_FILE = path.join(__dirname, "../../data/semantic/semantic_contexts.json");
const TAGGED_FILE = path.join(__dirname, "../../data/tags/tagged_contexts.json");

const TAG_RULES = [
  { tag: "API_HANDLER", patterns: [/app\.(get|post|put|delete)\(/, /router\.(get|post)/] },
  { tag: "UNTRUSTED_SOURCE", patterns: [/req\.body/, /req\.query/, /req\.params/, /input/i] },
  { tag: "I/O_SINK", patterns: [/fs\./, /console\.log/, /axios\./, /fetch\(/, /writeFile/] },
  { tag: "DB_ACCESS", patterns: [/mongoose\./, /db\./, /pool\.query/, /executeQuery/] },
  { tag: "CRYPTO_USE", patterns: [/crypto\./, /bcrypt\./, /argon2\./] },
  { tag: "SECURITY_RISK", patterns: [/eval\(/, /exec\(/, /Function\(/] },
  { tag: "ENV_ACCESS", patterns: [/process\.env\./] }
];

function detectTags(code) {
  const tags = new Set();
  for (const rule of TAG_RULES) {
    for (const pattern of rule.patterns) {
      if (pattern.test(code)) tags.add(rule.tag);
    }
  }
  return [...tags];
}

function tagContexts() {
  if (!fs.existsSync(SEMANTIC_FILE)) {
    console.error("Semantic file not found. Run semantic-analyzer first.");
    return;
  }

  const contexts = JSON.parse(fs.readFileSync(SEMANTIC_FILE, "utf-8"));
  const tagged = [];

  for (const ctx of contexts) {
    const tags = detectTags(ctx.codeSnippet);
    // Example: if complexity > 10, flag it
    if (ctx.metrics?.complexity > 10) tags.push("HIGH_COMPLEXITY");

    // Combine and remove duplicates
    ctx.tags = [...new Set(tags)];
    tagged.push(ctx);
  }

  const dir = path.dirname(TAGGED_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(TAGGED_FILE, JSON.stringify(tagged, null, 2));
  console.log(`✅ Tagging complete. Saved to ${TAGGED_FILE}`);
}

if (require.main === module) {
  tagContexts();
}

module.exports = { tagContexts };
