import type { Config } from '@stencil/core'

export const config: Config = {
  namespace: 'design-system',
  srcDir: 'src',
  // Show components as soon as they're defined, like the Lit package: no `hydrated` class
  // that keeps them hidden until they render. tokens.css styles them before JavaScript loads.
  hydratedFlag: null,
  invisiblePrehydration: false,
  outputTargets: [
    {
      // One ES module per component, plus a shared runtime chunk. Importing a component's
      // module registers its tag; the index imports them all.
      type: 'dist-custom-elements',
      dir: 'dist/components',
      customElementsExportBehavior: 'auto-define-custom-elements',
      externalRuntime: false,
      generateTypeDeclarations: true,
    },
    // Server rendering (Next.js): renderToString() with declarative shadow DOM.
    { type: 'dist-hydrate-script', dir: 'hydrate' },
    // Storybook's docs, and editors' autocompletion of <ds-*> tags.
    { type: 'docs-custom-elements-manifest', file: 'custom-elements.json' },
  ],
}
