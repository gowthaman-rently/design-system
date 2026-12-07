import { AttachInternals, Component, Element, Event, type EventEmitter, Prop, State, Watch, h } from '@stencil/core'
import { FormControlElement } from '../../utils/form-control'
import { icon } from '../../utils/icons'

export type TextFieldType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number'

/**
 * A labelled text input. It takes part in forms like a native `<input>`: `FormData`,
 * reset, constraint validation (`required`, `type`, `pattern`, `minlength`, …),
 * `setCustomValidity()`, and Enter submits the form.
 *
 * Validation messages from the browser appear after the user tries to submit, not on
 * blur, so the layout doesn't shift under the pointer. `error` is always shown.
 *
 * The native `input` event also reaches the host, and a native-style `change` event fires
 * at the same time as `ds-change`.
 *
 * @slot prefix - Content inside the field, before the input, e.g. an icon.
 * @slot suffix - Content inside the field, after the input, e.g. a unit or a button.
 * @part base - Wrapper around everything.
 * @part label - The `<label>`.
 * @part control - The bordered box around the prefix, input and suffix.
 * @part input - The `<input>`.
 * @part password-toggle - The show/hide password button.
 * @part hint - The hint text.
 * @part error - The error message.
 */
@Component({
  tag: 'ds-text-field',
  styleUrls: ['../../styles/base.css', 'text-field.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class DsTextField extends FormControlElement {
  @Element() el!: HTMLElement
  @AttachInternals() internals!: ElementInternals

  @Prop() label = ''
  @Prop({ mutable: true }) value = ''
  @Prop() type: TextFieldType = 'text'
  @Prop() placeholder = ''
  @Prop() autocomplete = ''
  /** Help text shown under the input. */
  @Prop() hint = ''
  @Prop({ reflect: true, attribute: 'readonly' }) readOnly = false
  @Prop({ attribute: 'maxlength' }) maxLength?: number
  @Prop({ attribute: 'minlength' }) minLength?: number
  /** Regular expression the whole value must match, as on a native `<input>`. */
  @Prop() pattern?: string
  /** For `type="number"`. */
  @Prop() min?: string
  /** For `type="number"`. */
  @Prop() max?: string
  /** For `type="number"`. */
  @Prop() step?: string
  /** With `type="password"`: shows a button that reveals the password. */
  @Prop({ attribute: 'password-toggle' }) passwordToggle = false
  /** Accessible name of the password button. It's a toggle button, so the name doesn't change. */
  @Prop({ attribute: 'password-toggle-label' }) passwordToggleLabel = 'Show password'

  // Global HTML attributes, forwarded to the input. The host keeps the native properties
  // (`inputMode`, `enterKeyHint`, `spellcheck`), which set these attributes.
  /** Forwarded to the input. Set it as an attribute: the `inputMode` property is the host's own. */
  @Prop({ attribute: 'inputmode' }) inputModeAttr?: string
  /** Forwarded to the input. Set it as an attribute: the `enterKeyHint` property is the host's own. */
  @Prop({ attribute: 'enterkeyhint' }) enterKeyHintAttr?: string
  /** Forwarded to the input. Set it as an attribute: the `spellcheck` property is the host's own. */
  @Prop({ attribute: 'spellcheck' }) spellcheckAttr?: string

  /** Fires on every keystroke. `event.detail.value` is the new value. */
  @Event({ eventName: 'ds-input', cancelable: false }) dsInput!: EventEmitter<{ value: string }>
  /** Fires when the value is committed (blur or Enter). `event.detail.value` is the value. */
  @Event({ eventName: 'ds-change', cancelable: false }) dsChange!: EventEmitter<{ value: string }>

  @State() passwordVisible = false

  private _defaultValue?: string
  /** The user has typed since the field started or was reset. */
  private dirty = false
  private ownerForm: HTMLFormElement | null = null

  componentWillLoad() {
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

  @Watch('type')
  @Watch('pattern')
  @Watch('minLength')
  @Watch('maxLength')
  @Watch('min')
  @Watch('max')
  @Watch('step')
  syncConstraints() {
    this.sync()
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
    // The constraints decide the validity: copy them now, not at the next render.
    input.required = this.required
    if (this.pattern === undefined) input.removeAttribute('pattern')
    else input.pattern = this.pattern
    for (const [name, value] of [
      ['minlength', this.minLength],
      ['maxlength', this.maxLength],
      ['min', this.min],
      ['max', this.max],
      ['step', this.step],
    ] as const) {
      if (value === undefined || value === null) input.removeAttribute(name)
      else input.setAttribute(name, String(value))
    }
    // Not while the password is shown as text: the input's type is `text` then.
    if (!(this.type === 'password' && this.passwordVisible)) input.type = this.type
  }

  private handleInput = () => {
    this.dirty = true
    this.value = this.input!.value
    this.dsInput.emit({ value: this.value })
  }

  private handleChange = () => {
    // The input's own `change` event doesn't leave the shadow root. (`window.Event`: the
    // `Event` import is Stencil's decorator.)
    this.el.dispatchEvent(new window.Event('change', { bubbles: true }))
    this.dsChange.emit({ value: this.value })
  }

  private togglePassword = () => {
    this.passwordVisible = !this.passwordVisible
  }

  /** A shown password goes back to hidden when the form is submitted. */
  private hidePassword = () => {
    this.passwordVisible = false
  }

  private focusInput = (event: MouseEvent) => {
    // A click on the box's padding or on a non-interactive prefix/suffix (an icon, a unit)
    // focuses the input, like a click on a native input's padding.
    const path = event.composedPath()
    const clicked = path.slice(0, path.indexOf(event.currentTarget as EventTarget))
    const interactive = clicked.some(
      (node) => node instanceof window.Element && node.matches('a[href], button, input, select, textarea, [tabindex]'),
    )
    if (!interactive) this.input?.focus()
  }

  render() {
    const errorMessage = this.errorMessage
    const isPassword = this.type === 'password'
    const showToggle = isPassword && this.passwordToggle
    const inputType = isPassword && this.passwordVisible ? 'text' : this.type
    const controlClasses = { control: true, invalid: !!errorMessage, disabled: this.disabled }
    return (
      <div part="base" class="field">
        <label part="label" htmlFor="input">
          {this.label}
          {this.required && (
            <span class="required" aria-hidden="true">
              {' *'}
            </span>
          )}
        </label>
        <div part="control" class={controlClasses} onClick={this.focusInput}>
          <slot name="prefix"></slot>
          <input
            part="input"
            id="input"
            ref={(input) => (this.input = input)}
            value={this.value}
            type={inputType}
            placeholder={this.placeholder || undefined}
            autocomplete={this.autocomplete || undefined}
            maxlength={this.maxLength}
            minlength={this.minLength}
            pattern={this.pattern}
            min={this.min}
            max={this.max}
            step={this.step}
            inputmode={this.inputModeAttr}
            enterkeyhint={this.enterKeyHintAttr}
            spellcheck={this.spellcheckAttr as unknown as boolean}
            required={this.required}
            disabled={this.disabled}
            readOnly={this.readOnly}
            aria-invalid={errorMessage ? 'true' : 'false'}
            aria-describedby="hint error"
            onInput={this.handleInput}
            onChange={this.handleChange}
            onKeyDown={this.submitOnEnter}
          />
          <slot name="suffix"></slot>
          {showToggle && (
            <button
              part="password-toggle"
              class="toggle"
              type="button"
              aria-label={this.passwordToggleLabel}
              aria-pressed={this.passwordVisible ? 'true' : 'false'}
              aria-controls="input"
              disabled={this.disabled}
              onClick={this.togglePassword}
            >
              {this.passwordVisible ? icon('eye-off') : icon('eye')}
            </button>
          )}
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
