import { css, html, isServer, nothing, type PropertyValues } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { DsButton } from './button.js'

const format = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

/**
 * A button that can't be used until a countdown ends, e.g. "Resend code". It's a
 * `ds-button` (`variant="link"` by default), so `type="submit"` submits its form.
 *
 * The countdown starts when the button is added to the page, and again when `seconds`
 * changes or `restart()` is called. While it runs, the button shows the time left
 * (`0:27`), ignores clicks and is announced as unavailable, but stays focusable. Screen
 * readers hear the time left as the button's description, and `ready-message` once, when
 * the countdown ends.
 *
 * @fires ds-ready - When the countdown ends.
 * @slot - The label.
 * @csspart base - The inner `<button>`.
 * @csspart label - Wrapper around the label and the time left.
 * @csspart countdown - The time left.
 */
@customElement('ds-resend-button')
export class DsResendButton extends DsButton {
  /** Seconds to wait. */
  @property({ type: Number }) seconds = 30
  /** Description while waiting, for screen readers. `{seconds}` is replaced with the time left. */
  @property({ attribute: 'waiting-description' }) waitingDescription = 'Available in {seconds} seconds'
  /** Announced when the countdown ends. Translate it for other languages. */
  @property({ attribute: 'ready-message' }) readyMessage = 'You can resend the code now.'

  /** Seconds left; 0 when the button can be used. */
  @state() remaining = 0
  @state() private announcement = ''

  private endsAt = 0
  /** The `seconds` the running countdown started from. */
  private startedFrom = Number.NaN
  private timer?: ReturnType<typeof setInterval>

  constructor() {
    super()
    this.variant = 'link'
  }

  connectedCallback() {
    super.connectedCallback()
    this.restart()
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    clearInterval(this.timer)
  }

  /** Starts the countdown again, e.g. after sending a new code without reloading the page. */
  restart(seconds = this.seconds) {
    clearInterval(this.timer)
    this.announcement = ''
    this.startedFrom = seconds
    this.endsAt = Date.now() + Math.max(0, seconds) * 1000
    this.tick()
    // Ticks more often than once a second, so the display doesn't lag behind the clock.
    if (this.remaining > 0) this.timer = setInterval(this.tick, 250)
  }

  protected willUpdate(changed: PropertyValues<this>) {
    // Server rendering has no connectedCallback or timers: render the start of the countdown,
    // so the button isn't usable before the page's JavaScript takes over.
    if (isServer) {
      this.remaining = Math.max(0, Math.ceil(this.seconds))
      return
    }
    // A new `seconds` restarts the countdown, including one set right after connecting (React).
    if (changed.has('seconds') && this.isConnected && this.seconds !== this.startedFrom) this.restart()
  }

  private tick = () => {
    const remaining = Math.max(0, Math.ceil((this.endsAt - Date.now()) / 1000))
    const wasWaiting = this.remaining > 0
    this.remaining = remaining
    if (remaining > 0) return
    clearInterval(this.timer)
    if (wasWaiting) {
      this.announcement = this.readyMessage
      this.dispatchEvent(new CustomEvent('ds-ready', { bubbles: true, composed: true }))
    }
  }

  protected get blocked() {
    return super.blocked || this.remaining > 0
  }

  protected get describedBy() {
    return this.remaining > 0 ? 'waiting' : undefined
  }

  protected renderLabelSuffix() {
    return this.remaining > 0
      ? html`<span part="countdown" class="countdown" aria-hidden="true">${format(this.remaining)}</span>`
      : nothing
  }

  protected renderAfter() {
    return html`
      <span id="waiting" class="visually-hidden">${
        this.remaining > 0 ? this.waitingDescription.replace('{seconds}', String(this.remaining)) : nothing
      }</span>
      <span class="visually-hidden" aria-live="polite">${this.announcement || nothing}</span>
    `
  }

  static styles = [
    ...DsButton.styles,
    css`
      .countdown {
        margin-inline-start: 0.5em;
        font-variant-numeric: tabular-nums;
      }
      .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `,
  ]
}

declare global {
  interface HTMLElementTagNameMap {
    'ds-resend-button': DsResendButton
  }
}
