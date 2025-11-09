/**
 * Extract variable and reference names from ESLint scope
 */
function extractScopeDetails(scope) {
  const variables = scope.variables.map(v => v.name);
  const references = scope.references.map(r => r.identifier.name);
  return { variables, references };
}

/**
 * Recursively collect all upper scopes (for deeper analysis later)
 */
function getFullScopeChain(scope) {
  const chain = [];
  let current = scope;
  while (current) {
    chain.push({
      type: current.type,
      variables: current.variables.map(v => v.name),
    });
    current = current.upper;
  }
  return chain;
}

module.exports = { extractScopeDetails, getFullScopeChain };
