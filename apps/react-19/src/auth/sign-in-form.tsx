'use client'

// Sign in: the email address, then the password. One component, because the heading and the
// whole card change between the steps. This file is the same in both apps.
import { useActionState, useState } from 'react'
import {
  Alert,
  AuthCard,
  Button,
  Checkbox,
  IdentifierChip,
  SsoButton,
  TextField,
} from '@gowthaman-rently/design-system-lit/react'
import { signIn, signInWithProvider } from './actions'
import { demo, errorFor, signInStart, type SignInState } from './logic'
import { routes } from './routes'
import { Errors, Footer, Logo } from './shared'

export function SignIn() {
  // "Change email" goes back to the email step without asking the server.
  const [editingEmail, setEditingEmail] = useState(false)
  const [state, formAction, pending] = useActionState(async (previous: SignInState, data: FormData) => {
    setEditingEmail(false)
    return signIn(previous, data)
  }, signInStart)
  const [, ssoAction, ssoPending] = useActionState(signInWithProvider, null)

  if (state.step === 'password' && !editingEmail) {
    return (
      <AuthCard heading="Enter your password">
        <Logo />
        {state.alert && <Alert variant="danger">{state.alert}</Alert>}
        <IdentifierChip editLabel="Change email address" onEdit={() => setEditingEmail(true)}>
          {state.email}
        </IdentifierChip>
        <form action={formAction} className="auth-stack">
          <input type="hidden" name="step" value="password" />
          {/* Tells password managers which account this password is for. */}
          <input type="email" name="email" autoComplete="username" value={state.email} readOnly hidden />
          <TextField
            id="password"
            name="password"
            type="password"
            label="Password"
            autocomplete="current-password"
            passwordToggle
            required
            autoFocus
          />
          <a className="ds-link auth-forgot" href={routes.newPassword}>
            Forgot password?
          </a>
          {/* React resets the form after the action; defaultChecked keeps the box as it was. */}
          <Checkbox name="remember_me" defaultChecked={state.rememberMe}>
            Remember me
          </Checkbox>
          <Button type="submit" fullWidth loading={pending}>
            Sign in
          </Button>
        </form>
        <p className="auth-demo">
          Demo: the password is <code>{demo.password}</code>.
        </p>
        <Footer />
      </AuthCard>
    )
  }

  return (
    <AuthCard heading="Sign in">
      <Logo />
      <Errors errors={state.errors} attempt={state.attempt} />
      <form action={formAction} className="auth-stack">
        <input type="hidden" name="step" value="email" />
        <TextField
          id="email"
          name="email"
          type="email"
          label="Email"
          autocomplete="username"
          required
          autoFocus
          defaultValue={state.email}
          error={errorFor(state.errors, 'email')}
        />
        <Button type="submit" fullWidth loading={pending}>
          Continue
        </Button>
      </form>
      <p className="auth-divider">or</p>
      <div className="auth-stack">
        {(['google', 'microsoft'] as const).map((provider) => (
          <form key={provider} action={ssoAction}>
            <input type="hidden" name="provider" value={provider} />
            <SsoButton provider={provider} type="submit" fullWidth loading={ssoPending}>
              Continue with {provider === 'google' ? 'Google' : 'Microsoft'}
            </SsoButton>
          </form>
        ))}
      </div>
      <p className="auth-note">
        No account?{' '}
        <a className="ds-link ds-link--inline" href={routes.createAccount}>
          Create one
        </a>
      </p>
      <p className="auth-demo">
        Demo: any email works except <code>{demo.unknownEmail}</code>.
      </p>
      <Footer />
    </AuthCard>
  )
}
