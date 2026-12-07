import { AttachInternals, Component, Element, Event, type EventEmitter, Prop, Watch, h } from '@stencil/core'
import { FormControlElement } from '../../utils/form-control'

/** What a click inside the label shouldn't turn into a toggle, as with a native `<label>`. */
const INTERACTIVE = 'a[href], button, input, select, textarea, label, [tabindex]'

/**
 * A checkbox with a label. The label is the default slot, so it can contain links, e.g.
 * "I agree to the <a href="/terms">Terms</a>": a click on the link follows it and doesn't
 * toggle the box.
 *
 * It takes part in forms like a native checkbox: when checked, the form submits
 * `name=value` (`value` defaults to `on`); when unchecked, nothing. `required` means it
 * must be checked. The `checked` attribute is the initial state, which form reset restores
 * (`defaultChecked`).
 *
 * The native `input` event also reaches the host, and a native-style `change` event fires
 * at the same time as `ds-change`.
 *
 * @slot - The label.
 * @part base - Wrapper around everything.
 * @part control - The checkbox `<input>`.
 * @part label - Wrapper around the label.
 * @part hint - The hint text.
 * @part error - The error message.
 */
@Component({
  tag: 'ds-checkbox',
  styleUrls: ['../../styles/base.css', 'checkbox.css'],
  shadow: true,
  formAssociated: true,
})
export class DsCheckbox extends FormControlElement {
  @Element() el!: HTMLElement
  @AttachInternals() internals!: ElementInternals

  @Prop({ mutable: true }) checked = false
  /** Submitted with the form when checked, as on a native checkbox. */
  @Prop() value = 'on'
  /** Help text shown under the label. */
  @Prop() hint = ''

  /** When the user checks or unchecks it. `event.detail.checked` is the new state, `event.detail.value` the value. */
  @Event({ eventName: 'ds-change', cancelable: false }) dsChange!: EventEmitter<{ checked: boolean; value: string }>

  private _defaultChecked?: boolean
  /** The user has checked or unchecked it since it started or was reset. */
  private dirty = false

  /**
   * The state a form reset goes back to, like a native checkbox's `defaultChecked`. Until the
   * user clicks, setting it also sets `checked`. Defaults to the `checked` attribute. In React
   * 19, pass it from your action's state: React resets a form after its `action` runs.
   */
  get defaultChecked(): boolean {
    return this._defaultChecked ?? this.el.hasAttribute('checked')
  }
  set defaultChecked(value: boolean) {
    this._defaultChecked = value
    if (!this.dirty) this.checked = value
  }

  @Watch('checked')
  syncChecked() {
    this.sync()
  }

  /** Browser callbacks for form-associated elements. */
  formResetCallback() {
    this.checked = this.defaultChecked
    this.dirty = false
    this.touched = false
  }
  formStateRestoreCallback(state: string) {
    this.checked = state === 'checked'
    this.dirty = true
  }

  protected syncFormValue() {
    this.internals.setFormValue(this.checked ? this.value : null, this.checked ? 'checked' : '')
  }

  protected syncInput(input: HTMLInputElement) {
    input.checked = this.checked
    input.required = this.required
  }

  private handleChange = () => {
    this.dirty = true
    this.checked = this.input!.checked
    const detail = { checked: this.checked, value: this.value }
    // The input's own `change` event doesn't leave the shadow root. (`window.Event`: the
    // `Event` import is Stencil's decorator.)
    this.el.dispatchEvent(new window.Event('change', { bubbles: true }))
    this.dsChange.emit(detail)
  }

  /** A click on the label text toggles the box, like a native `<label>`, except on a link or control in it. */
  private handleRowClick = (event: MouseEvent) => {
    const path = event.composedPath()
    const clicked = path.slice(0, path.indexOf(event.currentTarget as EventTarget))
    const interactive = clicked.some((node) => node instanceof window.Element && node.matches(INTERACTIVE))
    if (!interactive && !this.disabled) this.input?.click()
  }

  render() {
    const errorMessage = this.errorMessage
    const classes = { field: true, invalid: !!errorMessage, disabled: this.disabled }
    return (
      <div part="base" class={classes}>
        <div class="row" onClick={this.handleRowClick}>
          <span class="box">
            <input
              part="control"
              id="input"
              ref={(input) => (this.input = input)}
              type="checkbox"
              checked={this.checked}
              required={this.required}
              disabled={this.disabled}
              aria-labelledby="label"
              aria-invalid={errorMessage ? 'true' : 'false'}
              aria-describedby="hint error"
              onChange={this.handleChange}
              onKeyDown={this.submitOnEnter}
            />
            <svg class="check" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
          </span>
          <span part="label" id="label" class="label">
            <slot></slot>
          </span>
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
