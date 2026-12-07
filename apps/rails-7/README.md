# Rails 7 test app

A sign-in flow built the way the Armor team builds theirs: Rails 7.0, importmap-rails (no
JavaScript bundler, no `package.json`), Turbo, Stimulus and tailwindcss-rails with
`@tailwindcss/forms`. It uses the design system's single-file bundle, as described in the
Rails guide in Storybook (`packages/ui-stencil/stories/guide-rails.mdx`). It uses the
Stencil package, `@gowthaman-rently/design-system`.

It isn't part of the pnpm workspace and has no database.

## Run it

Needs Ruby 3.2 and a built `packages/ui-stencil` (`pnpm --filter @gowthaman-rently/design-system build`
from the repository root).

```bash
cd apps/rails-7
bundle install
bin/sync-design-system        # copies the bundle, tokens.css and the icon sprite from packages/ui-stencil
bin/rails tailwindcss:build
bin/rails server -p 3200      # or bin/dev, which also rebuilds Tailwind on change
```

Open http://localhost:3200. Run `bin/sync-design-system` again after rebuilding
`packages/ui-stencil`; the copies are git-ignored.

Demo data:

- Any email works except `nobody@example.com`, which has no account.
- Password: `Password1`. Verification code: `123456`.
- `RESEND_SECONDS=4 bin/rails server` shortens the resend countdown (default 30).

## What it covers

- **Pages:** email, then password (`ds-identifier-chip`), two-factor (`ds-otp-field`
  that submits on `ds-complete`, `ds-resend-button` answered with a Turbo Stream), new
  password (`ds-password-checklist` with the same rules validated in Ruby), create account
  (native `<select>` with the `ds-field` classes, `ds-checkbox` with links), fake Google
  and Microsoft sign-in.
- **Errors:** form objects with ActiveModel validations, `ds-error-summary` linking to the
  fields, `error` on each field, 422 responses rendered through Turbo.
- **Flash:** `ds-alert`, with `auto-dismiss` on notices.
- **Strict CSP** (`config/initializers/content_security_policy.rb`): no `'unsafe-inline'`,
  nonces for importmap's and Turbo's inline tags.

`/debug/params` (development only) lists the params the server received, for tests that
compare them with what the browser sent.
