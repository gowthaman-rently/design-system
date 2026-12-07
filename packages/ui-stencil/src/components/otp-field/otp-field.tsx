import { AttachInternals, Component, Element, Event, type EventEmitter, Prop, State, Watch, h } from '@stencil/core'
import { FormControlElement } from '../../utils/form-control'

/** Keys that would move the caret off the end. The value is edited from the end only. */
const CARET_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'])

/**
 * A one-time code field: one box per digit. It's a single `<input>` underneath, with
 * `autocomplete="one-time-code"` and a number keypad on phones, so codes from text
 * messages autofill, pasting works ("123 456" and "Your code is 123456" become `123456`),
 * and screen readers announce one field.
 *
 * It takes part in forms like a native input. `required` means it can't be empty, and a
 * code shorter than `length` is invalid. Enter submits the form.
 *
 * `plain` shows one ordinary text box instead of a box per digit.
 *
 * The native `input` event also reaches the host, and a native-style `change` event fires
 * at the same time as `ds-change`.
 *
 * @part base - Wrapper around everything.
 * @part label - The `<label>`.
 * @part box - Each digit's box (not with `plain`).
 * @part input - The `<input>`: invisible, on top of the boxes, or the text box with `plain`.
 * @part hint - The hint text.
 * @part error - The error message.
 */
@Component({
  tag: 'ds-otp-field',
  styleUrls: ['../../styles/base.css', 'otp-field.css'],
  shadow: true,
  formAssociated: true,
})
export class DsOtpField extends FormControlElement {
  @Element() el!: HTMLElement
  @AttachInternals() internals!: ElementInternals

  @Prop() label = ''
  /** Digits only. Other characters are removed. */
  @Prop({ mutable: true }) value = ''
  /** Number of digits. */
  @Prop() length = 6
  /** Help text shown under the boxes. */
  @Prop() hint = ''
  /** One ordinary text box instead of a box per digit. */
  @Prop({ reflect: true }) plain = false
  /**
   * Message for a code shorter than `length`, shown after a submit attempt.
   * Defaults to "Enter all 6 digits." Translate it for other languages.
   */
  @Prop({ attribute: 'incomplete-message' }) incompleteMessage = ''

  /** When the value changes. `event.detail.value` is the new value. */
  @Event({ eventName: 'ds-input', cancelable: false }) dsInput!: EventEmitter<{ value: string }>
  /** When the user has entered all digits. `event.detail.value` is the code. Submit the form from here to skip the button. */
  @Event({ eventName: 'ds-complete', cancelable: false }) dsComplete!: EventEmitter<{ value: string }>
  /** When the field loses focus with a changed value. `event.detail.value` is the value. */
  @Event({ eventName: 'ds-change', cancelable: false }) dsChange!: EventEmitter<{ value: string }>

  @State() focused = false

  private _defaultValue?: string
  /** The user has typed since the field started or was reset. */
  private dirty = false
  private valueOnFocus = ''

  componentWillLoad() {
    this.value = this.clean(this.value)
    this._defaultValue ??= this.value
  }

  /**
   * The value a form reset goes back to, like a native input's `defaultValue`. Until the user
   * types, setting it also sets `value`. Defaults to the value the field starts with. In React
   * 19, pass it from your action's state to keep what the user typed: React resets a form
   * after its `action` runs.
   */
  get defaultValue(): string {
    return this._defaultValue ?? ''
  }
  set defaultValue(value: string) {
    this._defaultValue = value
    if (!this.dirty) this.value = value
  }

  /** The value is always digits only, at most `length` of them. */
  @Watch('value')
  @Watch('length')
  cleanValue() {
    const value = this.clean(this.value)
    if (value !== this.value) this.value = value
    this.sync()
  }

  @Watch('incompleteMessage')
  syncMessage() {
    this.sync()
  }

  /** Browser callbacks for form-associated elements. */
  formResetCallback() {
    this.value = this.defaultValue
    this.dirty = false
    this.touched = false
  }
  formStateRestoreCallback(state: string) {
    this.value = state
    this.dirty = true
  }

  protected syncFormValue() {
    this.internals.setFormValue(this.clean(this.value))
  }

  protected syncInput(input: HTMLInputElement) {
    if (input.value !== this.value) input.value = this.value
    input.required = this.required
  }

