import { Component, Event, type EventEmitter, Prop, h } from '@stencil/core'
import { icon } from '../../utils/icons'

/**
 * The email address (or other identifier) the user entered in an earlier step, with a
 * pencil button to go back and change it, e.g. on the password step of a sign-in. Long
 * values are shortened with "…" to fit; screen readers still read all of it.
 *
 * With `href`, the pencil is a link to the earlier step. Without it, it's a button that
 * fires `ds-edit`.
 *
 * @slot - The identifier, e.g. `ada@example.com`.
 * @part base - The chip.
 * @part value - Wrapper around the identifier.
 * @part edit - The pencil link or button.
 */
@Component({
  tag: 'ds-identifier-chip',
  styleUrls: ['../../styles/base.css', 'identifier-chip.css'],
  shadow: true,
})
export class DsIdentifierChip {
  /** URL of the step where the identifier is entered. */
  @Prop() href = ''
  /** Accessible name of the pencil. Translate it for other languages. */
  @Prop({ attribute: 'edit-label' }) editLabel = 'Change'

  /** Fires when the pencil button is clicked (only without `href`). */
  @Event({ eventName: 'ds-edit', cancelable: false }) dsEdit!: EventEmitter<void>

  private handleEdit = () => {
    this.dsEdit.emit()
  }

  render() {
    const edit = this.href ? (
      <a part="edit" class="edit" href={this.href} aria-label={this.editLabel}>
        {icon('edit')}
      </a>
    ) : (
      <button part="edit" class="edit" type="button" aria-label={this.editLabel} onClick={this.handleEdit}>
        {icon('edit')}
      </button>
    )
    return (
      <div part="base" class="chip">
        <span part="value" class="value">
          <slot></slot>
        </span>
        {edit}
      </div>
    )
  }
}
