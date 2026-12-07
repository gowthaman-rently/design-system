import { Listen, Prop, State, Watch } from '@stencil/core'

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
export function somethingElseHasFocus() {
  const active = document.activeElement
  return !!active && active !== document.body && active.checkVisibility?.() !== false
}

/**
 * The validation API every field has, like a native `<input>`'s. Stencil's generated element
 * types only list `@Prop`s and `@Method`s, so the package's element types add these.
 */
export interface FormControlApi {
  readonly form: HTMLFormElement | null
  readonly validity: ValidityState
  readonly validationMessage: string
  readonly willValidate: boolean
  checkValidity(): boolean
  reportValidity(): boolean
  /**
   * Like `HTMLInputElement.setCustomValidity()`: a non-empty message makes the field
   * invalid, so the form won't submit. The message shows after a submit attempt.
   * Pass `''` to make the field valid again.
   */
  setCustomValidity(message: string): void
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
 *
 * A component that extends it must be `formAssociated`, and declare `el` with `@Element()`
 * and `internals` with `@AttachInternals()`: Stencil only wires those on the component class.
 * Its `componentDidLoad` and `componentDidRender`, if it has them, must call `super`'s.
 */
export abstract class FormControlElement implements FormControlApi {
  abstract el: HTMLElement
  abstract internals: ElementInternals

  /** Form field name. Reflected, because forms read the `name` attribute. */
  @Prop({ reflect: true }) name?: string
  /**
   * Error message, always shown, e.g. from the server. The field is marked invalid
   * (`aria-invalid`), but the form can still be submitted: use `setCustomValidity()` to block it.
   */
  @Prop() error = ''
  @Prop({ reflect: true }) required = false
  @Prop({ reflect: true, mutable: true }) disabled = false
  /**
   * Don't show validation messages from the browser or `setCustomValidity()` under the
   * field (the field is still invalid). Use it when you show your own messages; `error` is
   * still shown.
   */
  @Prop({ attribute: 'hide-validation-message' }) hideValidationMessage = false

  /** Validation messages show once the user has tried to submit the form. */
  @State() touched = false
  @State() customValidity = ''

  /** The native `<input>` in the shadow root. Set it with `ref` in `render()`. */
  protected input?: HTMLInputElement
  private hasRendered = false

  /** Fired by the browser when a form submit finds this field invalid. */
  @Listen('invalid')
  handleInvalid() {
    this.touched = true
  }

  get form() {
    return this.internals.form
  }
  get validity() {
    return this.internals.validity
  }
  get validationMessage() {
    return this.internals.validationMessage
  }
  get willValidate() {
    return this.internals.willValidate
  }
  checkValidity() {
    return this.internals.checkValidity()
  }
  reportValidity() {
    this.touched = true
    return this.internals.reportValidity()
  }
  setCustomValidity(message: string) {
    this.customValidity = message
    this.sync()
  }

  /** Called by the browser when an ancestor `<fieldset disabled>` changes. */
  formDisabledCallback(disabled: boolean) {
    this.disabled = disabled
  }

  // A native input's form value and validity change as soon as its value does, so code
  // like `field.value = '42'; form.requestSubmit()`, or a `ds-complete` listener that
  // submits the form, must not wait for the next render. Components watch their own
  // validity-affecting props too, and call `sync()`.
  @Watch('value')
  @Watch('required')
  @Watch('disabled')
  @Watch('error')
  syncOnChange() {
    this.sync()
  }

  componentDidLoad() {
    this.hasRendered = true
    this.sync()
    // The browser applies `autofocus` when the tag is parsed. If this script loads later, the
    // input doesn't exist yet, so focus it now, unless the user has focused something else.
    if (this.el.hasAttribute('autofocus') && !somethingElseHasFocus()) this.input?.focus()
  }

  componentDidRender() {
    this.sync()
  }

  /** Sets the value the form submits, with `this.internals.setFormValue()`. */
  protected abstract syncFormValue(): void

  /**
   * Copies state the input's validity depends on (its value, `checked`, constraints such as
   * `required`) from the field, so the validity is right before the next render.
   */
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

  /** Call from the input's `keydown`: Enter submits the form, as in a native input. */
  protected submitOnEnter = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || event.isComposing) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    // Wait until the event has finished, so listeners can cancel it with preventDefault().
    setTimeout(() => {
      const form = this.internals.form
      if (form && !event.defaultPrevented) submitImplicitly(form)
    })
  }

  protected sync() {
    // Before the first render, componentDidLoad() does this.
    if (!this.hasRendered || !this.input) return
    this.syncFormValue()
    const input = this.input
    this.syncInput(input)
    // Not `error`: it's shown, but doesn't block submitting (see the class comment).
    if (this.disabled) {
      // A disabled field is barred from validation, and its input's flags can be set with an
      // empty message, which setValidity() rejects. Watching `disabled` syncs again on enable.
      this.internals.setValidity({})
    } else if (this.customValidity) {
      this.internals.setValidity({ customError: true }, this.customValidity, input)
    } else {
      this.internals.setValidity(...this.ownValidity(input), input)
    }
  }
}
