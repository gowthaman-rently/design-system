import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { withActions } from 'storybook/actions/decorator'
import '../src/button.js'
import '../src/text-field.js'
import type { DsTextField } from '../src/text-field.js'

type Args = Pick<
  DsTextField,
  | 'label'
  | 'type'
  | 'value'
  | 'placeholder'
  | 'hint'
  | 'error'
  | 'required'
  | 'disabled'
  | 'readOnly'
  | 'passwordToggle'
>

const meta = {
  title: 'Components/TextField',
  component: 'ds-text-field',
  decorators: [withActions],
  parameters: { actions: { handles: ['ds-input', 'ds-change', 'change'] } },
  args: {
    label: 'Email',
    type: 'email',
    value: '',
    placeholder: 'you@example.com',
    hint: '',
    error: '',
    required: false,
    disabled: false,
    readOnly: false,
    passwordToggle: false,
  },
  argTypes: {
    type: { control: 'select', options: ['text', 'email', 'password', 'search', 'tel', 'url', 'number'] },
  },
  render: (args) => html`
    <ds-text-field
      style="max-width: 24rem"
      label=${args.label}
      type=${args.type}
      .value=${args.value}
      placeholder=${args.placeholder}
      hint=${args.hint}
      error=${args.error}
      ?required=${args.required}
      ?disabled=${args.disabled}
      ?readonly=${args.readOnly}
      ?password-toggle=${args.passwordToggle}
    ></ds-text-field>
  `,
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

export const WithHint: Story = { args: { hint: 'We never share your email.' } }

/** The browser's message ("Please fill in this field") shows after a submit attempt, not on blur. See "In a form". */
export const Required: Story = { args: { required: true } }

export const WithError: Story = { args: { value: 'ada@example.com', error: 'This email is already registered.' } }

export const Disabled: Story = { args: { value: 'ada@example.com', disabled: true } }

/** `type="password"` with `password-toggle` adds a button that shows the password. */
export const PasswordToggle: Story = {
  args: { label: 'Password', type: 'password', value: 'correct horse battery', placeholder: '', passwordToggle: true },
}

/** Anything in the `prefix` and `suffix` slots appears inside the field: icons, units, buttons. */
export const PrefixAndSuffix: Story = {
  render: () => html`
    <div style="display: grid; gap: 1rem; max-width: 24rem">
      <ds-text-field label="Search" type="search" placeholder="Search projects">
        <svg slot="prefix" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7"></circle>
          <path d="m20 20-3.5-3.5"></path>
        </svg>
      </ds-text-field>
      <ds-text-field label="Weight" type="number" min="0" step="0.1" value="12">
        <span slot="suffix">kg</span>
      </ds-text-field>
    </div>
  `,
}

/**
 * For a box per digit, use `ds-otp-field`. A plain field for a one-time code:
 * `inputmode="numeric"` opens the number keypad on phones, `maxlength`
 * stops at 6 digits, `pattern` requires exactly 6, and `autocomplete="one-time-code"` lets
 * phones fill the code from a text message. `autofocus` works too.
 */
export const OneTimeCode: Story = {
  render: () => html`
    <ds-text-field
      style="max-width: 24rem"
      label="Verification code"
      name="otp"
      inputmode="numeric"
      autocomplete="one-time-code"
      maxlength="6"
      pattern="[0-9]{6}"
      hint="Enter the 6-digit code we sent you."
      required
    ></ds-text-field>
  `,
}

/**
 * Your own rules with `setCustomValidity()`, as on a native input: a message makes the field
 * invalid, so the form won't submit, and it shows after a submit attempt. `''` clears it.
 */
export const CustomValidation: Story = {
  render: () => html`
    <form
      style="display: grid; gap: 1rem; max-width: 24rem"
      @input=${(event: Event) => {
        const form = event.currentTarget as HTMLFormElement
        const [password, confirmation] = form.querySelectorAll('ds-text-field')
        confirmation.setCustomValidity(
          confirmation.value && confirmation.value !== password.value ? 'Passwords don’t match.' : '',
        )
      }}
      @submit=${(event: SubmitEvent) => {
        event.preventDefault()
        ;(event.target as HTMLFormElement).querySelector('output')!.textContent = 'Submitted'
      }}
    >
      <ds-text-field name="password" type="password" label="New password" minlength="8" required password-toggle></ds-text-field>
      <ds-text-field name="confirmation" type="password" label="Confirm password" required></ds-text-field>
      <ds-button type="submit">Change password</ds-button>
      <output></output>
    </form>
  `,
}

/**
 * Values reach `FormData` like native inputs; Enter submits; required fields block submit
 * and show their message; reset restores the values.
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
      <ds-text-field name="name" label="Full name" required></ds-text-field>
      <ds-text-field name="email" type="email" label="Email" required></ds-text-field>
      <div style="display: flex; gap: 0.5rem">
        <ds-button type="submit">Submit</ds-button>
        <ds-button type="reset" variant="ghost">Reset</ds-button>
      </div>
      <output></output>
    </form>
  `,
}
