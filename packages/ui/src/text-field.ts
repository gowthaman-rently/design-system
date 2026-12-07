import { css, html, nothing } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { classMap } from 'lit/directives/class-map.js'
import { live } from 'lit/directives/live.js'
import { FormControlElement } from './form-control.js'
import { icons } from './icons.js'
import { baseStyles } from './styles.js'

export type TextFieldType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number'

/**
 * A labelled text input. It takes part in forms like a native `<input>`: `FormData`,
 * reset, constraint validation (`required`, `type`, `pattern`, `minlength`, …),
 * `setCustomValidity()`, and Enter submits the form.
 *
 * Validation messages from the browser appear after the user tries to submit, not on
 * blur, so the layout doesn't shift under the pointer. `error` is always shown.
 *
 * @fires ds-input - On every keystroke. `event.detail.value` is the new value. The native `input` event also reaches the host.
 * @fires ds-change - When the value is committed (blur or Enter). `event.detail.value` is the value.
 * @fires change - Native-style `change` event, at the same time as `ds-change`.
 * @slot prefix - Content inside the field, before the input, e.g. an icon.
 * @slot suffix - Content inside the field, after the input, e.g. a unit or a button.
 * @csspart base - Wrapper around everything.
 * @csspart label - The `<label>`.
 * @csspart control - The bordered box around the prefix, input and suffix.
 * @csspart input - The `<input>`.
 * @csspart password-toggle - The show/hide password button.
 * @csspart hint - The hint text.
 * @csspart error - The error message.
 */
@customElement('ds-text-field')
export class DsTextField extends FormControlElement {
  @property() label = ''
  @property() value = ''
  @property() type: TextFieldType = 'text'
  @property() placeholder = ''
  @property() autocomplete = ''
  /** Help text shown under the input. */
  @property() hint = ''
  @property({ type: Boolean, reflect: true, attribute: 'readonly' }) readOnly = false
  @property({ type: Number, attribute: 'maxlength' }) maxLength?: number
  @property({ type: Number, attribute: 'minlength' }) minLength?: number
  /** Regular expression the whole value must match, as on a native `<input>`. */
  @property() pattern?: string
  /** For `type="number"`. */
  @property() min?: string
  /** For `type="number"`. */
  @property() max?: string
  /** For `type="number"`. */
  @property() step?: string
  /** With `type="password"`: shows a button that reveals the password. */
  @property({ type: Boolean, attribute: 'password-toggle' }) passwordToggle = false
  /** Accessible name of the password button. It's a toggle button, so the name doesn't change. */
  @property({ attribute: 'password-toggle-label' }) passwordToggleLabel = 'Show password'

  // Global HTML attributes, forwarded to the input. The host keeps the native properties
  // (`inputMode`, `enterKeyHint`, `spellcheck`), which set these attributes.
  @property({ attribute: 'inputmode' }) private inputModeAttr?: string
  @property({ attribute: 'enterkeyhint' }) private enterKeyHintAttr?: string
  @property({ attribute: 'spellcheck' }) private spellcheckAttr?: string

  @state() private passwordVisible = false

  private _defaultValue?: string
  /** The user has typed since the field started or was reset. */
  private dirty = false
  private ownerForm: HTMLFormElement | null = null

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

  /** Same as `readOnly`. */
  get readonly() {
    return this.readOnly
  }
  set readonly(value: boolean) {
    this.readOnly = value
  }

  /** Browser callbacks for form-associated elements. */
  formAssociatedCallback(form: HTMLFormElement | null) {
    this.ownerForm?.removeEventListener('submit', this.hidePassword)
    this.ownerForm = form
    form?.addEventListener('submit', this.hidePassword)
  }
  formResetCallback() {
    this.value = this.defaultValue
    this.dirty = false
    this.touched = false
    this.passwordVisible = false
  }
  formStateRestoreCallback(state: string) {
    this.value = state
    this.dirty = true
  }

  protected syncFormValue() {
    this.internals.setFormValue(this.value)
  }

  protected syncInput(input: HTMLInputElement) {
    if (input.value !== this.value) input.value = this.value
  }

  private handleInput() {
    this.dirty = true
    this.value = this.input.value
    const detail = { value: this.value }
    this.dispatchEvent(new CustomEvent('ds-input', { detail, bubbles: true, composed: true }))
  }

  private handleChange() {
    const detail = { value: this.value }
    // The input's own `change` event doesn't leave the shadow root.
    this.dispatchEvent(new Event('change', { bubbles: true }))
    this.dispatchEvent(new CustomEvent('ds-change', { detail, bubbles: true, composed: true }))
  }

  private togglePassword() {
    this.passwordVisible = !this.passwordVisible
  }

