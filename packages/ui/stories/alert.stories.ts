import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { withActions } from 'storybook/actions/decorator'
import '../src/alert.js'
import type { DsAlert } from '../src/alert.js'

type Args = Pick<DsAlert, 'variant' | 'heading' | 'dismissible'> & { message: string }

const meta = {
  title: 'Components/Alert',
  component: 'ds-alert',
  decorators: [withActions],
  parameters: { actions: { handles: ['ds-close'] } },
  args: { variant: 'info', heading: '', dismissible: false, message: 'We sent a code to a•••@example.com.' },
  argTypes: {
    message: { description: 'Default slot content' },
    variant: { control: 'inline-radio', options: ['info', 'success', 'warning', 'danger'] },
  },
  render: (args) => html`
    <ds-alert style="max-width: 28rem" variant=${args.variant} heading=${args.heading} ?dismissible=${args.dismissible}>
      ${args.message}
    </ds-alert>
  `,
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

export const Info: Story = {}

export const Success: Story = { args: { variant: 'success', message: 'Your password was changed.' } }

export const Warning: Story = {
  args: { variant: 'warning', heading: 'Your code expires soon', message: 'Request a new one if it doesn’t arrive.' },
}

export const Danger: Story = { args: { variant: 'danger', message: 'Invalid email or password.' } }

/** `dismissible` adds a close button. It hides the alert and fires `ds-close`; call `preventDefault()` on it to keep the alert. */
export const Dismissible: Story = { args: { variant: 'success', message: 'Your password was changed.', dismissible: true } }

/**
 * `auto-dismiss="5"` hides an `info` or `success` alert after 5 seconds. The time stops while
 * the pointer is over the alert or focus is inside it. `danger` and `warning` alerts ignore
 * it. Use it only for messages the user doesn't need to read again.
 */
export const AutoDismiss: Story = {
  render: () => html`
    <ds-alert style="max-width: 28rem" variant="success" auto-dismiss="5" dismissible>Your settings were saved.</ds-alert>
  `,
}

export const AllVariants: Story = {
  render: () => html`
    <div style="display: grid; gap: 0.75rem; max-width: 28rem">
      <ds-alert>We sent a code to a•••@example.com.</ds-alert>
      <ds-alert variant="success">Your password was changed.</ds-alert>
      <ds-alert variant="warning">Your code expires in 2 minutes.</ds-alert>
      <ds-alert variant="danger">Invalid email or password.</ds-alert>
    </div>
  `,
}
