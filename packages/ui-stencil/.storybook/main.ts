import type { StorybookConfig } from '@storybook/web-components-vite'

// The stories use the built components (dist/, from `pnpm build`): Storybook 11 has no
// Stencil framework, so it runs them like any web components. Run `pnpm dev` next to
// Storybook to rebuild on change.
const config: StorybookConfig = {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.ts'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-themes'],
  framework: { name: '@storybook/web-components-vite', options: { customElementsManifest: '../custom-elements.json' } },
  storySorts: [{ order: ['Introduction', 'Guides', ['React and Next.js', 'Rails'], 'Components', 'Examples'] }],
}

export default config
