import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { withActions } from 'storybook/actions/decorator'
import '../src/button.js'
import '../src/password-checklist.js'
import '../src/text-field.js'
import type { DsPasswordChecklist } from '../src/password-checklist.js'

type Args = Pick<DsPasswordChecklist, 'showOnFocus'>

const rules = html`
  <ul>
    <li data-pattern=".{8,}">At least 8 characters</li>
    <li data-pattern="[A-Z]">An uppercase letter</li>
    <li data-pattern="[a-z]">A lowercase letter</li>
    <li data-pattern="[0-9]">A number</li>
    <li data-match>Passwords match</li>
  </ul>
`

const meta = {
  title: 'Components/PasswordChecklist',
  component: 'ds-password-checklist',
  decorators: [withActions],
  parameters: { actions: { handles: ['ds-change'] } },
  args: { showOnFocus: false },
  render: (args) => html`
    <form
      style="display: grid; gap: 1rem; max-width: 24rem"
      @submit=${(event: SubmitEvent) => {
        event.preventDefault()
        ;(event.target as HTMLFormElement).querySelector('output')!.textContent = 'Submitted'
      }}
    >
      <ds-text-field id="story-password" name="password" type="password" label="New password" autocomplete="new-password" password-toggle required></ds-text-field>
      <ds-password-checklist for="story-password" confirm="story-confirmation" ?show-on-focus=${args.showOnFocus}>
        ${rules}
      </ds-password-checklist>
      <ds-text-field id="story-confirmation" name="password_confirmation" type="password" label="Confirm password" autocomplete="new-password" required></ds-text-field>
      <ds-button type="submit" full-width>Change password</ds-button>
      <output></output>
    </form>
  `,
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

/**
 * Rules tick off as you type. The form doesn't submit until every rule is met and the
 * confirmation matches; try submitting early to see the fields' messages.
 */
export const Default: Story = {}

/** Hidden until the password field gets focus. */
export const ShowOnFocus: Story = { args: { showOnFocus: true } }

/** Before the JavaScript loads, the rules list shows as written. */
export const WithoutJavaScript: Story = {
  render: () => html`
    <div style="font-size: var(--ds-font-size-sm); color: var(--ds-color-text-muted)">
      <ul style="margin: 0; padding-inline-start: 1.25rem">
        <li>At least 8 characters</li>
        <li>An uppercase letter</li>
        <li>A number</li>
      </ul>
    </div>
  `,
}
