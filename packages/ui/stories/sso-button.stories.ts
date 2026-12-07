import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import '../src/sso-button.js'
import type { DsSsoButton } from '../src/sso-button.js'

type Args = Pick<DsSsoButton, 'provider' | 'disabled' | 'loading' | 'fullWidth'> & { label: string }

const meta = {
  title: 'Components/SsoButton',
  component: 'ds-sso-button',
  args: { provider: 'google', label: 'Continue with Google', disabled: false, loading: false, fullWidth: false },
  argTypes: {
    provider: { control: 'inline-radio', options: ['google', 'microsoft'] },
    label: { description: 'Default slot content' },
  },
  render: (args) => html`
    <ds-sso-button provider=${args.provider} ?disabled=${args.disabled} ?loading=${args.loading} ?full-width=${args.fullWidth}>
      ${args.label}
    </ds-sso-button>
  `,
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

export const Google: Story = {}

export const Microsoft: Story = { args: { provider: 'microsoft', label: 'Continue with Microsoft' } }

/** Usually full width, under the sign-in form. */
export const Stacked: Story = {
  render: () => html`
    <div style="display: grid; gap: 0.75rem; max-width: 24rem">
      <ds-sso-button provider="google" full-width>Continue with Google</ds-sso-button>
      <ds-sso-button provider="microsoft" full-width>Continue with Microsoft</ds-sso-button>
    </div>
  `,
}

/** OmniAuth expects a POST: put the button in a form, with `type="submit"`. */
export const InAForm: Story = {
  render: () => html`
    <form
      action="/auth/google_oauth2"
      method="post"
      style="max-width: 24rem"
      @submit=${(event: SubmitEvent) => {
        event.preventDefault()
        ;(event.target as HTMLFormElement).querySelector('output')!.textContent = 'POST /auth/google_oauth2'
      }}
    >
      <ds-sso-button provider="google" type="submit" full-width>Sign in with Google</ds-sso-button>
      <output></output>
    </form>
  `,
}
