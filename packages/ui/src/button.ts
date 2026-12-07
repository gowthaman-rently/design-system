import { LitElement, css, html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { classMap } from 'lit/directives/class-map.js'
import { baseStyles } from './styles.js'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link'
export type ButtonSize = 'sm' | 'md' | 'lg'

/**
 * A button. Inside a `<form>`, `type="submit"` submits it and `type="reset"` resets it. A
 * button outside the form can submit it with the `form` attribute (the form's `id`), as
 * on a native button.
 *
 * `variant="link"` looks like a link, for actions such as "Forgot password?" that need a
 * button. `full-width` makes it as wide as its container.
 *
 * @slot - The label.
 * @slot prefix - Content before the label, e.g. an icon.
 * @slot suffix - Content after the label.
 * @csspart base - The inner `<button>`.
 * @csspart label - Wrapper around the label.
 * @csspart spinner - The loading spinner.
 */
@customElement('ds-button')
export class DsButton extends LitElement {
  static formAssociated = true
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true }

  @property() variant: ButtonVariant = 'primary'
  @property() size: ButtonSize = 'md'
  @property() type: 'button' | 'submit' | 'reset' = 'button'
  @property({ type: Boolean, reflect: true }) disabled = false
  /** Shows a spinner and ignores clicks, but stays focusable (unlike `disabled`). */
  @property({ type: Boolean, reflect: true }) loading = false
  /** As wide as its container, e.g. the main action of a form. */
  @property({ type: Boolean, reflect: true, attribute: 'full-width' }) fullWidth = false

  private readonly internals = this.attachInternals()

  constructor() {
    super()
    // Capture phase on the host: runs before any outside click listener (e.g. React's onClick).
    this.addEventListener('click', this.handleClick, { capture: true })
  }

  /** Called by the browser when an ancestor `<fieldset disabled>` changes. */
  formDisabledCallback(disabled: boolean) {
    this.disabled = disabled
  }

  /** Ignores clicks. Subclasses add their own reasons, e.g. a running countdown. */
  protected get blocked() {
    return this.disabled || this.loading
  }

  private handleClick = (event: MouseEvent) => {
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
    return nothing
  }
  /** Inside the label part, after the default slot. */
  protected renderLabelSuffix(): unknown {
    return nothing
  }
  /** `id` of an element in the shadow root that describes the inner button. */
  protected get describedBy(): string | undefined {
    return undefined
  }
  /** After the inner button, e.g. a live region. */
  protected renderAfter(): unknown {
    return nothing
  }

  render() {
    const classes = { button: true, [this.variant]: true, [this.size]: true }
    // Blocked but not disabled (loading, counting down): focusable, announced as unavailable.
    const ariaDisabled = this.blocked && !this.disabled
    return html`
      <button
        part="base"
        class=${classMap(classes)}
        type="button"
        ?disabled=${this.disabled}
        aria-disabled=${ariaDisabled ? 'true' : nothing}
        aria-busy=${this.loading ? 'true' : nothing}
        aria-describedby=${this.describedBy ?? nothing}
      >
        <slot name="prefix">${this.renderPrefix()}</slot>
        <span part="label" class="label"><slot></slot>${this.renderLabelSuffix()}</span>
        <slot name="suffix"></slot>
        ${this.loading
          ? html`<span part="spinner" class="spinner" aria-hidden="true"></span>`
          : nothing}
      </button>
      ${this.renderAfter()}
    `
  }

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-block;
      }
      :host([full-width]) {
        display: block;
      }

      .button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--ds-space-2);
        width: 100%;
        height: var(--ds-control-height-md);
        padding-inline: var(--ds-space-4);
        border: 1px solid transparent;
        border-radius: var(--ds-radius-md);
        font: inherit;
        font-size: var(--ds-font-size-md);
        font-weight: var(--ds-font-weight-medium);
        line-height: 1;
        white-space: nowrap;
        cursor: pointer;
        transition-property: background-color, border-color, color;
        transition-duration: var(--ds-duration);
        transition-timing-function: var(--ds-easing);
      }

      .sm {
        height: var(--ds-control-height-sm);
        padding-inline: var(--ds-space-3);
        font-size: var(--ds-font-size-sm);
      }
      .lg {
        height: var(--ds-control-height-lg);
        padding-inline: var(--ds-space-6);
        font-size: var(--ds-font-size-lg);
      }

      .primary {
        background: var(--ds-color-primary);
        color: var(--ds-color-on-primary);
      }
      .primary:hover:enabled {
        background: var(--ds-color-primary-hover);
      }
      .secondary {
        background: var(--ds-color-surface);
        color: var(--ds-color-text);
        border-color: var(--ds-color-border-strong);
      }
      .secondary:hover:enabled {
        background: var(--ds-color-surface-raised);
      }
      .ghost {
        background: transparent;
        color: var(--ds-color-primary);
      }
      .ghost:hover:enabled {
        background: var(--ds-color-primary-subtle);
      }
      .danger {
        background: var(--ds-color-danger);
        color: var(--ds-color-on-danger);
      }
      .danger:hover:enabled {
        background: var(--ds-color-danger-hover);
      }

      .link {
        height: auto;
        min-height: 1.5rem;
        padding-inline: 0;
        background: transparent;
        color: var(--ds-color-link);
        white-space: normal;
      }
      .link:hover:enabled:not([aria-disabled='true']) {
        color: var(--ds-color-link-hover);
        text-decoration: underline;
        text-underline-offset: 0.2em;
      }

      .button:disabled,
      .button[aria-disabled='true']:not([aria-busy='true']) {
        cursor: not-allowed;
        opacity: 0.5;
      }
      :host([loading]) .button {
        cursor: progress;
      }

      .spinner {
        width: 1em;
        height: 1em;
        border: 2px solid currentColor;
        border-inline-end-color: transparent;
        border-radius: 50%;
        animation: spin 0.7s linear infinite;
      }
      @keyframes spin {
        to {
          transform: rotate(1turn);
        }
      }

      @media (forced-colors: active) {
        .button {
          border-color: ButtonText;
        }
        .button:disabled {
          border-color: GrayText;
          color: GrayText;
        }
      }
    `,
  ]
}

declare global {
  interface HTMLElementTagNameMap {
    'ds-button': DsButton
  }
}
