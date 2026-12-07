import { AttachInternals, Component, Element } from '@stencil/core'
import { ButtonBase } from '../../utils/button-base'

/**
 * A button. Inside a `<form>`, `type="submit"` submits it and `type="reset"` resets it. A
 * button outside the form can submit it with the `form` attribute (the form's `id`), as
 * on a native button.
 *
 * `variant="link"` looks like a link, for actions such as "Forgot password?" that need a
 * button. `full-width` makes it as wide as its container.
 *
 * @slot - The label.
 * @slot prefix - Content before the label, e.g. an icon.
 * @slot suffix - Content after the label.
 * @part base - The inner `<button>`.
 * @part label - Wrapper around the label.
 * @part spinner - The loading spinner.
 */
@Component({
  tag: 'ds-button',
  styleUrls: ['../../styles/base.css', '../../styles/button.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class DsButton extends ButtonBase {
  @Element() el!: HTMLElement
  @AttachInternals() internals!: ElementInternals
}
