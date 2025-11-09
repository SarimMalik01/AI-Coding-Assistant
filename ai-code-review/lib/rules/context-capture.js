// ai-code-review/lib/rules/context-capture.js
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const OUTPUT_FILE = path.join(__dirname, "../../data/raw/node_contexts.json");

// Global in-memory buffer for all captured nodes
let buffer = [];

/**
 * Write buffered data to file once (on ESLint Program exit)
 */
function flushBuffer() {
  if (buffer.length === 0) return;

  const dir = path.dirname(OUTPUT_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  let existing = [];
  if (fs.existsSync(OUTPUT_FILE)) {
    try {
      const raw = fs.readFileSync(OUTPUT_FILE, "utf-8");
      existing = raw.trim() ? JSON.parse(raw) : [];
    } catch (err) {
      console.warn("⚠️ Corrupted node_contexts.json detected — resetting file.");
      existing = [];
    }
  }

  // Merge new contexts
  existing.push(...buffer);
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing, null, 2));
  console.log(`✅ Flushed ${buffer.length} contexts to ${OUTPUT_FILE}`);
  buffer = []; // clear after writing
}

/**
 * Builds detailed AST + lexical scope context for a given node.
 */
function buildNodeContext(context, node) {
  const sourceCode = context.sourceCode;
  const ancestors = sourceCode.getAncestors(node).map((a) => a.type);
  const scope = sourceCode.getScope(node);

  const data = {
    id: crypto
      .createHash("md5")
      .update(`${context.filename}-${node.range}-${node.type}`)
      .digest("hex"),
    file: context.filename,
    nodeType: node.type,
    start: node.loc.start,
    end: node.loc.end,
    ancestors,
    scopeVars: scope.variables.map((v) => v.name),
    references: scope.references.map((r) => r.identifier.name),
    codeSnippet: sourceCode.getText(node),
  };

  return data;
}

module.exports = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Captures full AST and lexical context for each node (optimized buffered version)",
    },
  },

  create(context) {
    const selector =
      "FunctionDeclaration, VariableDeclarator, ClassDeclaration, ExpressionStatement, CallExpression, ForStatement";

    return {
      [selector](node) {
        try {
          const data = buildNodeContext(context, node);
          buffer.push(data);
        } catch (err) {
          console.error("❌ Context capture failed:", err.message);
        }
      },

      // Flush buffer once per file
      "Program:exit"() {
        try {
          flushBuffer();
        } catch (err) {
          console.error("❌ Error while flushing buffer:", err.message);
        }
      },
    };
  },
};
