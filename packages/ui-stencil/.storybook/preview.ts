import { withThemeByDataAttribute } from '@storybook/addon-themes'
import { type Preview } from '@storybook/web-components-vite'
import '../tokens.css'
// Registers every component (the package's main entry point, built by `pnpm build`).
import '../dist/index.js'
import './preview.css'

const preview: Preview = {
  tags: ['autodocs'],
  globalTypes: {
    direction: {
      description: 'Text direction',
      toolbar: { title: 'Direction', icon: 'transfer', items: ['ltr', 'rtl'], dynamicTitle: true },
    },
  },
  initialGlobals: { direction: 'ltr' },
  decorators: [
    // Theme toolbar: sets <html data-theme="light|dark">, like the apps do.
    withThemeByDataAttribute({
      themes: { light: 'light', dark: 'dark' },
      defaultTheme: 'light',
      attributeName: 'data-theme',
    }),
    // Direction toolbar: sets <html dir="ltr|rtl">.
    (story, context) => {
      document.documentElement.dir = context.globals.direction
      return story()
    },
  ],
  parameters: {
    controls: { expanded: true },
  },
}

export default preview
