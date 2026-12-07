import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import '../src/auth-card.js'
import '../src/button.js'
import '../src/legal-footer.js'
import '../src/text-field.js'
import type { DsAuthCard } from '../src/auth-card.js'
import { logo } from './logo.js'

type Args = Pick<DsAuthCard, 'heading'>

const meta = {
  title: 'Components/AuthCard',
  component: 'ds-auth-card',
  parameters: { layout: 'fullscreen' },
  args: { heading: 'Sign in' },
  render: (args) => html`
    <ds-auth-card heading=${args.heading}>
      ${logo}
      <form style="display: grid; gap: 1rem" @submit=${(event: SubmitEvent) => event.preventDefault()}>
        <ds-text-field name="email" type="email" label="Email" autocomplete="username" required></ds-text-field>
        <ds-button type="submit" full-width>Continue</ds-button>
      </form>
      <ds-legal-footer slot="footer" privacy-href="#privacy" terms-href="#terms"></ds-legal-footer>
    </ds-auth-card>
  `,
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

/** Centred card on wider screens; under 640px the card fills the screen (try the viewport toolbar). */
export const Default: Story = {}

/** `--ds-auth-card-width` changes the card's width (default `28rem`). */
export const Wider: Story = {
  render: () => html`
    <ds-auth-card heading="Choose an account" style="--ds-auth-card-width: 36rem">
      ${logo}
      <p style="margin: 0">This card is 36rem wide.</p>
    </ds-auth-card>
  `,
}
