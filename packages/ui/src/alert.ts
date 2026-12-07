import { LitElement, css, html, isServer, nothing, type PropertyValues } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { classMap } from 'lit/directives/class-map.js'
import { icons as allIcons } from './icons.js'
import { baseStyles } from './styles.js'

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger'

const icons = {
  info: allIcons.info,
  success: allIcons['check-circle'],
  warning: allIcons.warning,
  danger: allIcons.error,
} satisfies Record<AlertVariant, unknown>

/** `danger` and `warning` interrupt screen reader users; `info` and `success` wait their turn. */
const roleFor = (variant: AlertVariant) => (variant === 'danger' || variant === 'warning' ? 'alert' : 'status')

/**
 * A message: information, success, a warning or an error. For flash messages, form error
 * summaries and notices.
 *
 * Screen readers announce `danger` and `warning` alerts at once (`role="alert"`), including
 * ones inserted later, e.g. by a Turbo Stream. `info` and `success` are `role="status"`:
 * announced politely when their text changes.
 *
 * `auto-dismiss="5"` hides an `info` or `success` alert after 5 seconds. The time stops while
 * the pointer is over the alert, focus is inside it or the page is in a background tab.
 * `danger` and `warning` alerts ignore it: they stay until the user closes them.
 *
 * @fires ds-close - Before the alert hides (`hidden`): the user clicked the close button (`event.detail.reason` is `'button'`) or `auto-dismiss` ran out (`'timeout'`). Call `preventDefault()` to keep it.
 * @slot - The message. Can contain links and lists.
 * @slot icon - Replaces the variant's icon.
 * @csspart base - The box.
 * @csspart icon - Wrapper around the icon.
 * @csspart content - Wrapper around the heading and message.
 * @csspart heading - The heading.
 * @csspart message - Wrapper around the message.
 * @csspart close-button - The close button.
 */
@customElement('ds-alert')
export class DsAlert extends LitElement {
  /** Bold first line, e.g. "There are 2 problems with your details". */
  @property() heading = ''
  /** Shows a close button. */
  @property({ type: Boolean }) dismissible = false
  /** Accessible name of the close button. Translate it for other languages. */
  @property({ attribute: 'close-label' }) closeLabel = 'Dismiss'
  /**
   * Seconds until an `info` or `success` alert hides itself; 0 (default) to keep it. Use it
   * only for messages the user doesn't need to act on or read again, e.g. "Settings saved".
   */
  @property({ type: Number, attribute: 'auto-dismiss' }) autoDismiss = 0

  private readonly internals = this.attachInternals()
  private _variant: AlertVariant = 'info'

  /** Auto-dismiss: milliseconds left, while it's running or paused. */
  private remaining = 0
  private timer?: ReturnType<typeof setTimeout>
  private timerStartedAt = 0
  /** Why the auto-dismiss time is stopped: the pointer, focus or a hidden page. */
  private readonly pausedBy = new Set<'pointer' | 'focus' | 'page'>()

  constructor() {
    super()
    this.addEventListener('pointerenter', () => this.pause('pointer'))
    this.addEventListener('pointerleave', () => this.resume('pointer'))
    this.addEventListener('focusin', () => this.pause('focus'))
    this.addEventListener('focusout', () => {
      // Focus may be moving to another element inside; check once it has landed.
      queueMicrotask(() => {
        if (!this.matches(':focus-within')) this.resume('focus')
      })
    })
  }

  // The role is on the host, so the light-DOM message is inside the live region. It's set
  // synchronously (on insertion and when `variant` changes), not on the next render: a screen
  // reader announces an alert when it's inserted. Not in the constructor: server rendering
  // writes the role into the HTML right after construction, before `variant` is known.

  @property({ reflect: true })
  get variant(): AlertVariant {
    return this._variant
  }
  set variant(value: AlertVariant) {
    this._variant = value
    if (!isServer) this.internals.role = roleFor(value)
  }

  connectedCallback() {
    super.connectedCallback()
    this.internals.role = roleFor(this._variant)
    document.addEventListener('visibilitychange', this.handleVisibilityChange)
    this.handleVisibilityChange()
    if (this.hasUpdated) this.startTimer()
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    document.removeEventListener('visibilitychange', this.handleVisibilityChange)
    clearTimeout(this.timer)
    this.timer = undefined
  }

  protected updated(changed: PropertyValues<this>) {
    if (changed.has('autoDismiss') || changed.has('variant')) this.startTimer()
  }

  /** Starts the auto-dismiss time from the beginning. */
  private startTimer() {
    clearTimeout(this.timer)
    this.timer = undefined
    this.remaining = this.autoDismiss > 0 && roleFor(this.variant) === 'status' ? this.autoDismiss * 1000 : 0
    this.run()
  }

