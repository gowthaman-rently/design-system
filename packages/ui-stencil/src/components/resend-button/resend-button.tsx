import { AttachInternals, Build, Component, Element, Event, type EventEmitter, Prop, State, Watch, h } from '@stencil/core'
import { ButtonBase, type ButtonVariant } from '../../utils/button-base'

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
 * @slot - The label.
 * @part base - The inner `<button>`.
 * @part label - Wrapper around the label and the time left.
 * @part countdown - The time left.
 */
@Component({
  tag: 'ds-resend-button',
  styleUrls: ['../../styles/base.css', '../../styles/button.css', 'resend-button.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class DsResendButton extends ButtonBase {
  @Element() el!: HTMLElement
  @AttachInternals() internals!: ElementInternals

  // Redeclared to change the default: link instead of the base's primary.
  @Prop() variant: ButtonVariant = 'link'

  /** Seconds to wait. */
  @Prop() seconds = 30
  /** Description while waiting, for screen readers. `{seconds}` is replaced with the time left. */
  @Prop({ attribute: 'waiting-description' }) waitingDescription = 'Available in {seconds} seconds'
  /** Announced when the countdown ends. Translate it for other languages. */
  @Prop({ attribute: 'ready-message' }) readyMessage = 'You can resend the code now.'

  /** Fires when the countdown ends. */
  @Event({ eventName: 'ds-ready', cancelable: false }) dsReady!: EventEmitter<void>

  @State() private announcement = ''
  @State() private _remaining = 0

  /** Seconds left; 0 when the button can be used. */
  get remaining(): number {
    return this._remaining
  }
  set remaining(value: number) {
    this._remaining = value
  }

  private endsAt = 0
  /** The `seconds` the running countdown started from. */
  private startedFrom = Number.NaN
  private timer?: ReturnType<typeof setInterval>

  connectedCallback() {
    this.restart()
  }

  disconnectedCallback() {
    clearInterval(this.timer)
  }

  componentWillLoad() {
    // Server rendering has no connectedCallback or timers: render the start of the countdown,
    // so the button isn't usable before the page's JavaScript takes over.
    if (Build.isServer) this._remaining = Math.max(0, Math.ceil(this.seconds))
  }

  /** Starts the countdown again, e.g. after sending a new code without reloading the page. */
  restart(seconds = this.seconds) {
    if (Build.isServer) return
    clearInterval(this.timer)
    this.announcement = ''
    this.startedFrom = seconds
    this.endsAt = Date.now() + Math.max(0, seconds) * 1000
    this.tick()
    // Ticks more often than once a second, so the display doesn't lag behind the clock.
    if (this.remaining > 0) this.timer = setInterval(this.tick, 250)
  }

  // A new `seconds` restarts the countdown, including one set right after connecting (React).
  @Watch('seconds')
  secondsChanged() {
    if (this.el.isConnected && this.seconds !== this.startedFrom) this.restart()
  }

  private tick = () => {
    const remaining = Math.max(0, Math.ceil((this.endsAt - Date.now()) / 1000))
    const wasWaiting = this.remaining > 0
    this.remaining = remaining
    if (remaining > 0) return
    clearInterval(this.timer)
    if (wasWaiting) {
      this.announcement = this.readyMessage
      this.dsReady.emit()
    }
  }

  protected get blocked() {
    return this.disabled || this.loading || this.remaining > 0
  }

  protected get describedBy() {
    return this.remaining > 0 ? 'waiting' : undefined
  }

  protected renderLabelSuffix() {
    return this.remaining > 0 ? (
      <span part="countdown" class="countdown" aria-hidden="true">
        {format(this.remaining)}
      </span>
    ) : null
  }

  protected renderAfter() {
    return [
      <span id="waiting" class="visually-hidden">
        {this.remaining > 0 ? this.waitingDescription.replace('{seconds}', String(this.remaining)) : null}
      </span>,
      <span class="visually-hidden" aria-live="polite">
        {this.announcement || null}
      </span>,
    ]
  }
}
