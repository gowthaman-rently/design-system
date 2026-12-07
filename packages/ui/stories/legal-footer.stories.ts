import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import '../src/legal-footer.js'
import type { DsLegalFooter } from '../src/legal-footer.js'

type Args = Pick<DsLegalFooter, 'privacyHref' | 'privacyLabel' | 'termsHref' | 'termsLabel' | 'target'>

const meta = {
  title: 'Components/LegalFooter',
  component: 'ds-legal-footer',
  args: { privacyHref: '#privacy', privacyLabel: 'Privacy Policy', termsHref: '#terms', termsLabel: 'Terms of Service', target: '' },
  render: (args) => html`
    <ds-legal-footer
      privacy-href=${args.privacyHref}
      privacy-label=${args.privacyLabel}
      terms-href=${args.termsHref}
      terms-label=${args.termsLabel}
      target=${args.target}
    ></ds-legal-footer>
  `,
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

/** Content inside the element comes after the links. */
export const WithCopyright: Story = {
  render: () => html`
    <ds-legal-footer privacy-href="#privacy" terms-href="#terms">© 2026 Acme, Inc.</ds-legal-footer>
  `,
}

/** `target="_blank"` opens the links in a new tab, so a half-filled form isn't lost. */
export const NewTab: Story = { args: { target: '_blank' } }

/** Translated labels. */
export const Translated: Story = {
  args: { privacyLabel: 'Política de privacidad', termsLabel: 'Términos del servicio' },
}