  private run() {
    if (this.timer || this.remaining <= 0 || this.pausedBy.size || this.hidden || !this.isConnected) return
    this.timerStartedAt = performance.now()
    this.timer = setTimeout(() => {
      this.timer = undefined
      this.remaining = 0
      this.close('timeout')
    }, this.remaining)
  }

  private pause(reason: 'pointer' | 'focus' | 'page') {
    this.pausedBy.add(reason)
    if (!this.timer) return
    clearTimeout(this.timer)
    this.timer = undefined
    // At least a moment, so a paused alert never ends up with no time left and stays forever.
    this.remaining = Math.max(500, this.remaining - (performance.now() - this.timerStartedAt))
  }

  private resume(reason: 'pointer' | 'focus' | 'page') {
    this.pausedBy.delete(reason)
    this.run()
  }

  private handleVisibilityChange = () => {
    if (document.hidden) this.pause('page')
    else this.resume('page')
  }

  private close(reason: 'button' | 'timeout') {
    const event = new CustomEvent('ds-close', {
      detail: { reason },
      bubbles: true,
      composed: true,
      cancelable: true,
    })
    if (this.dispatchEvent(event)) this.hidden = true
  }

  render() {
    const variant = this.variant in icons ? this.variant : 'info'
    return html`
      <div part="base" class=${classMap({ alert: true, [variant]: true })}>
        <span part="icon" class="icon"><slot name="icon">${icons[variant]}</slot></span>
        <div part="content" class="content">
          ${this.heading ? html`<div part="heading" class="heading">${this.heading}</div>` : nothing}
          <div part="message" class="message"><slot></slot></div>
        </div>
        ${this.dismissible
          ? html`<button
              part="close-button"
              class="close"
              type="button"
              aria-label=${this.closeLabel}
              @click=${() => this.close('button')}
            >
              ${allIcons.close}
            </button>`
          : nothing}
      </div>
    `
  }

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .alert {
        display: flex;
        align-items: flex-start;
        gap: var(--ds-space-3);
        padding: var(--ds-space-3) var(--ds-space-4);
        border: 1px solid var(--tone-border);
        border-radius: var(--ds-radius-md);
        background: var(--tone-subtle);
        color: var(--ds-color-text);
        font-size: var(--ds-font-size-sm);
        line-height: 1.5;
      }
      .info {
        --tone-subtle: var(--ds-color-info-subtle);
        --tone-border: var(--ds-color-info-border);
        --tone-text: var(--ds-color-info-text);
      }
      .success {
        --tone-subtle: var(--ds-color-success-subtle);
        --tone-border: var(--ds-color-success-border);
        --tone-text: var(--ds-color-success-text);
      }
      .warning {
        --tone-subtle: var(--ds-color-warning-subtle);
        --tone-border: var(--ds-color-warning-border);
        --tone-text: var(--ds-color-warning-text);
      }
      .danger {
        --tone-subtle: var(--ds-color-danger-subtle);
        --tone-border: var(--ds-color-danger-border);
        --tone-text: var(--ds-color-danger-text);
      }

      /* One line high, so the icon stays centred on the first line of text. */
      .icon {
        display: flex;
        flex: none;
        align-items: center;
        height: 1lh;
        color: var(--tone-text);
      }
      .icon svg,
      ::slotted([slot='icon']) {
        width: 1.25rem;
        height: 1.25rem;
      }

      .content {
        display: grid;
        flex: 1;
        gap: var(--ds-space-1);
        min-width: 0;
      }
      .heading {
        font-weight: var(--ds-font-weight-bold);
      }
      ::slotted(:first-child) {
        margin-block-start: 0;
      }
      ::slotted(:last-child) {
        margin-block-end: 0;
      }

      .close {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        width: var(--ds-control-height-sm);
        height: var(--ds-control-height-sm);
        margin-block: calc((1lh - var(--ds-control-height-sm)) / 2);
        margin-inline-end: calc(-1 * var(--ds-space-2));
        padding: 0;
        border: 0;
        border-radius: var(--ds-radius-sm);
        background: transparent;
        color: var(--ds-color-text-muted);
        cursor: pointer;
      }
      .close:hover {
        background: var(--tone-border);
        color: var(--ds-color-text);
      }
      .close svg {
        width: 1rem;
        height: 1rem;
      }

      @media (forced-colors: active) {
        .alert {
          border-color: CanvasText;
        }
        .close {
          color: ButtonText;
        }
      }
    `,
  ]
}

declare global {
  interface HTMLElementTagNameMap {
    'ds-alert': DsAlert
  }
}
