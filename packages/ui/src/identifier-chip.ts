import { LitElement, css, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { icons } from './icons.js'
import { baseStyles } from './styles.js'

/**
 * The email address (or other identifier) the user entered in an earlier step, with a
 * pencil button to go back and change it, e.g. on the password step of a sign-in. Long
 * values are shortened with "…" to fit; screen readers still read all of it.
 *
 * With `href`, the pencil is a link to the earlier step. Without it, it's a button that
 * fires `ds-edit`.
 *
 * @fires ds-edit - When the pencil button is clicked (only without `href`).
 * @slot - The identifier, e.g. `ada@example.com`.
 * @csspart base - The chip.
 * @csspart value - Wrapper around the identifier.
 * @csspart edit - The pencil link or button.
 */
@customElement('ds-identifier-chip')
export class DsIdentifierChip extends LitElement {
  /** URL of the step where the identifier is entered. */
  @property() href = ''
  /** Accessible name of the pencil. Translate it for other languages. */
  @property({ attribute: 'edit-label' }) editLabel = 'Change'

  private handleEdit() {
    this.dispatchEvent(new CustomEvent('ds-edit', { bubbles: true, composed: true }))
  }

  render() {
    const edit = this.href
      ? html`<a part="edit" class="edit" href=${this.href} aria-label=${this.editLabel}>${icons.edit}</a>`
      : html`<button part="edit" class="edit" type="button" aria-label=${this.editLabel} @click=${this.handleEdit}>
          ${icons.edit}
        </button>`
    return html`
      <div part="base" class="chip">
        <span part="value" class="value"><slot></slot></span>
        ${edit}
      </div>
    `
  }

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .chip {
        display: inline-flex;
        align-items: center;
        gap: var(--ds-space-1);
        max-width: 100%;
        padding: var(--ds-space-1);
        padding-inline-start: var(--ds-space-3);
        border: 1px solid var(--ds-color-border);
        border-radius: 999px;
        background: var(--ds-color-surface-raised);
        color: var(--ds-color-text);
        font-size: var(--ds-font-size-sm);
        line-height: 1.5;
      }

      .value {
        overflow: hidden;
        min-width: 0;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .edit {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        width: 1.75rem;
        height: 1.75rem;
        padding: 0;
        border: 0;
        border-radius: 999px;
        background: transparent;
        color: var(--ds-color-text-muted);
        cursor: pointer;
      }
      .edit:hover {
        background: var(--ds-color-border);
        color: var(--ds-color-text);
      }
      .edit svg {
        width: 1rem;
        height: 1rem;
      }

      @media (forced-colors: active) {
        .chip {
          border-color: CanvasText;
        }
        .edit {
          color: LinkText;
        }
      }
    `,
  ]
}

declare global {
  interface HTMLElementTagNameMap {
    'ds-identifier-chip': DsIdentifierChip
  }
}
