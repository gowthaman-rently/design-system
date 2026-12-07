import { LitElement, css, html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { baseStyles } from './styles.js'

/**
 * Links to the Privacy Policy and the Terms, for the bottom of sign-in and sign-up pages.
 * A link is shown only when its URL is set. Anything inside the element, e.g. a copyright
 * line, comes after the links.
 *
 * @slot - Shown after the links, e.g. "© 2026 Rently".
 * @csspart base - Wrapper around everything.
 * @csspart link - Each link.
 */
@customElement('ds-legal-footer')
export class DsLegalFooter extends LitElement {
  @property({ attribute: 'privacy-href' }) privacyHref = ''
  @property({ attribute: 'privacy-label' }) privacyLabel = 'Privacy Policy'
  @property({ attribute: 'terms-href' }) termsHref = ''
  @property({ attribute: 'terms-label' }) termsLabel = 'Terms of Service'
  /** `target` of the links. `_blank` opens them in a new tab, so a half-filled form isn't lost. */
  @property() target = ''

  private link(href: string, label: string) {
    if (!href) return nothing
    return html`<a
      part="link"
      href=${href}
      target=${this.target || nothing}
      rel=${this.target === '_blank' ? 'noopener noreferrer' : nothing}
      >${label}</a
    >`
  }

  render() {
    return html`
      <div part="base" class="footer">
        ${this.link(this.privacyHref, this.privacyLabel)} ${this.link(this.termsHref, this.termsLabel)}
        <slot></slot>
      </div>
    `
  }

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .footer {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: var(--ds-space-1) var(--ds-space-4);
        color: var(--ds-color-text-muted);
        font-size: var(--ds-font-size-sm);
        line-height: 1.5;
        text-align: center;
      }

      a {
        border-radius: var(--ds-radius-sm);
        color: inherit;
        text-decoration: underline;
        text-underline-offset: 0.2em;
      }
      a:hover {
        color: var(--ds-color-text);
      }
    `,
  ]
}

declare global {
  interface HTMLElementTagNameMap {
    'ds-legal-footer': DsLegalFooter
  }
}
