import type { Metadata } from 'next'
import { SignIn } from '../sign-in-form'

export const metadata: Metadata = { title: 'Sign in' }

// The whole card is a client component: its heading changes between the two steps.
export default function Page() {
  return <SignIn />
}
