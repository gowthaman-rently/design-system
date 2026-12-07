import { Listen, Prop, h } from '@stencil/core'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link'
export type ButtonSize = 'sm' | 'md' | 'lg'

/**
 * What `ds-button`, `ds-sso-button` and `ds-resend-button` share: the props, form submit
 * and reset, and the markup. Each component adds its parts with the `render…` hooks, and
 * uses `src/styles/button.css`.
 *
 * A component that extends it must be `formAssociated`, and declare `el` with `@Element()`
 * and `internals` with `@AttachInternals()`: Stencil only wires those on the component class.
 */
export abstract class ButtonBase {
  abstract el: HTMLElement
  abstract internals: ElementInternals

  @Prop() variant: ButtonVariant = 'primary'
  @Prop() size: ButtonSize = 'md'
  /** `submit` and `reset` act on the button's form, like a native `<button>`. */
  @Prop() type: 'button' | 'submit' | 'reset' = 'button'
  @Prop({ reflect: true, mutable: true }) disabled = false
  /** Shows a spinner and ignores clicks, but stays focusable (unlike `disabled`). */
  @Prop({ reflect: true }) loading = false
  /** As wide as its container, e.g. the main action of a form. */
  @Prop({ reflect: true, attribute: 'full-width' }) fullWidth = false

  /** Called by the browser when an ancestor `<fieldset disabled>` changes. */
  formDisabledCallback(disabled: boolean) {
    this.disabled = disabled
  }

  /** Ignores clicks. Subclasses add their own reasons, e.g. a running countdown. */
  protected get blocked() {
    return this.disabled || this.loading
  }

  // Capture phase on the host: runs before any outside click listener (e.g. React's onClick).
  @Listen('click', { capture: true })
  handleClick(event: MouseEvent) {
    if (this.blocked) {
      event.preventDefault()
      event.stopImmediatePropagation()
      return
    }
    const form = this.internals.form
    if (form && this.type === 'submit') form.requestSubmit()
    if (form && this.type === 'reset') form.reset()
  }

  // Hooks for subclasses (ds-sso-button, ds-resend-button).
  /** Shown in the `prefix` slot when nothing is slotted there. */
  protected renderPrefix(): unknown {
    return null
  }
  /** Inside the label part, after the default slot. */
  protected renderLabelSuffix(): unknown {
    return null
  }
  /** `id` of an element in the shadow root that describes the inner button. */
  protected get describedBy(): string | undefined {
    return undefined
  }
  /** After the inner button, e.g. a live region. */
  protected renderAfter(): unknown {
    return null
  }

  render() {
    const classes = { button: true, [this.variant]: true, [this.size]: true }
    // Blocked but not disabled (loading, counting down): focusable, announced as unavailable.
    const ariaDisabled = this.blocked && !this.disabled
    return [
      <button
        part="base"
        class={classes}
        type="button"
        disabled={this.disabled}
        aria-disabled={ariaDisabled ? 'true' : undefined}
        aria-busy={this.loading ? 'true' : undefined}
        aria-describedby={this.describedBy}
      >
        <slot name="prefix">{this.renderPrefix()}</slot>
        <span part="label" class="label">
          <slot></slot>
          {this.renderLabelSuffix()}
        </span>
        <slot name="suffix"></slot>
        {this.loading && <span part="spinner" class="spinner" aria-hidden="true"></span>}
      </button>,
      this.renderAfter(),
    ]
  }
}
