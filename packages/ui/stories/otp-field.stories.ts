import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { withActions } from 'storybook/actions/decorator'
import '../src/button.js'
import '../src/otp-field.js'
import type { DsOtpField } from '../src/otp-field.js'

type Args = Pick<DsOtpField, 'label' | 'value' | 'length' | 'hint' | 'error' | 'required' | 'disabled'>

const meta = {
  title: 'Components/OtpField',
  component: 'ds-otp-field',
  decorators: [withActions],
  parameters: { actions: { handles: ['ds-input', 'ds-complete', 'ds-change', 'change'] } },
  args: {
    label: 'Verification code',
    value: '',
    length: 6,
    hint: 'Enter the 6-digit code we sent you.',
    error: '',
    required: false,
    disabled: false,
  },
  render: (args) => html`
    <ds-otp-field
      label=${args.label}
      .value=${args.value}
      length=${args.length}
      hint=${args.hint}
      error=${args.error}
      ?required=${args.required}
      ?disabled=${args.disabled}
    ></ds-otp-field>
  `,
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

/** Type, or paste a code: "123 456" and "Your code is 123456" both become `123456`. */
export const Default: Story = {}

export const WithError: Story = { args: { value: '483920', error: 'That code is incorrect. Try again.' } }

export const Disabled: Story = { args: { value: '4839', disabled: true } }

export const FourDigits: Story = { args: { length: 4, hint: 'Enter the 4-digit code we sent you.' } }

/** `plain`: one ordinary text box instead of a box per digit. */
export const Plain: Story = {
  render: () => html`<ds-otp-field style="max-width: 20rem" label="Verification code" plain></ds-otp-field>`,
}

/**
 * `ds-complete` fires when the last digit is entered; here it submits the form, so there's
 * no need to press the button. Enter also submits. A code that's too short shows
 * "Enter all 6 digits." after a submit attempt (`incomplete-message` changes the text).
 */
export const SubmitWhenComplete: Story = {
  render: () => html`
    <form
      style="display: grid; gap: 1rem; justify-items: start"
      @ds-complete=${(event: CustomEvent) => (event.target as DsOtpField).form?.requestSubmit()}
      @submit=${(event: SubmitEvent) => {
        event.preventDefault()
        const form = event.target as HTMLFormElement
        form.querySelector('output')!.textContent = JSON.stringify(Object.fromEntries(new FormData(form)))
      }}
    >
      <ds-otp-field name="otp" label="Verification code" required></ds-otp-field>
      <ds-button type="submit">Verify</ds-button>
      <output></output>
    </form>
  `,
}
