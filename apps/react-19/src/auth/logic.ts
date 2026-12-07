// The demo's "backend": validation and fake accounts. Plain functions, so the same code runs
// in the browser (Vite app) and in Server Actions (Next.js app).
// This file is the same in both apps.

export const demo = {
  password: 'Password1',
  code: '123456',
  /** The one email address without an account. */
  unknownEmail: 'nobody@example.com',
}

/** Password rules. The checklist shows them as the user types; the server checks them again. */
export const passwordRules = [
  { pattern: '.{8,}', text: 'At least 8 characters' },
  { pattern: '[A-Z]', text: 'An uppercase letter' },
  { pattern: '[a-z]', text: 'A lowercase letter' },
  { pattern: '[0-9]', text: 'A number' },
]

const unmetRules = (password: string) => passwordRules.filter((rule) => !new RegExp(rule.pattern).test(password))

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

const text = (data: FormData, name: string) => String(data.get(name) ?? '').trim()

/** An error for one field: `field` is the field's `id`, which the error summary links to. */
export interface FieldError {
  field: string
  message: string
}

export const errorFor = (errors: FieldError[], field: string) => errors.find((error) => error.field === field)?.message ?? ''

// Sign in: email, then password.

export interface SignInState {
  step: 'email' | 'password'
  email: string
  rememberMe: boolean
  errors: FieldError[]
  /** A problem with the attempt as a whole, e.g. a wrong password. */
  alert: string
  /** Counts failed submits, so the error summary takes focus again each time. */
  attempt: number
}

export const signInStart: SignInState = {
  step: 'email',
  email: '',
  rememberMe: false,
  errors: [],
  alert: '',
  attempt: 0,
}

export function signInStep(previous: SignInState, data: FormData): { state: SignInState; done: boolean } {
  const email = text(data, 'email').toLowerCase()
  const failed = (changes: Partial<SignInState>) => ({
    state: { ...previous, email, errors: [], alert: '', attempt: previous.attempt + 1, ...changes },
    done: false,
  })

  if (data.get('step') === 'email') {
    if (!isEmail(email)) {
      return failed({ step: 'email', errors: [{ field: 'email', message: 'Enter an email address, like name@example.com' }] })
    }
    if (email === demo.unknownEmail) {
      return failed({ step: 'email', errors: [{ field: 'email', message: `There's no account for ${email}` }] })
    }
    return { state: { ...signInStart, step: 'password', email }, done: false }
  }

  const rememberMe = data.get('remember_me') === 'on'
  if (text(data, 'password') !== demo.password) {
    return failed({ step: 'password', rememberMe, alert: 'Invalid email or password.' })
  }
  return { state: { ...previous, errors: [], alert: '' }, done: true }
}

// Two-factor code.

export interface TwoFactorState {
  error: string
  trustDevice: boolean
}

export const twoFactorStart: TwoFactorState = { error: '', trustDevice: false }

export function verifyCodeStep(data: FormData): { state: TwoFactorState; done: boolean } {
  const trustDevice = data.get('trust_device') === 'on'
  if (text(data, 'code') !== demo.code) {
    return { state: { error: 'That code is incorrect or has expired. Try again.', trustDevice }, done: false }
  }
  return { state: { error: '', trustDevice }, done: true }
}

export interface ResendState {
  /** Changes each time a code is sent, so the "sent" message is shown again. */
  sentAt: number
}

// New password.

export interface NewPasswordState {
  errors: FieldError[]
  attempt: number
  done: boolean
}

export const newPasswordStart: NewPasswordState = { errors: [], attempt: 0, done: false }

export function newPasswordStep(previous: NewPasswordState, data: FormData): NewPasswordState {
  const password = String(data.get('password') ?? '')
  const confirmation = String(data.get('password_confirmation') ?? '')
  const errors: FieldError[] = unmetRules(password).map((rule) => ({
    field: 'new-password',
    message: `Password needs: ${rule.text.toLowerCase()}`,
  }))
  if (confirmation !== password) errors.push({ field: 'new-password-confirmation', message: "Passwords don't match" })
  return errors.length ? { errors, attempt: previous.attempt + 1, done: false } : { errors: [], attempt: 0, done: true }
}

// Create an account. The form doesn't validate in the browser (noValidate), so every problem
// comes back from the server at once, in the error summary.

export interface CreateAccountState {
  values: { name: string; email: string; state: string; smsConsent: boolean; terms: boolean }
  errors: FieldError[]
  attempt: number
}

export const createAccountStart: CreateAccountState = {
  values: { name: '', email: '', state: '', smsConsent: false, terms: false },
  errors: [],
  attempt: 0,
}

export const usStates = ['California', 'Florida', 'Georgia', 'Illinois', 'New York', 'Texas', 'Washington']

export function createAccountStep(
  previous: CreateAccountState,
  data: FormData,
): { state: CreateAccountState; done: boolean } {
  const values = {
    name: text(data, 'name'),
    email: text(data, 'email'),
    state: text(data, 'state'),
    smsConsent: data.get('sms_consent') === 'on',
    terms: data.get('terms') === 'on',
  }
  const password = String(data.get('password') ?? '')
  const errors: FieldError[] = []
  if (!values.name) errors.push({ field: 'ca-name', message: 'Enter your full name' })
  if (!isEmail(values.email)) errors.push({ field: 'ca-email', message: 'Enter an email address, like name@example.com' })
  if (!usStates.includes(values.state)) errors.push({ field: 'ca-state', message: 'Choose the state you live in' })
  if (!password) errors.push({ field: 'ca-password', message: 'Choose a password' })
  else if (unmetRules(password).length) errors.push({ field: 'ca-password', message: "Your password doesn't meet all the requirements" })
  if (!values.terms) errors.push({ field: 'ca-terms', message: 'Agree to the Terms of Service to create an account' })

  if (errors.length) return { state: { values, errors, attempt: previous.attempt + 1 }, done: false }
  return { state: { ...createAccountStart, values }, done: true }
}
