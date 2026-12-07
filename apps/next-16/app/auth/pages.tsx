// Whole pages. No hooks and no 'use client': in the Next.js app these are Server Components,
// which render the card, logo and footer on the server and leave the forms to client
// components. Same file in both apps.
import { Alert, AuthCard } from '@gowthaman-rently/design-system-lit/react'
import { CreateAccountForm } from './create-account-form'
import { demo } from './logic'
import { NewPasswordForm } from './new-password-form'
import { routes } from './routes'
import { Footer, Logo } from './shared'
import { TwoFactorForm } from './two-factor-form'

export function TwoFactorPage() {
  return (
    <AuthCard heading="Enter your code">
      <Logo />
      <TwoFactorForm />
      <p className="auth-note">
        Can&apos;t get a code?{' '}
        <a className="ds-link ds-link--muted" href="#support">
          Contact support
        </a>
      </p>
      <p className="auth-demo">
        Demo: the code is <code>{demo.code}</code>. It submits when you type the last digit.
      </p>
      <Footer />
    </AuthCard>
  )
}

export function NewPasswordPage() {
  return (
    <AuthCard heading="Choose a new password">
      <Logo />
      <NewPasswordForm />
      <Footer />
    </AuthCard>
  )
}

export function CreateAccountPage() {
  return (
    <AuthCard heading="Create your account">
      <Logo />
      <CreateAccountForm />
      <p className="auth-note">
        Already have an account?{' '}
        <a className="ds-link ds-link--inline" href={routes.signIn}>
          Sign in
        </a>
      </p>
      <p className="auth-demo">Demo: submit it empty to see the error summary.</p>
      <Footer />
    </AuthCard>
  )
}

export function DonePage() {
  return (
    <AuthCard heading="You're signed in">
      <Logo />
      <Alert variant="success">That&apos;s the end of the demo.</Alert>
      <a className="ds-link" href={routes.home}>
        Back to the showcase
      </a>
      <Footer />
    </AuthCard>
  )
}
