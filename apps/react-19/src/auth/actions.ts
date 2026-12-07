// The forms' actions. This app has no server, so they run in the browser after a short
// pause, as if they'd made a request. The Next.js app has the same functions as Server Actions.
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
import { navigate, routes } from './routes'

const request = () => new Promise((resolve) => setTimeout(resolve, 400))

export async function signIn(previous: SignInState, data: FormData) {
  await request()
  const { state, done } = signInStep(previous, data)
  if (done) navigate(routes.twoFactor)
  return state
}

export async function signInWithProvider(_previous: null, data: FormData) {
  await request()
  // A real app would send the user to Google or Microsoft here.
  console.info('Sign in with', data.get('provider'))
  navigate(routes.twoFactor)
  return null
}

export async function verifyCode(_previous: TwoFactorState, data: FormData) {
  await request()
  const { state, done } = verifyCodeStep(data)
  if (done) navigate(routes.done)
  return state
}

export async function resendCode(): Promise<ResendState> {
  await request()
  return { sentAt: Date.now() }
}

export async function changePassword(previous: NewPasswordState, data: FormData) {
  await request()
  return newPasswordStep(previous, data)
}

export async function createAccount(previous: CreateAccountState, data: FormData) {
  await request()
  const { state, done } = createAccountStep(previous, data)
  if (done) navigate(routes.twoFactor)
  return state
}
