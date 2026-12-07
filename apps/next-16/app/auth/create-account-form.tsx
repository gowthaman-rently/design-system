'use client'

// Create an account. `noValidate`: the server checks everything and sends every problem back
// at once, for the error summary. Shows Field (a native <select>), checkboxes with links in
// their labels, and a checklist that appears when the password field gets focus.
// Same file in both apps.
import { useActionState } from 'react'
import { Button, Checkbox, Field, PasswordChecklist, TextField } from '@gowthaman-rently/design-system-lit/react'
import { createAccount } from './actions'
import { createAccountStart, errorFor, passwordRules, usStates } from './logic'
import { Errors } from './shared'

export function CreateAccountForm() {
  const [state, formAction, pending] = useActionState(createAccount, createAccountStart)
  const { values, errors } = state

  return (
    <>
      <Errors errors={errors} attempt={state.attempt} />
      <form action={formAction} className="auth-stack" noValidate>
        {/* React resets the form after the action; the default* props keep what the user entered. */}
        <TextField
          id="ca-name"
          name="name"
          label="Full name"
          autocomplete="name"
          required
          defaultValue={values.name}
          error={errorFor(errors, 'ca-name')}
        />
        <TextField
          id="ca-email"
          name="email"
          type="email"
          label="Email"
          autocomplete="email"
          required
          defaultValue={values.email}
          error={errorFor(errors, 'ca-email')}
        />
        <Field label="State" hint="Where you live." error={errorFor(errors, 'ca-state')} required>
          {/*
            React resets the form after the action, and a <select> goes back to its default
            option, but React doesn't update the default when defaultValue changes. A new key
            mounts a new <select>, with the new default.
          */}
          <select key={state.attempt} id="ca-state" name="state" className="ds-input" defaultValue={values.state}>
            <option value="">Choose a state</option>
            {usStates.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </Field>
        <TextField
          id="ca-password"
          name="password"
          type="password"
          label="Password"
          autocomplete="new-password"
          passwordToggle
          required
          error={errorFor(errors, 'ca-password')}
        />
        <PasswordChecklist for="ca-password" showOnFocus>
          <ul>
            {passwordRules.map((rule) => (
              <li key={rule.pattern} data-pattern={rule.pattern}>
                {rule.text}
              </li>
            ))}
          </ul>
        </PasswordChecklist>
        <Checkbox name="sms_consent" defaultChecked={values.smsConsent}>
          Text me account alerts. Message and data rates may apply.
        </Checkbox>
        <Checkbox id="ca-terms" name="terms" required defaultChecked={values.terms} error={errorFor(errors, 'ca-terms')}>
          I agree to the{' '}
          <a className="ds-link ds-link--inline" href="#terms" target="_blank" rel="noopener noreferrer">
            Terms of Service
          </a>{' '}
          and{' '}
          <a className="ds-link ds-link--inline" href="#privacy" target="_blank" rel="noopener noreferrer">
            Privacy Policy
          </a>
        </Checkbox>
        <Button type="submit" fullWidth loading={pending}>
          Create account
        </Button>
      </form>
    </>
  )
}
