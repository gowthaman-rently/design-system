'use client'

import * as React from 'react'

/** Props `Field` sets on its control. */
interface ControlProps {
  id?: string
  required?: boolean
  'aria-describedby'?: string
  'aria-invalid'?: React.AriaAttributes['aria-invalid']
}

export interface FieldProps {
  /** The label. */
  label: React.ReactNode
  /** Help text under the control. */
  hint?: React.ReactNode
  /** Error message. While it's set, the control is marked invalid. */
  error?: React.ReactNode
  /** Shows a required marker, and sets `required` on the control. */
  required?: boolean
  /** Class names for the wrapper, after `ds-field`. */
  className?: string
  /** One native control: `<select>`, `<input>` or `<textarea>`. Give it `className="ds-input"` to match `TextField`. */
  children: React.ReactElement<ControlProps>
}

/**
 * Label, hint and error around a native control the components don't cover, e.g. a
 * `<select>`. It links them: `id` and `htmlFor`, `aria-describedby`, `aria-invalid`.
 *
 *   <Field label="State" error={errors.state} required>
 *     <select className="ds-input" name="state">…</select>
 *   </Field>
 *
 * It renders the `ds-field` classes from tokens.css. For text, use `TextField`, which has
 * all of this built in.
 */
export function Field({ label, hint, error, required, className, children }: FieldProps) {
  const generatedId = React.useId()
  const control = React.Children.only(children)
  const id = control.props.id ?? `${generatedId}control`
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const hasError = error !== undefined && error !== null && error !== false && error !== ''
  const describedBy = [control.props['aria-describedby'], hint ? hintId : '', hasError ? errorId : '']
    .filter(Boolean)
    .join(' ')

  return React.createElement(
    'div',
    { className: className ? `ds-field ${className}` : 'ds-field' },
    React.createElement(
      'label',
      { className: 'ds-field__label', htmlFor: id },
      label,
      required ? React.createElement('span', { className: 'ds-field__required', 'aria-hidden': true }, ' *') : null,
    ),
    React.cloneElement(control, {
      id,
      required: required || control.props.required,
      'aria-describedby': describedBy || undefined,
      'aria-invalid': hasError ? true : control.props['aria-invalid'],
    }),
    hint ? React.createElement('p', { className: 'ds-field__hint', id: hintId }, hint) : null,
    // Always rendered, so screen readers announce an error when it appears.
    React.createElement('p', { className: 'ds-field__error', id: errorId, 'aria-live': 'polite' }, hasError ? error : null),
  )
}
