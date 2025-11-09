module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Build and inspect contextual data for each node",
    },
  },

  create(context) {
    const sourceCode = context.sourceCode;

    function buildNodeContext(node) {
     
      const ancestors = sourceCode.getAncestors(node);

      
      const scope = sourceCode.getScope(node);

      return {
        nodeType: node.type,
        snippet: sourceCode.getText(node).slice(0, 150),
        parentType: ancestors.length
          ? ancestors[ancestors.length - 1].type
          : "Program",
        ancestorTypes: ancestors.map(a => a.type),
        scopeVars: scope.variables.map(v => v.name),
        scopeRefs: scope.references.map(r => r.identifier?.name),
        loc: node.loc,
      };
    }

    return {
      FunctionDeclaration(node) {
        const ctx = buildNodeContext(node);
        console.log("🔍 Function Context →", ctx);
      },
      CallExpression(node) {
        const ctx = buildNodeContext(node);
        console.log("📞 Call Context →", ctx);
      },
      VariableDeclarator(node) {
        const ctx = buildNodeContext(node);
        console.log("📦 Variable Context →", ctx);
      },
    };
  },
};
