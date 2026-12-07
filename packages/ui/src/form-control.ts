import { LitElement, type PropertyValues } from 'lit'
import { property, query, state } from 'lit/decorators.js'

/** Input types that stop Enter from submitting a form that has no submit button (HTML "implicit submission"). */
const BLOCKING_INPUT_TYPES = new Set([
  'text', 'search', 'tel', 'url', 'email', 'password', 'date', 'month', 'week', 'time', 'datetime-local', 'number',
])

/** This library's fields that count as text inputs for implicit submission. */
const BLOCKING_ELEMENTS = 'ds-text-field, ds-otp-field'

const isSubmitButton = (element: Element) =>
  (element as { type?: unknown }).type === 'submit' ||
  (element instanceof HTMLInputElement && element.type === 'image')

/** What Enter does in a native input: https://html.spec.whatwg.org/#implicit-submission */
function submitImplicitly(form: HTMLFormElement) {
  const elements = [...form.elements]
  const defaultButton = elements.find(isSubmitButton) as HTMLElement | undefined
  if (defaultButton) {
    // A disabled default button means "don't submit". A loading ds-button ignores the click.
    if (!defaultButton.matches(':disabled')) defaultButton.click()
    return
  }
  const blocking = elements.filter(
    (element) =>
      element.matches(BLOCKING_ELEMENTS) ||
      (element instanceof HTMLInputElement && BLOCKING_INPUT_TYPES.has(element.type)),
  )
  if (blocking.length <= 1) form.requestSubmit()
}

/**
 * Whether an element on the page has focus. Not one that's no longer shown: a client-side
 * router can hide the previous page instead of removing it (Next.js keeps it in a hidden
 * React `<Activity>`), and the browser only moves focus off a hidden element at the next frame.
 */
function somethingElseHasFocus() {
  const active = document.activeElement
  return !!active && active !== document.body && active.checkVisibility?.() !== false
}

/**
 * Base class for form fields built around one native `<input>` in their shadow root. The
 * field takes part in forms through `ElementInternals` and mirrors the input's validity,
 * so `required`, `pattern` and the like work as on the native input. It has the same
 * validation API as a native input: `validity`, `checkValidity()`, `setCustomValidity()`, …
 *
 * Validation messages appear after the user tries to submit, not on blur, so the layout
 * doesn't shift under the pointer. `error` is always shown.
 *
 * `error` is a message from you, typically the server's verdict on the last submit. It marks
 * the field invalid for screen readers and styles, but doesn't stop the form from being
 * submitted again: once the user has fixed the value, the next submit must reach the server,
 * which is the only one that can clear the message. To block submitting, use constraints
 * (`required`, `pattern`, …) or `setCustomValidity()`.
 */
export abstract class FormControlElement extends LitElement {
  static formAssociated = true
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true }

  /** Form field name. Reflected, because forms read the `name` attribute. */
  @property({ reflect: true }) name?: string
  /**
   * Error message, always shown, e.g. from the server. The field is marked invalid
   * (`aria-invalid`), but the form can still be submitted: use `setCustomValidity()` to block it.
   */
  @property() error = ''
  @property({ type: Boolean, reflect: true }) required = false
  @property({ type: Boolean, reflect: true }) disabled = false
  /**
   * Don't show validation messages from the browser or `setCustomValidity()` under the
   * field (the field is still invalid). Use it when you show your own messages; `error` is
   * still shown.
   */
  @property({ type: Boolean, attribute: 'hide-validation-message' }) hideValidationMessage = false

  /** Validation messages show once the user has tried to submit the form. */
  @state() protected touched = false
  @state() protected customValidity = ''

  @query('input') protected input!: HTMLInputElement

  protected readonly internals = this.attachInternals()

  constructor() {
    super()
    // Fired by the browser when a form submit finds this field invalid.
    this.addEventListener('invalid', () => (this.touched = true))
  }

  get form() {
    return this.internals.form
  }
  get validity() {
    this.flush()
    return this.internals.validity
  }
  get validationMessage() {
    this.flush()
    return this.internals.validationMessage
  }
  get willValidate() {
    return this.internals.willValidate
  }
  checkValidity() {
    this.flush()
    return this.internals.checkValidity()
  }
  reportValidity() {
    this.flush()
    this.touched = true
    return this.internals.reportValidity()
  }
  /**
   * Like `HTMLInputElement.setCustomValidity()`: a non-empty message makes the field
   * invalid, so the form won't submit. The message shows after a submit attempt.
   * Pass `''` to make the field valid again.
   */
  setCustomValidity(message: string) {
    this.customValidity = message
  }

  /** Called by the browser when an ancestor `<fieldset disabled>` changes. */
  formDisabledCallback(disabled: boolean) {
    this.disabled = disabled
  }

  override requestUpdate(...args: Parameters<LitElement['requestUpdate']>) {
    super.requestUpdate(...args)
    // A native input's form value and validity change as soon as its value does, so code
    // like `field.value = '42'; form.requestSubmit()`, or a `ds-complete` listener that
    // submits the form, must not wait for the next render.
    this.sync()
  }

  protected firstUpdated(_changed: PropertyValues) {
    // The browser applies `autofocus` when the tag is parsed. If this script loads later, the
    // input doesn't exist yet, so focus it now, unless the user has focused something else.
    if (this.hasAttribute('autofocus') && !somethingElseHasFocus()) this.input.focus()
  }

  protected updated(_changed: PropertyValues) {
    this.sync()
  }

  /** Sets the value the form submits, with `this.internals.setFormValue()`. */
  protected abstract syncFormValue(): void

  /** Copies state the input needs for its validity (its value, `checked`) from the field. */
  protected abstract syncInput(input: HTMLInputElement): void

  /** The field's validity before `setCustomValidity()`. By default, the input's. */
  protected ownValidity(input: HTMLInputElement): [ValidityStateFlags, string] {
    return [input.validity, input.validationMessage]
  }

  /** The message to show under the field. */
  protected get errorMessage() {
    if (this.error) return this.error
    if (!this.touched || this.hideValidationMessage) return ''
    return this.internals.validationMessage
  }

  /** Renders pending property changes now, so the validity reflects all of them. */
  protected flush() {
    if (this.hasUpdated && this.isUpdatePending) this.performUpdate()
  }

  /** Call from the input's `keydown`: Enter submits the form, as in a native input. */
  protected submitOnEnter(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.isComposing) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    // Wait until the event has finished, so listeners can cancel it with preventDefault().
    setTimeout(() => {
      const form = this.internals.form
      if (form && !event.defaultPrevented) submitImplicitly(form)
    })
  }

  private sync() {
    // Before the first render, updated() does this.
    if (!this.hasUpdated) return
    this.syncFormValue()
    const input = this.input
    this.syncInput(input)
    // Not `error`: it's shown, but doesn't block submitting (see the class comment).
    if (this.customValidity) {
      this.internals.setValidity({ customError: true }, this.customValidity, input)
    } else {
      this.internals.setValidity(...this.ownValidity(input), input)
    }
  }
}
