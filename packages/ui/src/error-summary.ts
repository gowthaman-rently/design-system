import { LitElement, css, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { icons } from './icons.js'
import { baseStyles } from './styles.js'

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
 * @csspart base - The box.
 * @csspart icon - Wrapper around the icon.
 * @csspart heading - The heading.
 */
@customElement('ds-error-summary')
export class DsErrorSummary extends LitElement {
  /** Heading above the list. Translate it for other languages. */
  @property() heading = "There's a problem"
  /** Don't move focus to the summary when it appears, e.g. when it's on the page from the start. */
  @property({ type: Boolean, attribute: 'no-focus' }) noFocus = false

  private readonly internals = this.attachInternals()

  constructor() {
    super()
    this.addEventListener('click', this.handleClick)
  }

  connectedCallback() {
    super.connectedCallback()
    // Announced when it's added to a page that's already loaded (e.g. by React or a Turbo
    // Stream). On the host, so the slotted list is inside the live region. Not in the
    // constructor: server rendering writes the role into the HTML right after construction.
    this.internals.role = 'alert'
  }

  protected firstUpdated() {
    if (!this.noFocus) this.focus()
  }

  /** Moves focus to the summary, e.g. when it's shown again after another failed submit. */
  override focus(options?: FocusOptions) {
    this.renderRoot.querySelector<HTMLElement>('.summary')?.focus(options)
  }

  private handleClick = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return
    const link = (event.target as Element | null)?.closest?.('a[href^="#"]')
    if (!link || !this.contains(link)) return
    const id = decodeURIComponent(link.getAttribute('href')!.slice(1))
    const field = id && (this.getRootNode() as Document | ShadowRoot).getElementById(id)
    if (!field) return
    // Following the link would only scroll to the field. Focus it instead; a component
    // passes focus on to its input.
    event.preventDefault()
    field.focus({ preventScroll: true })
    field.scrollIntoView({ block: 'center' })
  }

  render() {
    return html`
      <div part="base" class="summary" tabindex="-1">
        <span part="icon" class="icon">${icons.error}</span>
        <div class="content">
          <h2 part="heading" class="heading">${this.heading}</h2>
          <slot></slot>
        </div>
      </div>
    `
  }

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .summary {
        display: flex;
        align-items: flex-start;
        gap: var(--ds-space-3);
        padding: var(--ds-space-4);
        border: 1px solid var(--ds-color-danger-border);
        border-inline-start-width: 4px;
        border-inline-start-color: var(--ds-color-danger-text);
        border-radius: var(--ds-radius-md);
        background: var(--ds-color-danger-subtle);
        color: var(--ds-color-text);
        font-size: var(--ds-font-size-sm);
        line-height: 1.5;
      }
      .summary:focus {
        outline: none;
      }
      .summary:focus-visible {
        outline: 2px solid var(--ds-color-focus-ring);
        outline-offset: 2px;
      }

      /* One line of the heading high, so the icon stays centred on it. */
      .icon {
        display: flex;
        flex: none;
        align-items: center;
        height: calc(var(--ds-font-size-md) * 1.5);
        color: var(--ds-color-danger-text);
      }
      .icon svg {
        width: 1.25rem;
        height: 1.25rem;
      }

      .content {
        display: grid;
        flex: 1;
        gap: var(--ds-space-2);
        min-width: 0;
      }
      .heading {
        margin: 0;
        font-size: var(--ds-font-size-md);
        font-weight: var(--ds-font-weight-bold);
        line-height: 1.5;
      }

      @media (forced-colors: active) {
        .summary {
          border-color: CanvasText;
        }
      }
    `,
  ]
}

declare global {
  interface HTMLElementTagNameMap {
    'ds-error-summary': DsErrorSummary
  }
}
