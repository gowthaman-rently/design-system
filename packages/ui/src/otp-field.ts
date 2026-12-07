import { css, html, nothing, type PropertyValues } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { classMap } from 'lit/directives/class-map.js'
import { live } from 'lit/directives/live.js'
import { FormControlElement } from './form-control.js'
import { baseStyles } from './styles.js'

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
 * @fires ds-input - When the value changes. `event.detail.value` is the new value. The native `input` event also reaches the host.
 * @fires ds-complete - When the user has entered all digits. `event.detail.value` is the code. Submit the form from here to skip the button.
 * @fires ds-change - When the field loses focus with a changed value. `event.detail.value` is the value.
 * @fires change - Native-style `change` event, at the same time as `ds-change`.
 * @csspart base - Wrapper around everything.
 * @csspart label - The `<label>`.
 * @csspart box - Each digit's box (not with `plain`).
 * @csspart input - The `<input>`: invisible, on top of the boxes, or the text box with `plain`.
 * @csspart hint - The hint text.
 * @csspart error - The error message.
 */
@customElement('ds-otp-field')
export class DsOtpField extends FormControlElement {
  @property() label = ''
  /** Digits only. Other characters are removed. */
  @property() value = ''
  /** Number of digits. */
  @property({ type: Number }) length = 6
  /** Help text shown under the boxes. */
  @property() hint = ''
  /** One ordinary text box instead of a box per digit. */
  @property({ type: Boolean, reflect: true }) plain = false
  /**
   * Message for a code shorter than `length`, shown after a submit attempt.
   * Defaults to "Enter all 6 digits." Translate it for other languages.
   */
  @property({ attribute: 'incomplete-message' }) incompleteMessage = ''

  @state() private focused = false

  private _defaultValue?: string
  /** The user has typed since the field started or was reset. */
  private dirty = false
  private valueOnFocus = ''

