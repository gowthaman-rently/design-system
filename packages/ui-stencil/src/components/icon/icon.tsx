import { AttachInternals, Component, Element, Prop, Watch } from '@stencil/core'
import { icon, isIconName, type IconName } from '../../utils/icons'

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
@Component({
  tag: 'ds-icon',
  styleUrl: 'icon.css',
  shadow: true,
})
export class DsIcon {
  @Element() el!: HTMLElement
  @AttachInternals() internals!: ElementInternals

  @Prop({ reflect: true }) name: IconName | '' = ''
  /** Accessible name. Leave it empty for a decorative icon, e.g. next to text that says the same. */
  @Prop() label = ''

  componentWillLoad() {
    this.updateAria()
  }

  @Watch('label')
  updateAria() {
    this.internals.role = this.label ? 'img' : null
    this.internals.ariaLabel = this.label || null
    this.internals.ariaHidden = this.label ? null : 'true'
  }

  render() {
    return isIconName(this.name) ? icon(this.name) : null
  }
}
