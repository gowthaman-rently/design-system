import type { Metadata } from 'next'
import { NewPasswordPage } from '../pages'

export const metadata: Metadata = { title: 'Choose a new password' }

export default function Page() {
  return <NewPasswordPage />
}
