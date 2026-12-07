// Builds dist/bundle/design-system-lit.js: every component in one minified ES module,
// with Lit included. For apps without a JavaScript bundler, e.g. Rails with importmap-rails:
// the file has no `import` statements, so it can be pinned or loaded with a <script> tag as is.
// The React entry point (src/react) isn't included: React apps always have a bundler.
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: () => 'design-system-lit.js',
    },
    outDir: 'dist/bundle',
    emptyOutDir: true,
    target: 'es2022',
    minify: true,
    sourcemap: true,
    // Library mode keeps whitespace in ES output; this file is used as is, so remove it too.
    rolldownOptions: { output: { minify: true } },
  },
})
