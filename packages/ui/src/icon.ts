import { LitElement, css, nothing, type PropertyValues } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { icons, isIconName, type IconName } from './icons.js'

/**
 * An icon from the built-in set: `check`, `check-circle`, `circle`, `close`, `edit`, `error`,
 * `eye`, `eye-off`, `info`, `timer`, `warning`, and the `google` and `microsoft` logos.
 *
 * It is `1em` square and drawn in the text color (`currentColor`), so `font-size` and `color`
 * size and color it. The logos keep their brand colors.
 *
 * Without `label` it's decorative and hidden from screen readers. With `label` it's an
 * image with that accessible name.
 */
@customElement('ds-icon')
export class DsIcon extends LitElement {
  @property({ reflect: true }) name: IconName | '' = ''
  /** Accessible name. Leave it empty for a decorative icon, e.g. next to text that says the same. */
  @property() label = ''

  private readonly internals = this.attachInternals()

  protected willUpdate(changed: PropertyValues<this>) {
    if (!changed.has('label')) return
    this.internals.role = this.label ? 'img' : null
    this.internals.ariaLabel = this.label || null
    this.internals.ariaHidden = this.label ? null : 'true'
  }

  render() {
    return isIconName(this.name) ? icons[this.name] : nothing
  }

  static styles = css`
    :host {
      display: inline-block;
      flex: none;
      width: 1em;
      height: 1em;
      vertical-align: -0.125em;
    }
    :host([hidden]) {
      display: none;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
  `
}

declare global {
  interface HTMLElementTagNameMap {
    'ds-icon': DsIcon
  }
}
