import { Component, Prop, h } from '@stencil/core'

/**
 * Links to the Privacy Policy and the Terms, for the bottom of sign-in and sign-up pages.
 * A link is shown only when its URL is set. Anything inside the element, e.g. a copyright
 * line, comes after the links.
 *
 * @slot - Shown after the links, e.g. "© 2026 Rently".
 * @part base - Wrapper around everything.
 * @part link - Each link.
 */
@Component({
  tag: 'ds-legal-footer',
  styleUrls: ['../../styles/base.css', 'legal-footer.css'],
  shadow: true,
})
export class DsLegalFooter {
  @Prop({ attribute: 'privacy-href' }) privacyHref = ''
  @Prop({ attribute: 'privacy-label' }) privacyLabel = 'Privacy Policy'
  @Prop({ attribute: 'terms-href' }) termsHref = ''
  @Prop({ attribute: 'terms-label' }) termsLabel = 'Terms of Service'
  /** `target` of the links. `_blank` opens them in a new tab, so a half-filled form isn't lost. */
  @Prop() target = ''

  private link(href: string, label: string) {
    if (!href) return null
    return (
      <a
        part="link"
        href={href}
        target={this.target || undefined}
        rel={this.target === '_blank' ? 'noopener noreferrer' : undefined}
      >
        {label}
      </a>
    )
  }

  render() {
    return (
      <div part="base" class="footer">
        {this.link(this.privacyHref, this.privacyLabel)} {this.link(this.termsHref, this.termsLabel)}
        <slot></slot>
      </div>
    )
  }
}
