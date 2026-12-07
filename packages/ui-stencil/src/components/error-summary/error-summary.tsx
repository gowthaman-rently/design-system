import { AttachInternals, Component, Element, Listen, Prop, h } from '@stencil/core'
import { icon } from '../../utils/icons'

/**
 * The list of problems at the top of a form after a failed submit. Put it above the form,
 * with a list of the errors inside, each linking to its field:
 *
 * ```html
 * <ds-error-summary>
 *   <ul>
 *     <li><a href="#user_email">Enter an email address</a></li>
 *     <li><a href="#user_password">Password is too short</a></li>
 *   </ul>
 * </ds-error-summary>
 * ```
 *
 * When it appears, it takes focus, so screen readers read it and keyboard users start
 * from it. A link moves focus to its field (also a `ds-text-field` or other component) and
 * scrolls it into view. An error that isn't about one field can be a list item without a link.
 *
 * Show the same messages next to the fields too (`error` on `ds-text-field`).
 *
 * Don't put `autofocus` on a field of a page that shows the summary: both want focus, and
 * some routers (Turbo) apply `autofocus` after the components have drawn, so the field wins.
 *
 * @slot - The list of errors.
 * @part base - The box.
 * @part icon - Wrapper around the icon.
 * @part heading - The heading.
 */
@Component({
  tag: 'ds-error-summary',
  styleUrls: ['../../styles/base.css', 'error-summary.css'],
  shadow: true,
})
export class DsErrorSummary {
  @Element() el!: HTMLElement
  @AttachInternals() internals!: ElementInternals

  /** Heading above the list. Translate it for other languages. */
  @Prop() heading = "There's a problem"
  /** Don't move focus to the summary when it appears, e.g. when it's on the page from the start. */
  @Prop({ attribute: 'no-focus' }) noFocus = false

  private summary?: HTMLElement

  connectedCallback() {
    // Announced when it's added to a page that's already loaded (e.g. by React or a Turbo
    // Stream). On the host, so the slotted list is inside the live region. Not in the
    // constructor: server rendering writes the role into the HTML right after construction.
    this.internals.role = 'alert'
  }

  componentDidLoad() {
    if (!this.noFocus) this.focus()
  }

  /** Moves focus to the summary, e.g. when it's shown again after another failed submit. */
  focus(options?: FocusOptions) {
    this.summary?.focus(options)
  }

  @Listen('click')
  handleClick(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return
    const link = (event.target as HTMLElement | null)?.closest?.('a[href^="#"]')
    if (!link || !this.el.contains(link)) return
    const id = decodeURIComponent(link.getAttribute('href')!.slice(1))
    const field = id && (this.el.getRootNode() as Document | ShadowRoot).getElementById(id)
    if (!field) return
    // Following the link would only scroll to the field. Focus it instead; a component
    // passes focus on to its input.
    event.preventDefault()
    field.focus({ preventScroll: true })
    field.scrollIntoView({ block: 'center' })
  }

  render() {
    return (
      <div part="base" class="summary" tabindex="-1" ref={(el) => (this.summary = el)}>
        <span part="icon" class="icon">
          {icon('error')}
        </span>
        <div class="content">
          <h2 part="heading" class="heading">
            {this.heading}
          </h2>
          <slot></slot>
        </div>
      </div>
    )
  }
}
