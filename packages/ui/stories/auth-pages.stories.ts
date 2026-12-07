import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import '../src/index.js'
import { logo } from './logo.js'

/**
 * Whole pages built from the components, as an app would write them. Every page uses
 * `ds-auth-card`. The forms don't go anywhere here.
 */
const meta = {
  title: 'Examples/Auth pages',
  parameters: { layout: 'fullscreen' },
  render: () => html``,
} satisfies Meta

export default meta
type Story = StoryObj

const stop = (event: SubmitEvent) => event.preventDefault()

const footer = html`
  <ds-legal-footer slot="footer" privacy-href="#privacy" terms-href="#terms" target="_blank"></ds-legal-footer>
`

/** Step 1: the email address. SSO below. */
export const SignInEmail: Story = {
  render: () => html`
    <ds-auth-card heading="Sign in">
      ${logo}
      <form style="display: grid; gap: 1rem" @submit=${stop}>
        <ds-text-field name="email" type="email" label="Email" autocomplete="username" required autofocus></ds-text-field>
        <ds-button type="submit" full-width>Continue</ds-button>
      </form>
      <p style="margin: 0; text-align: center; color: var(--ds-color-text-muted); font-size: var(--ds-font-size-sm)">or</p>
      <form style="display: grid; gap: 0.75rem" @submit=${stop}>
        <ds-sso-button provider="google" type="submit" full-width>Continue with Google</ds-sso-button>
        <ds-sso-button provider="microsoft" type="submit" full-width>Continue with Microsoft</ds-sso-button>
      </form>
      <p style="margin: 0; text-align: center; color: var(--ds-color-text-muted); font-size: var(--ds-font-size-sm)">
        Need help? <a class="ds-link ds-link--muted" href="#support">Contact support</a>
      </p>
      ${footer}
    </ds-auth-card>
  `,
}

/** Step 2: the password, after a failed attempt. The chip goes back to step 1. */
export const SignInPassword: Story = {
  render: () => html`
    <ds-auth-card heading="Enter your password">
      ${logo}
      <ds-alert variant="danger">Invalid email or password.</ds-alert>
      <ds-identifier-chip href="#email-step" edit-label="Change email address">ada@example.com</ds-identifier-chip>
      <form style="display: grid; gap: 1rem" @submit=${stop}>
        <ds-text-field
          name="password"
          type="password"
          label="Password"
          autocomplete="current-password"
          password-toggle
          required
          autofocus
        ></ds-text-field>
        <a class="ds-link" href="#forgot" style="justify-self: start; font-size: var(--ds-font-size-sm)">Forgot password?</a>
        <ds-checkbox name="remember_me">Remember me</ds-checkbox>
        <ds-button type="submit" full-width>Sign in</ds-button>
      </form>
      ${footer}
    </ds-auth-card>
  `,
}

/** Two-factor code. Resend shares a row with "Trust this device" and posts its own form. */
export const TwoFactor: Story = {
  render: () => html`
    <ds-auth-card heading="Enter your code">
      ${logo}
      <ds-alert>We sent a 6-digit code to the phone number ending in 1234.</ds-alert>
      <form
        style="display: grid; gap: 1rem"
        @submit=${stop}
        @ds-complete=${(event: Event) => (event.currentTarget as HTMLFormElement).requestSubmit()}
      >
        <ds-otp-field name="code" label="Verification code" required autofocus></ds-otp-field>
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.5rem 1rem">
          <ds-checkbox name="trust_device">Trust this device for 30 days</ds-checkbox>
          <ds-resend-button form="resend-code" type="submit" seconds="30">Resend code</ds-resend-button>
        </div>
        <ds-button type="submit" full-width>Verify</ds-button>
      </form>
      <form id="resend-code" @submit=${stop}></form>
      <p style="margin: 0; text-align: center; color: var(--ds-color-text-muted); font-size: var(--ds-font-size-sm)">
        Can't get a code? <a class="ds-link ds-link--muted" href="#support">Contact support</a>
      </p>
      ${footer}
    </ds-auth-card>
  `,
}

/** A new password, with the rules ticked off as the user types. */
export const NewPassword: Story = {
  render: () => html`
    <ds-auth-card heading="Choose a new password">
      ${logo}
      <form style="display: grid; gap: 1rem" @submit=${stop}>
        <ds-text-field
          id="new-password"
          name="password"
          type="password"
          label="New password"
          autocomplete="new-password"
          password-toggle
          required
        ></ds-text-field>
        <ds-password-checklist for="new-password" confirm="new-password-confirmation">
          <ul>
            <li data-pattern=".{8,}">At least 8 characters</li>
            <li data-pattern="[A-Z]">An uppercase letter</li>
            <li data-pattern="[a-z]">A lowercase letter</li>
            <li data-pattern="[0-9]">A number</li>
            <li data-match>Passwords match</li>
          </ul>
        </ds-password-checklist>
        <ds-text-field
          id="new-password-confirmation"
          name="password_confirmation"
          type="password"
          label="Confirm new password"
          autocomplete="new-password"
          required
        ></ds-text-field>
        <ds-button type="submit" full-width>Change password</ds-button>
      </form>
      ${footer}
    </ds-auth-card>
  `,
}
