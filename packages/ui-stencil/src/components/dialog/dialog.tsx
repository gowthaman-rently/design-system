import { Build, Component, Element, Event, type EventEmitter, Prop, State, Watch, h } from '@stencil/core'

/**
 * A modal dialog built on the native `<dialog>`: it traps focus, closes on
 * Escape or a backdrop click, and returns focus to where it was.
 *
 * @slot - Body content.
 * @slot footer - Actions, e.g. buttons.
 * @part dialog - The native `<dialog>`.
 * @part header - Header with the title and close button.
 * @part title - The title (`<h2>`).
 * @part close-button - The close button.
 * @part body - Wrapper around the body slot.
 * @part footer - Wrapper around the footer slot.
 */
@Component({
  tag: 'ds-dialog',
  styleUrls: ['../../styles/base.css', 'dialog.css'],
  shadow: true,
})
export class DsDialog {
  @Element() el!: HTMLElement

  @Prop({ reflect: true, mutable: true }) open = false
  /** Title in the header; also the dialog's accessible name. */
  @Prop() label = ''
  /** Accessible name of the close button. Translate it for other languages. */
  @Prop({ attribute: 'close-label' }) closeLabel = 'Close'

  /** After the dialog closes, for any reason. Keep `open` in sync with it. */
  @Event({ eventName: 'ds-close', cancelable: false }) dsClose!: EventEmitter<void>

  @State() hasFooter = false

  private dialog?: HTMLDialogElement
  private footerSlot?: HTMLSlotElement

  componentDidLoad() {
    // With server-rendered HTML the slot is already filled before our slotchange
    // listener exists, so check once after the first render has finished.
    this.hasFooter = (this.footerSlot?.assignedElements().length ?? 0) > 0
    this.syncOpen()
  }

  @Watch('open')
  syncOpen() {
    const dialog = this.dialog
    // The server has no modal dialogs: it renders the closed `<dialog>` and the `open` attribute.
    if (!dialog || Build.isServer) return
    if (this.open && !dialog.open) dialog.showModal()
    if (!this.open && dialog.open) dialog.close()
  }

  /** The native dialog closed (Escape, close button, backdrop, or `open = false`). */
  private handleClose = () => {
    this.open = false
    this.dsClose.emit()
  }

  /** A click on the `<dialog>` itself, outside the panel, is a click on the backdrop. */
  private handleClick = (event: MouseEvent) => {
    if (event.target === this.dialog) this.dialog.close()
  }

  private handleFooterSlotChange = (event: Event) => {
    this.hasFooter = (event.target as HTMLSlotElement).assignedElements().length > 0
  }

  render() {
    return (
      <dialog
        part="dialog"
        aria-labelledby="title"
        onClose={this.handleClose}
        onClick={this.handleClick}
        ref={(el) => (this.dialog = el)}
      >
        <div class="panel">
          <header part="header">
            <h2 part="title" id="title">
              {this.label}
            </h2>
            <button part="close-button" class="close" type="button" aria-label={this.closeLabel} onClick={() => this.dialog?.close()}>
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
              </svg>
            </button>
          </header>
          <div part="body" class="body">
            <slot></slot>
          </div>
          <footer part="footer" hidden={!this.hasFooter}>
            <slot name="footer" onSlotchange={this.handleFooterSlotChange} ref={(el) => (this.footerSlot = el)}></slot>
          </footer>
        </div>
      </dialog>
    )
  }
}
