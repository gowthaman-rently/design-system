import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { withActions } from 'storybook/actions/decorator'
import '../src/identifier-chip.js'
import type { DsIdentifierChip } from '../src/identifier-chip.js'

type Args = Pick<DsIdentifierChip, 'href' | 'editLabel'> & { identifier: string }

const meta = {
  title: 'Components/IdentifierChip',
  component: 'ds-identifier-chip',
  decorators: [withActions],
  parameters: { actions: { handles: ['ds-edit'] } },
  args: { identifier: 'ada@example.com', href: '#email-step', editLabel: 'Change email address' },
  argTypes: { identifier: { description: 'Default slot content' } },
  render: (args) => html`
    <ds-identifier-chip href=${args.href} edit-label=${args.editLabel}>${args.identifier}</ds-identifier-chip>
  `,
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

/** With `href`, the pencil links back to the step where the email was entered. */
export const Default: Story = {}

/** Without `href`, the pencil is a button that fires `ds-edit`. */
export const Button: Story = { args: { href: '' } }

/** Long values are cut with "…" to fit; screen readers still read all of it. */
export const LongValue: Story = {
  args: { identifier: 'ada.lovelace.analytical.engine@a-very-long-company-domain.example.com' },
  render: (args) => html`
    <div style="max-width: 18rem">
      <ds-identifier-chip href=${args.href} edit-label=${args.editLabel}>${args.identifier}</ds-identifier-chip>
    </div>
  `,
}
