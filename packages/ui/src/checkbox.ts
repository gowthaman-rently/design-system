import { css, html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { classMap } from 'lit/directives/class-map.js'
import { live } from 'lit/directives/live.js'
import { FormControlElement } from './form-control.js'
import { baseStyles } from './styles.js'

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
 * @fires ds-change - When the user checks or unchecks it. `event.detail.checked` is the new state, `event.detail.value` the value.
 * @fires change - Native-style `change` event, at the same time as `ds-change`. The native `input` event also reaches the host.
 * @slot - The label.
 * @csspart base - Wrapper around everything.
 * @csspart control - The checkbox `<input>`.
 * @csspart label - Wrapper around the label.
 * @csspart hint - The hint text.
 * @csspart error - The error message.
 */
@customElement('ds-checkbox')
export class DsCheckbox extends FormControlElement {
  @property({ type: Boolean }) checked = false
  /** Submitted with the form when checked, as on a native checkbox. */
  @property() value = 'on'
  /** Help text shown under the label. */
  @property() hint = ''

  private _defaultChecked?: boolean
  /** The user has checked or unchecked it since it started or was reset. */
  private dirty = false

  /**
   * The state a form reset goes back to, like a native checkbox's `defaultChecked`. Until the
   * user clicks, setting it also sets `checked`. Defaults to the `checked` attribute. In
   * React 19, pass it from your action's state: React resets a form after its `action` runs.
   */
  get defaultChecked(): boolean {
    return this._defaultChecked ?? this.hasAttribute('checked')
  }
  set defaultChecked(value: boolean) {
    this._defaultChecked = value
    if (!this.dirty) this.checked = value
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
  }

  private handleChange() {
    this.dirty = true
    this.checked = this.input.checked
    const detail = { checked: this.checked, value: this.value }
    // The input's own `change` event doesn't leave the shadow root.
    this.dispatchEvent(new Event('change', { bubbles: true }))
    this.dispatchEvent(new CustomEvent('ds-change', { detail, bubbles: true, composed: true }))
  }

  /** A click on the label text toggles the box, like a native `<label>`, except on a link or control in it. */
  private handleRowClick(event: MouseEvent) {
    const path = event.composedPath()
    const clicked = path.slice(0, path.indexOf(event.currentTarget as EventTarget))
    const interactive = clicked.some((node) => node instanceof Element && node.matches(INTERACTIVE))
    if (!interactive && !this.disabled) this.input.click()
  }

  render() {
    const errorMessage = this.errorMessage
    const classes = { field: true, invalid: !!errorMessage, disabled: this.disabled }
    return html`
      <div part="base" class=${classMap(classes)}>
        <div class="row" @click=${this.handleRowClick}>
          <span class="box">
            <input
              part="control"
              id="input"
              type="checkbox"
              .checked=${live(this.checked)}
              ?required=${this.required}
              ?disabled=${this.disabled}
              aria-labelledby="label"
              aria-invalid=${errorMessage ? 'true' : 'false'}
              aria-describedby="hint error"
              @change=${this.handleChange}
              @keydown=${this.submitOnEnter}
            />
            <svg class="check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
          </span>
          <span part="label" id="label" class="label"><slot></slot></span>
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
        --box-size: 1.125rem;
        display: grid;
        gap: var(--ds-space-1);
        color: var(--ds-color-text);
        font-size: var(--ds-font-size-md);
        line-height: 1.5;
      }

      .row {
        display: flex;
        align-items: flex-start;
        gap: var(--ds-space-2);
        cursor: pointer;
      }
      .disabled .row {
        cursor: not-allowed;
        opacity: 0.5;
      }

      /* One line high, so the box stays centred on the label's first line. */
      .box {
        display: grid;
        flex: none;
        place-items: center;
        height: 1lh;
      }

      input,
      .check {
        grid-area: 1 / 1;
      }

      input {
        appearance: none;
        width: var(--box-size);
        height: var(--box-size);
        margin: 0;
        border: 1px solid var(--ds-color-border-strong);
        border-radius: var(--ds-radius-sm);
        background: var(--ds-color-surface);
        cursor: inherit;
        transition-property: background-color, border-color;
        transition-duration: var(--ds-duration);
        transition-timing-function: var(--ds-easing);
      }
      input:checked {
        border-color: var(--ds-color-primary);
        background: var(--ds-color-primary);
      }
      .invalid input:not(:checked) {
        border-color: var(--ds-color-danger-text);
      }

      .check {
        width: calc(var(--box-size) - 0.25rem);
        height: calc(var(--box-size) - 0.25rem);
        fill: none;
        stroke: var(--ds-color-on-primary);
        stroke-width: 2.5;
        stroke-linecap: round;
        stroke-linejoin: round;
        opacity: 0;
        pointer-events: none;
      }
      input:checked + .check {
        opacity: 1;
      }

      .hint,
      .error {
        padding-inline-start: calc(var(--box-size) + var(--ds-space-2));
        font-size: var(--ds-font-size-sm);
      }
      .hint {
        color: var(--ds-color-text-muted);
      }
      .error {
        color: var(--ds-color-danger-text);
      }

      @media (forced-colors: active) {
        input {
          border-color: CanvasText;
        }
        input:checked {
          border-color: Highlight;
          background: Highlight;
        }
        .check {
          stroke: HighlightText;
        }
      }
    `,
  ]
}

declare global {
  interface HTMLElementTagNameMap {
    'ds-checkbox': DsCheckbox
  }
}
