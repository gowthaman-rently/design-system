import { AttachInternals, Component, Element, Prop, h } from '@stencil/core'
import { ButtonBase, type ButtonVariant } from '../../utils/button-base'
import { icon } from '../../utils/icons'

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
 * @part base - The inner `<button>`.
 * @part label - Wrapper around the label.
 * @part logo - The provider's logo.
 * @part spinner - The loading spinner.
 */
@Component({
  tag: 'ds-sso-button',
  styleUrls: ['../../styles/base.css', '../../styles/button.css', 'sso-button.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class DsSsoButton extends ButtonBase {
  @Element() el!: HTMLElement
  @AttachInternals() internals!: ElementInternals

  @Prop({ reflect: true }) provider: SsoProvider | '' = ''

  // Redeclared to change the default: secondary instead of the base's primary.
  @Prop() variant: ButtonVariant = 'secondary'

  protected renderPrefix() {
    const logo = this.provider === 'google' || this.provider === 'microsoft' ? icon(this.provider) : null
    return (
      <span part="logo" class="logo">
        {logo}
      </span>
    )
  }
}
