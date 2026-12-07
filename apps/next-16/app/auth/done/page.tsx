import type { Metadata } from 'next'
import { DonePage } from '../pages'

export const metadata: Metadata = { title: "You're signed in" }

export default function Page() {
  return <DonePage />
}
