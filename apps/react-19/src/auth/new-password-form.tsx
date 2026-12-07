'use client'

// A new password, with the rules ticked off as the user types. The checklist also blocks the
// submit until the rules are met; the action checks them again. Same file in both apps.
import { useActionState } from 'react'
import { Alert, Button, PasswordChecklist, TextField } from '@gowthaman-rently/design-system-lit/react'
import { changePassword } from './actions'
import { errorFor, newPasswordStart, passwordRules } from './logic'
import { routes } from './routes'
import { Errors } from './shared'

export function NewPasswordForm() {
  const [state, formAction, pending] = useActionState(changePassword, newPasswordStart)

  if (state.done) {
    return (
      <>
        <Alert variant="success">Your password was changed.</Alert>
        <a className="ds-link" href={routes.signIn}>
          Sign in with your new password
        </a>
      </>
    )
  }

  return (
    <>
      <Errors errors={state.errors} attempt={state.attempt} />
      <form action={formAction} className="auth-stack">
        <TextField
          id="new-password"
          name="password"
          type="password"
          label="New password"
          autocomplete="new-password"
          passwordToggle
          required
          error={errorFor(state.errors, 'new-password')}
        />
        <PasswordChecklist for="new-password" confirm="new-password-confirmation">
          <ul>
            {passwordRules.map((rule) => (
              <li key={rule.pattern} data-pattern={rule.pattern}>
                {rule.text}
              </li>
            ))}
            <li data-match="">Passwords match</li>
          </ul>
        </PasswordChecklist>
        <TextField
          id="new-password-confirmation"
          name="password_confirmation"
          type="password"
          label="Confirm new password"
          autocomplete="new-password"
          required
          error={errorFor(state.errors, 'new-password-confirmation')}
        />
        <Button type="submit" fullWidth loading={pending}>
          Change password
        </Button>
      </form>
    </>
  )
}
