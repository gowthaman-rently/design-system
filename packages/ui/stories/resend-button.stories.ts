import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { withActions } from 'storybook/actions/decorator'
import '../src/checkbox.js'
import '../src/resend-button.js'
import type { DsResendButton } from '../src/resend-button.js'

type Args = Pick<DsResendButton, 'seconds' | 'variant'> & { label: string }

const meta = {
  title: 'Components/ResendButton',
  component: 'ds-resend-button',
  decorators: [withActions],
  parameters: { actions: { handles: ['ds-ready', 'click'] } },
  args: { seconds: 10, variant: 'link', label: 'Resend code' },
  argTypes: {
    variant: { control: 'select', options: ['link', 'secondary', 'ghost', 'primary'] },
    label: { description: 'Default slot content' },
  },
  render: (args) => html`
    <ds-resend-button seconds=${args.seconds} variant=${args.variant}>${args.label}</ds-resend-button>
  `,
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

/** Counts down from `seconds`, then can be used. Change `seconds` to restart it. */
export const Default: Story = {}

export const Secondary: Story = { args: { variant: 'secondary', seconds: 5 } }

/**
 * The resend action usually posts to a different URL than the code form around it. Put an
 * empty form elsewhere on the page and point to it with `form`; forms can't be nested.
 * Here it shares a row with "Trust this device", without positioning tricks.
 */
export const BesideACheckbox: Story = {
  render: () => html`
    <form id="verify" style="max-width: 24rem">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem 1rem; align-items: center">
        <ds-checkbox name="trust_device">Trust this device for 30 days</ds-checkbox>
        <ds-resend-button form="resend" type="submit" seconds="10">Resend code</ds-resend-button>
      </div>
    </form>
    <form
      id="resend"
      action="/two_factor/resend"
      method="post"
      @submit=${(event: SubmitEvent) => {
        event.preventDefault()
        document.querySelector('#resend-output')!.textContent = 'POST /two_factor/resend'
      }}
    ></form>
    <output id="resend-output"></output>
  `,
}
