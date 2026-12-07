import type { Metadata } from 'next'
import { TwoFactorPage } from '../pages'

export const metadata: Metadata = { title: 'Enter your code' }

// A Server Component: the card, logo and footer render on the server; the form is a client component.
export default function Page() {
  return <TwoFactorPage />
}
