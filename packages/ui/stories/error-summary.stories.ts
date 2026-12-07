import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import '../src/button.js'
import '../src/checkbox.js'
import '../src/error-summary.js'
import '../src/text-field.js'
import type { DsErrorSummary } from '../src/error-summary.js'

type Args = Pick<DsErrorSummary, 'heading'>

const meta = {
  title: 'Components/ErrorSummary',
  component: 'ds-error-summary',
  args: { heading: "There's a problem" },
  render: (args) => html`
    <ds-error-summary style="max-width: 28rem" heading=${args.heading} no-focus>
      <ul>
        <li><a href="#email">Enter an email address in the correct format, like name@example.com</a></li>
        <li><a href="#terms">Accept the Terms of Service to continue</a></li>
      </ul>
    </ds-error-summary>
  `,
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

/** Each error links to its field. (`no-focus` here, so the docs page doesn't jump to it.) */
export const Default: Story = {}

/** An error that isn't about one field, e.g. from the server, is a list item without a link. */
export const WithoutLinks: Story = {
  render: () => html`
    <ds-error-summary style="max-width: 28rem" no-focus>
      <ul>
        <li>Too many attempts. Try again in 10 minutes.</li>
      </ul>
    </ds-error-summary>
  `,
}

/**
 * Submit the form empty. The summary appears above it and takes focus; its links move
 * focus to the fields. The fields show the same messages.
 */
export const WithAForm: Story = {
  render: () => {
    const submit = (event: SubmitEvent) => {
      event.preventDefault()
      const form = event.currentTarget as HTMLFormElement
      const email = form.querySelector('ds-text-field')!
      const terms = form.querySelector('ds-checkbox')!
      const errors: [string, string][] = []
      email.error = email.value ? '' : 'Enter an email address'
      terms.error = terms.checked ? '' : 'Accept the Terms of Service to continue'
      if (email.error) errors.push(['signup-email', email.error])
      if (terms.error) errors.push(['signup-terms', terms.error])

      form.parentElement!.querySelector('ds-error-summary')?.remove()
      if (!errors.length) return
      const summary = document.createElement('ds-error-summary')
      summary.innerHTML = `<ul>${errors.map(([id, message]) => `<li><a href="#${id}">${message}</a></li>`).join('')}</ul>`
      form.before(summary)
    }
    return html`
      <div style="display: grid; gap: 1rem; max-width: 28rem">
        <form style="display: grid; gap: 1rem" novalidate @submit=${submit}>
          <ds-text-field id="signup-email" name="email" type="email" label="Email"></ds-text-field>
          <ds-checkbox id="signup-terms" name="terms">I accept the Terms of Service</ds-checkbox>
          <ds-button type="submit">Create account</ds-button>
        </form>
      </div>
    `
  },
}
