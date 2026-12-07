import { css, html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { DsButton, type ButtonVariant } from './button.js'
import { icons } from './icons.js'

export type SsoProvider = 'google' | 'microsoft'

/**
 * A "Sign in with …" button with the provider's logo. It's a `ds-button` (secondary by
 * default), so `type="submit"` submits its form: OmniAuth expects a POST to
 * `/auth/<provider>`.
 *
 * The label is the content. Google and Microsoft require wording such as "Sign in with
 * Google" or "Continue with Microsoft".
 *
 * @slot - The label.
 * @csspart base - The inner `<button>`.
 * @csspart label - Wrapper around the label.
 * @csspart logo - The provider's logo.
 * @csspart spinner - The loading spinner.
 */
@customElement('ds-sso-button')
export class DsSsoButton extends DsButton {
  @property({ reflect: true }) provider: SsoProvider | '' = ''

  constructor() {
    super()
    this.variant = 'secondary' satisfies ButtonVariant
  }

  protected renderPrefix() {
    const logo = this.provider === 'google' || this.provider === 'microsoft' ? icons[this.provider] : nothing
    return html`<span part="logo" class="logo">${logo}</span>`
  }

  static styles = [
    ...DsButton.styles,
    css`
      .logo {
        display: inline-flex;
      }
      .logo:empty {
        display: none;
      }
      .logo svg {
        width: 1.125rem;
        height: 1.125rem;
      }
      @media (forced-colors: active) {
        /* Keep the brand colors. */
        .logo svg {
          forced-color-adjust: none;
        }
      }
    `,
  ]
}

declare global {
  interface HTMLElementTagNameMap {
    'ds-sso-button': DsSsoButton
  }
}
