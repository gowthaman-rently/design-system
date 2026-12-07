import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import '../src/text-field.js'

/**
 * Label, hint and error around a native control the components don't cover, e.g. a
 * `<select>`. Classes from `tokens.css`, not a component: a `<label>` and
 * `aria-describedby` can't reach into or out of a component's shadow DOM. Link the hint and
 * error to the control yourself (`aria-describedby`), and set `aria-invalid="true"` while
 * there's an error. In React, the `Field` component does this.
 *
 * `ds-input` on an `<input>`, `<select>` or `<textarea>` makes it look like `ds-text-field`.
 */
const meta = {
  title: 'Components/Field',
  render: () => html``,
} satisfies Meta

export default meta
type Story = StoryObj

const states = html`
  <option value="">Choose a state</option>
  <option>California</option>
  <option>Texas</option>
  <option>Washington</option>
`

export const Select: Story = {
  render: () => html`
    <div class="ds-field" style="max-width: 20rem">
      <label class="ds-field__label" for="state">State</label>
      <select class="ds-input" id="state" name="state" aria-describedby="state-hint">
        ${states}
      </select>
      <p class="ds-field__hint" id="state-hint">Where the property is.</p>
    </div>
  `,
}

/** `ds-field__required` marks it required (hidden from screen readers, which hear `required`). */
export const RequiredWithError: Story = {
  render: () => html`
    <div class="ds-field" style="max-width: 20rem">
      <label class="ds-field__label" for="state-2"
        >State<span class="ds-field__required" aria-hidden="true"> *</span></label
      >
      <select class="ds-input" id="state-2" name="state" required aria-invalid="true" aria-describedby="state-2-error">
        ${states}
      </select>
      <p class="ds-field__error" id="state-2-error">Choose a state</p>
    </div>
  `,
}

export const Textarea: Story = {
  render: () => html`
    <div class="ds-field" style="max-width: 20rem">
      <label class="ds-field__label" for="notes">Notes</label>
      <textarea class="ds-input" id="notes" name="notes" rows="3" aria-describedby="notes-hint"></textarea>
      <p class="ds-field__hint" id="notes-hint">Optional.</p>
    </div>
  `,
}

/** Next to a `ds-text-field`: the same label, box, hint and error styles. */
export const NextToATextField: Story = {
  render: () => html`
    <div style="display: grid; gap: 1rem; max-width: 20rem">
      <ds-text-field label="City" hint="Where the property is."></ds-text-field>
      <div class="ds-field">
        <label class="ds-field__label" for="state-3">State</label>
        <select class="ds-input" id="state-3" name="state" aria-describedby="state-3-hint">
          ${states}
        </select>
        <p class="ds-field__hint" id="state-3-hint">Where the property is.</p>
      </div>
    </div>
  `,
}
