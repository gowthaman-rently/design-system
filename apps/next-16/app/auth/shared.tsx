// Pieces every auth page uses. No hooks, so the Next.js app can render them on the server.
// This file is the same in both apps.
import { ErrorSummary, LegalFooter } from '@gowthaman-rently/design-system-lit/react'
import type { FieldError } from './logic'
import './auth.css'

/** A placeholder logo. It follows the theme. */
export function Logo() {
  return (
    <svg slot="logo" viewBox="0 0 120 32" width="120" height="32" role="img" aria-label="Acme">
      <rect width="32" height="32" rx="8" fill="var(--ds-color-primary)" />
      <path d="M10 22l6-12 6 12" fill="none" stroke="var(--ds-color-on-primary)" strokeWidth="3" strokeLinejoin="round" />
      <text x="40" y="23" fill="currentColor" fontFamily="system-ui, sans-serif" fontSize="18" fontWeight="700">
        Acme
      </text>
    </svg>
  )
}

export function Footer() {
  return <LegalFooter slot="footer" privacyHref="#privacy" termsHref="#terms" target="_blank" />
}

/**
 * The error summary after a failed submit: one link per error, to its field. A new `key`
 * for each attempt mounts a new summary, which takes focus again.
 */
export function Errors({ errors, attempt }: { errors: FieldError[]; attempt: number }) {
  if (!errors.length) return null
  return (
    <ErrorSummary key={attempt}>
      <ul>
        {errors.map((error) => (
          <li key={`${error.field}:${error.message}`}>
            <a href={`#${error.field}`}>{error.message}</a>
          </li>
        ))}
      </ul>
    </ErrorSummary>
  )
}