  /** A shown password goes back to hidden when the form is submitted. */
  private hidePassword = () => {
    this.passwordVisible = false
  }

  private focusInput(event: MouseEvent) {
    // A click on the box's padding or on a non-interactive prefix/suffix (an icon, a unit)
    // focuses the input, like a click on a native input's padding.
    const path = event.composedPath()
    const clicked = path.slice(0, path.indexOf(event.currentTarget as EventTarget))
    const interactive = clicked.some(
      (node) => node instanceof Element && node.matches('a[href], button, input, select, textarea, [tabindex]'),
    )
    if (!interactive) this.input.focus()
  }

  render() {
    const errorMessage = this.errorMessage
    const isPassword = this.type === 'password'
    const showToggle = isPassword && this.passwordToggle
    const inputType = isPassword && this.passwordVisible ? 'text' : this.type
    const controlClasses = { control: true, invalid: !!errorMessage, disabled: this.disabled }
    return html`
      <div part="base" class="field">
        <label part="label" for="input">
          ${this.label}${this.required
            ? html`<span class="required" aria-hidden="true"> *</span>`
            : nothing}
        </label>
        <div part="control" class=${classMap(controlClasses)} @click=${this.focusInput}>
          <slot name="prefix"></slot>
          <input
            part="input"
            id="input"
            .value=${live(this.value)}
            type=${inputType}
            placeholder=${this.placeholder || nothing}
            autocomplete=${this.autocomplete || nothing}
            maxlength=${this.maxLength ?? nothing}
            minlength=${this.minLength ?? nothing}
            pattern=${this.pattern ?? nothing}
            min=${this.min ?? nothing}
            max=${this.max ?? nothing}
            step=${this.step ?? nothing}
            inputmode=${this.inputModeAttr ?? nothing}
            enterkeyhint=${this.enterKeyHintAttr ?? nothing}
            spellcheck=${this.spellcheckAttr ?? nothing}
            ?required=${this.required}
            ?disabled=${this.disabled}
            ?readonly=${this.readOnly}
            aria-invalid=${errorMessage ? 'true' : 'false'}
            aria-describedby="hint error"
            @input=${this.handleInput}
            @change=${this.handleChange}
            @keydown=${this.submitOnEnter}
          />
          <slot name="suffix"></slot>
          ${showToggle
            ? html`<button
                part="password-toggle"
                class="toggle"
                type="button"
                aria-label=${this.passwordToggleLabel}
                aria-pressed=${this.passwordVisible ? 'true' : 'false'}
                aria-controls="input"
                ?disabled=${this.disabled}
                @click=${this.togglePassword}
              >
                ${this.passwordVisible ? icons['eye-off'] : icons.eye}
              </button>`
            : nothing}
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
        display: flex;
        align-items: center;
        gap: var(--ds-space-2);
        height: var(--ds-control-height-md);
        padding-inline: var(--ds-space-3);
        border: 1px solid var(--ds-color-border-strong);
        border-radius: var(--ds-radius-md);
        background: var(--ds-color-surface);
        color: var(--ds-color-text-muted);
        cursor: text;
      }
      .control:focus-within {
        border-color: var(--ds-color-focus-ring);
      }
      .control:has(input:focus-visible) {
        outline: 2px solid var(--ds-color-focus-ring);
        outline-offset: 0;
      }
      .control.invalid {
        border-color: var(--ds-color-danger-text);
      }
      .control.disabled {
        cursor: not-allowed;
        opacity: 0.5;
      }

      ::slotted(*) {
        flex: none;
      }

      input {
        flex: 1;
        min-width: 0;
        height: 100%;
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--ds-color-text);
        font: inherit;
        font-size: var(--ds-font-size-md);
      }
      input::placeholder {
        color: var(--ds-color-text-muted);
      }
      input:focus-visible {
        outline: none;
      }
      input:disabled {
        cursor: not-allowed;
      }

      .toggle {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        width: var(--ds-control-height-sm);
        height: var(--ds-control-height-sm);
        margin-inline-end: calc(-1 * var(--ds-space-2));
        padding: 0;
        border: 0;
        border-radius: var(--ds-radius-sm);
        background: transparent;
        color: inherit;
        cursor: pointer;
      }
      .toggle:hover:enabled {
        background: var(--ds-color-surface-raised);
        color: var(--ds-color-text);
      }
      .toggle:disabled {
        cursor: not-allowed;
      }
      .toggle svg {
        width: 1.25rem;
        height: 1.25rem;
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
        .toggle {
          color: ButtonText;
        }
      }
    `,
  ]
}

declare global {
  interface HTMLElementTagNameMap {
    'ds-text-field': DsTextField
  }
}
