import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { withActions } from 'storybook/actions/decorator'
import '../src/button.js'
import '../src/checkbox.js'
import type { DsCheckbox } from '../src/checkbox.js'

type Args = Pick<DsCheckbox, 'checked' | 'hint' | 'error' | 'required' | 'disabled'> & { label: string }

const meta = {
  title: 'Components/Checkbox',
  component: 'ds-checkbox',
  decorators: [withActions],
  parameters: { actions: { handles: ['ds-change', 'change'] } },
  args: { label: 'Trust this device for 30 days', checked: false, hint: '', error: '', required: false, disabled: false },
  argTypes: {
    label: { description: 'Default slot content' },
  },
  render: (args) => html`
    <ds-checkbox
      .checked=${args.checked}
      hint=${args.hint}
      error=${args.error}
      ?required=${args.required}
      ?disabled=${args.disabled}
    >
      ${args.label}
    </ds-checkbox>
  `,
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

export const Checked: Story = { args: { checked: true } }

export const WithHint: Story = { args: { hint: 'Don’t use this on a shared computer.' } }

export const WithError: Story = {
  args: { label: 'I agree to the Terms of Service', required: true, error: 'You must accept the terms to continue.' },
}

export const Disabled: Story = { args: { disabled: true } }

/**
 * The label is a slot, so it can hold links. A click on the link follows it; a click on the
 * rest of the label toggles the box.
 */
export const LinkInLabel: Story = {
  render: () => html`
    <ds-checkbox name="terms" required>
      I agree to the <a href="https://example.com/terms" target="_blank">Terms of Service</a> and
      <a href="https://example.com/privacy" target="_blank">Privacy Policy</a>
    </ds-checkbox>
  `,
}

/**
 * When checked, the form gets `name=value` (`value` defaults to `on`); when unchecked,
 * nothing. A `required` box must be checked: the browser's message shows after a submit
 * attempt. Reset restores the `checked` attribute.
 */
export const InAForm: Story = {
  render: () => html`
    <form
      style="display: grid; gap: 1rem; max-width: 24rem"
      @submit=${(event: SubmitEvent) => {
        event.preventDefault()
        const form = event.target as HTMLFormElement
        form.querySelector('output')!.textContent = JSON.stringify(Object.fromEntries(new FormData(form)))
      }}
    >
      <ds-checkbox name="terms" value="accepted" required>
        I agree to the <a href="https://example.com/terms" target="_blank">Terms of Service</a>
      </ds-checkbox>
      <ds-checkbox name="remember" checked>Trust this device for 30 days</ds-checkbox>
      <div style="display: flex; gap: 0.5rem">
        <ds-button type="submit">Continue</ds-button>
        <ds-button type="reset" variant="ghost">Reset</ds-button>
      </div>
      <output></output>
    </form>
  `,
}