  connectedCallback() {
    super.connectedCallback()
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

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has('value') || changed.has('length')) this.value = this.clean(this.value)
  }

  protected syncFormValue() {
    this.internals.setFormValue(this.clean(this.value))
  }

  protected syncInput(input: HTMLInputElement) {
    if (input.value !== this.value) input.value = this.value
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
    const end = this.input.value.length
    this.input.setSelectionRange(end, end)
  }

  private handleInput() {
    this.dirty = true
    const value = this.clean(this.input.value)
    if (this.input.value !== value) this.input.value = value
    const changed = value !== this.value
    this.value = value
    const detail = { value }
    this.dispatchEvent(new CustomEvent('ds-input', { detail, bubbles: true, composed: true }))
    if (changed && value.length === this.length) {
      this.dispatchEvent(new CustomEvent('ds-complete', { detail, bubbles: true, composed: true }))
    }
  }

  /** A pasted code replaces the whole value, instead of being inserted at the caret. */
  private handlePaste(event: ClipboardEvent) {
    const digits = this.clean(event.clipboardData?.getData('text') ?? '')
    event.preventDefault()
    if (!digits) return
    this.input.value = digits
    const init = { bubbles: true, composed: true, inputType: 'insertFromPaste', data: digits }
    this.input.dispatchEvent(new InputEvent('input', init))
  }

  private handleKeydown(event: KeyboardEvent) {
    // The boxes can only show a caret at the end; a plain box shows the real caret.
    if (!this.plain && CARET_KEYS.has(event.key)) event.preventDefault()
    this.submitOnEnter(event)
  }

  private handleClick() {
    // Keep the caret at the end, unless the user selected the code (to replace it).
    if (!this.plain && this.input.selectionStart === this.input.selectionEnd) this.moveCaretToEnd()
  }

  private handleFocus() {
    this.focused = true
    this.valueOnFocus = this.value
    // After the browser has placed the caret where the pointer went down.
    requestAnimationFrame(() => {
      if (!this.plain && this.focused && this.input.selectionStart === this.input.selectionEnd) {
        this.moveCaretToEnd()
      }
    })
  }

  private handleBlur() {
    this.focused = false
    if (this.value === this.valueOnFocus) return
    const detail = { value: this.value }
    this.dispatchEvent(new Event('change', { bubbles: true }))
    this.dispatchEvent(new CustomEvent('ds-change', { detail, bubbles: true, composed: true }))
  }

  private renderBoxes(digits: string) {
    // The box the next digit goes into; the last one once the code is complete.
    const current = this.focused ? Math.min(digits.length, this.length - 1) : -1
    return html`<div class="boxes" aria-hidden="true">
      ${Array.from(
        { length: this.length },
        (_, i) => html`<div part="box" class=${classMap({ box: true, current: i === current })}>
          ${digits[i] ?? nothing}${i === current && i === digits.length ? html`<span class="caret"></span>` : nothing}
        </div>`,
      )}
    </div>`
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
    return html`
      <div part="base" class=${classMap(classes)}>
        <label part="label" for="input">
          ${this.label}${this.required
            ? html`<span class="required" aria-hidden="true"> *</span>`
            : nothing}
        </label>
        <div class="control">
          ${this.plain ? nothing : this.renderBoxes(digits)}
          <input
            part="input"
            id="input"
            type="text"
            .value=${live(digits)}
            inputmode="numeric"
            autocomplete="one-time-code"
            autocapitalize="off"
            autocorrect="off"
            spellcheck="false"
            ?required=${this.required}
            ?disabled=${this.disabled}
            aria-invalid=${errorMessage ? 'true' : 'false'}
            aria-describedby="hint error"
            @input=${this.handleInput}
            @paste=${this.handlePaste}
            @keydown=${this.handleKeydown}
            @click=${this.handleClick}
            @focus=${this.handleFocus}
            @blur=${this.handleBlur}
          />
        </div>
        ${this.hint ? html`<div part="hint" id="hint" class="hint">${this.hint}</div>` : nothing}
        <div part="error" id="error" class="error" aria-live="polite">${
          // Not '': after SSR hydration, Lit would write later text into a comment marker.
          errorMessage || nothing
        }</div>
      </div>
    `
  }

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .field {
        display: grid;
        justify-items: start;
        gap: var(--ds-space-1);
      }

      label {
        color: var(--ds-color-text);
        font-size: var(--ds-font-size-sm);
        font-weight: var(--ds-font-weight-medium);
      }
      .required {
        color: var(--ds-color-danger-text);
      }

      .control {
        position: relative;
        max-width: 100%;
      }
      .disabled .control {
        opacity: 0.5;
      }

      .boxes {
        display: grid;
        grid-auto-columns: minmax(0, 3rem);
        grid-auto-flow: column;
        gap: var(--ds-space-2);
      }

      .box {
        display: flex;
        align-items: center;
        justify-content: center;
        height: var(--ds-control-height-lg);
        border: 1px solid var(--ds-color-border-strong);
        border-radius: var(--ds-radius-md);
        background: var(--ds-color-surface);
        color: var(--ds-color-text);
        font-size: var(--ds-font-size-lg);
        font-variant-numeric: tabular-nums;
      }
      .invalid .box {
        border-color: var(--ds-color-danger-text);
      }
      .box.current {
        border-color: var(--ds-color-focus-ring);
        outline: 2px solid var(--ds-color-focus-ring);
        outline-offset: 0;
      }

      .caret {
        width: 1px;
        height: 1.25em;
        background: currentColor;
        animation: blink 1s step-end infinite;
      }
      @keyframes blink {
        50% {
          opacity: 0;
        }
      }

      input {
        font-family: inherit;
        /* 16px or more, or iOS zooms in on focus. */
        font-size: max(16px, 1em);
      }

      /*
       * The real input sits on top of the boxes and receives clicks, taps, typing, paste and
       * autofill. Its text, caret and selection are transparent; the boxes show them. Not
       * opacity: 0, which some password managers and autofill treat as hidden.
       */
      .boxed input {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        padding: 0;
        border: 0;
        background: transparent;
        color: transparent;
        caret-color: transparent;
        cursor: text;
      }
      .boxed input::selection {
        background: transparent;
      }
      .boxed input:focus-visible {
        outline: none;
      }
      input:disabled {
        cursor: not-allowed;
      }
      /* Browsers paint autofilled inputs; keep them see-through. */
      .boxed input:autofill {
        transition: background-color 0s 600000s;
      }

      /* Plain: one text box, like ds-text-field. */
      .plain {
        justify-items: stretch;
      }
      .plain input {
        width: 100%;
        height: var(--ds-control-height-md);
        padding-inline: var(--ds-space-3);
        border: 1px solid var(--ds-color-border-strong);
        border-radius: var(--ds-radius-md);
        background: var(--ds-color-surface);
        color: var(--ds-color-text);
        font-variant-numeric: tabular-nums;
        letter-spacing: 0.25em;
      }
      .plain input:focus-visible {
        border-color: var(--ds-color-focus-ring);
        outline: 2px solid var(--ds-color-focus-ring);
        outline-offset: 0;
      }
      .plain.invalid input {
        border-color: var(--ds-color-danger-text);
      }

      .hint {
        color: var(--ds-color-text-muted);
        font-size: var(--ds-font-size-sm);
      }
      .error {
        color: var(--ds-color-danger-text);
        font-size: var(--ds-font-size-sm);
      }

      @media (forced-colors: active) {
        .box.current {
          outline-color: Highlight;
        }
      }
    `,
  ]
}

declare global {
  interface HTMLElementTagNameMap {
    'ds-otp-field': DsOtpField
  }
}
