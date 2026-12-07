'use server'

// The forms' Server Actions. The forms call them with `<form action={…}>` through
// useActionState; the design-system fields are in the FormData like native inputs.
// The Vite app has the same functions, running in the browser.
import { redirect } from 'next/navigation'
import {
  createAccountStep,
  newPasswordStep,
  signInStep,
  verifyCodeStep,
  type CreateAccountState,
  type NewPasswordState,
  type ResendState,
  type SignInState,
  type TwoFactorState,
} from './logic'
import { routes } from './routes'

/** A short pause, so the buttons' loading state shows. */
const slowDown = () => new Promise((resolve) => setTimeout(resolve, 300))

export async function signIn(previous: SignInState, data: FormData) {
  await slowDown()
  const { state, done } = signInStep(previous, data)
  if (done) redirect(routes.twoFactor)
  return state
}

export async function signInWithProvider(_previous: null, data: FormData): Promise<null> {
  await slowDown()
  // A real app would send the user to Google or Microsoft here.
  console.info('Sign in with', data.get('provider'))
  redirect(routes.twoFactor)
}

export async function verifyCode(_previous: TwoFactorState, data: FormData) {
  await slowDown()
  const { state, done } = verifyCodeStep(data)
  if (done) redirect(routes.done)
  return state
}

export async function resendCode(): Promise<ResendState> {
  await slowDown()
  return { sentAt: Date.now() }
}

export async function changePassword(previous: NewPasswordState, data: FormData) {
  await slowDown()
  return newPasswordStep(previous, data)
}

export async function createAccount(previous: CreateAccountState, data: FormData) {
  await slowDown()
  const { state, done } = createAccountStep(previous, data)
  if (done) redirect(routes.twoFactor)
  return state
}
