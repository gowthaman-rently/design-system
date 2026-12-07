import type { Metadata } from 'next'
import { CreateAccountPage } from '../pages'

export const metadata: Metadata = { title: 'Create your account' }

export default function Page() {
  return <CreateAccountPage />
}
