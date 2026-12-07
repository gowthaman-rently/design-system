import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import '../src/icon.js'
import type { DsIcon } from '../src/icon.js'
import { icons } from '../src/icons.js'

type Args = Pick<DsIcon, 'name' | 'label'>

const meta = {
  title: 'Components/Icon',
  component: 'ds-icon',
  args: { name: 'timer', label: '' },
  argTypes: { name: { control: 'select', options: Object.keys(icons) } },
  render: (args) => html`<ds-icon style="font-size: 2rem" name=${args.name} label=${args.label}></ds-icon>`,
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

export const AllIcons: Story = {
  render: () => html`
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr)); gap: 1rem">
      ${Object.keys(icons).map(
        (name) => html`<div style="display: grid; justify-items: center; gap: 0.5rem; font-size: 0.875rem">
          <ds-icon name=${name} style="font-size: 1.5rem"></ds-icon><code>${name}</code>
        </div>`,
      )}
    </div>
  `,
}

/** `1em` square, in the text color: set `font-size` and `color`. */
export const SizeAndColor: Story = {
  render: () => html`
    <p style="display: flex; gap: 1rem; align-items: center">
      <ds-icon name="check-circle" style="color: var(--ds-color-success-text)"></ds-icon>
      <ds-icon name="warning" style="font-size: 1.5rem; color: var(--ds-color-warning-text)"></ds-icon>
      <ds-icon name="error" style="font-size: 2rem; color: var(--ds-color-danger-text)"></ds-icon>
    </p>
  `,
}

/** With `label`, screen readers announce it as an image. Without, it's decorative and hidden. */
export const WithLabel: Story = {
  render: () => html`<p><ds-icon name="warning" label="Warning"></ds-icon> Your session expires in 2 minutes.</p>`,
}
