import { html } from 'lit'

/** A placeholder logo for the stories. It follows the theme (currentColor). */
export const logo = html`<svg slot="logo" viewBox="0 0 120 32" width="120" height="32" role="img" aria-label="Acme">
  <rect width="32" height="32" rx="8" fill="var(--ds-color-primary)" />
  <path d="M10 22l6-12 6 12" fill="none" stroke="var(--ds-color-on-primary)" stroke-width="3" stroke-linejoin="round" />
  <text x="40" y="23" fill="currentColor" font-family="system-ui, sans-serif" font-size="18" font-weight="700">Acme</text>
</svg>`