  protected ownValidity(input: HTMLInputElement): [ValidityStateFlags, string] {
    const length = this.clean(this.value).length
    if (length > 0 && length < this.length) {
      return [{ tooShort: true }, this.incompleteMessage || `Enter all ${this.length} digits.`]
    }
    return super.ownValidity(input)
  }

  private clean(value: string) {
    return String(value ?? '').replace(/\D/g, '').slice(0, this.length)
  }

  private moveCaretToEnd() {
    const input = this.input!
    const end = input.value.length
    input.setSelectionRange(end, end)
  }

  private handleInput = () => {
    const input = this.input!
    this.dirty = true
    const value = this.clean(input.value)
    if (input.value !== value) input.value = value
    const changed = value !== this.value
    this.value = value
    const detail = { value }
    this.dsInput.emit(detail)
    if (changed && value.length === this.length) this.dsComplete.emit(detail)
  }

  /** A pasted code replaces the whole value, instead of being inserted at the caret. */
  private handlePaste = (event: ClipboardEvent) => {
    const digits = this.clean(event.clipboardData?.getData('text') ?? '')
    event.preventDefault()
    if (!digits) return
    this.input!.value = digits
    const init = { bubbles: true, composed: true, inputType: 'insertFromPaste', data: digits }
    this.input!.dispatchEvent(new InputEvent('input', init))
  }

  private handleKeydown = (event: KeyboardEvent) => {
    // The boxes can only show a caret at the end; a plain box shows the real caret.
    if (!this.plain && CARET_KEYS.has(event.key)) event.preventDefault()
    this.submitOnEnter(event)
  }

  private handleClick = () => {
    // Keep the caret at the end, unless the user selected the code (to replace it).
    if (!this.plain && this.input!.selectionStart === this.input!.selectionEnd) this.moveCaretToEnd()
  }

  private handleFocus = () => {
    this.focused = true
    this.valueOnFocus = this.value
    // After the browser has placed the caret where the pointer went down.
    requestAnimationFrame(() => {
      if (!this.plain && this.focused && this.input!.selectionStart === this.input!.selectionEnd) {
        this.moveCaretToEnd()
      }
    })
  }

  private handleBlur = () => {
    this.focused = false
    if (this.value === this.valueOnFocus) return
    const detail = { value: this.value }
    // `window.Event`: the `Event` import is Stencil's decorator.
    this.el.dispatchEvent(new window.Event('change', { bubbles: true }))
    this.dsChange.emit(detail)
  }

  private renderBoxes(digits: string) {
    // The box the next digit goes into; the last one once the code is complete.
    const current = this.focused ? Math.min(digits.length, this.length - 1) : -1
    return (
      <div class="boxes" aria-hidden="true">
        {Array.from({ length: this.length }, (_, i) => (
          <div part="box" class={{ box: true, current: i === current }}>
            {digits[i]}
            {i === current && i === digits.length ? <span class="caret"></span> : null}
          </div>
        ))}
      </div>
    )
  }

  render() {
    const errorMessage = this.errorMessage
    const digits = this.value
    const classes = {
      field: true,
      boxed: !this.plain,
      plain: this.plain,
      invalid: !!errorMessage,
      disabled: this.disabled,
    }
    return (
      <div part="base" class={classes}>
        <label part="label" htmlFor="input">
          {this.label}
          {this.required ? (
            <span class="required" aria-hidden="true">
              {' *'}
            </span>
          ) : null}
        </label>
        <div class="control">
          {this.plain ? null : this.renderBoxes(digits)}
          <input
            part="input"
            id="input"
            ref={(input) => {
              this.input = input
              // Not a prop in JSX: the `autocorrect` property is a boolean, so "off" would turn it on.
              input?.setAttribute('autocorrect', 'off')
            }}
            type="text"
            value={digits}
            inputmode="numeric"
            autocomplete="one-time-code"
            autocapitalize="off"
            spellcheck={false}
            required={this.required}
            disabled={this.disabled}
            aria-invalid={errorMessage ? 'true' : 'false'}
            aria-describedby="hint error"
            onInput={this.handleInput}
            onPaste={this.handlePaste}
            onKeyDown={this.handleKeydown}
            onClick={this.handleClick}
            onFocus={this.handleFocus}
            onBlur={this.handleBlur}
          />
        </div>
        {this.hint && (
          <div part="hint" id="hint" class="hint">
            {this.hint}
          </div>
        )}
        <div part="error" id="error" class="error" aria-live="polite">
          {errorMessage}
        </div>
      </div>
    )
  }
}
