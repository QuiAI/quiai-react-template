module.exports = {
  hooks: {
    readPackage(pkg) {
      // OpenAPI TypeScript 7 uses the JavaScript Compiler API from TypeScript 5.
      // Resolve that compiler locally for generation while the app uses TypeScript 7.
      if (pkg.name === 'openapi-typescript' && pkg.version.startsWith('7.')) {
        pkg.dependencies = { ...pkg.dependencies, typescript: '5.9.3' }
        delete pkg.peerDependencies?.typescript
      }
      return pkg
    },
  },
}
