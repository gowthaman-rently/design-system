import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'

/**
 * Links in your own HTML use classes from `tokens.css`, not a component: `ds-link`, plus
 * `ds-link--muted` or `ds-link--inline`. The classes beat Tailwind Preflight's
 * `a { color: inherit }`.
 */
const meta = {
  title: 'Components/Links',
  render: () => html``,
} satisfies Meta

export default meta
type Story = StoryObj

/** `ds-link`: a link on its own line, e.g. "Forgot password?". Underlined on hover. */
export const Standard: Story = {
  render: () => html`<a class="ds-link" href="#forgot">Forgot password?</a>`,
}

/** `ds-link ds-link--muted`: secondary links, in the muted text color. Always underlined. */
export const Muted: Story = {
  render: () => html`
    <p style="color: var(--ds-color-text-muted); font-size: var(--ds-font-size-sm)">
      Need help? <a class="ds-link ds-link--muted" href="#support">Contact support</a>
    </p>
  `,
}

/**
 * `ds-link ds-link--inline`: links inside a sentence. Always underlined, because color alone
 * doesn't set a link apart from the text around it.
 */
export const Inline: Story = {
  render: () => html`
    <p>By continuing, you agree to the <a class="ds-link ds-link--inline" href="#terms">Terms of Service</a>.</p>
  `,
}
