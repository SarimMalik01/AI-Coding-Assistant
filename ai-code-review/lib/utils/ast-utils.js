/**
 * Check if node is inside a class or function
 */
function getEnclosingFunctionOrClass(ancestors) {
  for (let i = ancestors.length - 1; i >= 0; i--) {
    const type = ancestors[i].type;
    if (type === "FunctionDeclaration" || type === "ClassDeclaration") {
      return type;
    }
  }
  return null;
}

/**
 * Simple helper to check if a node is async or generator
 */
function getFunctionType(node) {
  if (!node) return null;
  if (node.async) return "async";
  if (node.generator) return "generator";
  return "normal";
}

module.exports = { getEnclosingFunctionOrClass, getFunctionType };
