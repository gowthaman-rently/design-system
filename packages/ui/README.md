# @gowthaman-rently/design-system-lit

Lit web components with React wrappers, design tokens (light and dark themes) and
server-side rendering support for Next.js.

- **Storybook:** run `pnpm storybook:lit` in the repository (http://localhost:6006). The
  hosted Storybook, https://gowthaman-rently.github.io/design-system-lit/, shows
  `@gowthaman-rently/design-system`, which has the same components.
- **Source:** https://github.com/gowthaman-rently/design-system-lit

New work goes into [`@gowthaman-rently/design-system`](https://github.com/gowthaman-rently/design-system-lit/tree/master/packages/ui-stencil), the same
components built with Stencil, from version 0.3.0. This package gets fixes only, as 0.2.x.
Moving over means changing the package name in your imports.

## Install

The package is on GitHub Packages, which requires a token to install, even for public
packages.

1. Create a GitHub personal access token (classic) with the `read:packages` scope.
2. Add an `.npmrc` next to your `package.json`:

   ```ini
   @gowthaman-rently:registry=https://npm.pkg.github.com
   //npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
   ```

3. Set `GITHUB_TOKEN` to your token in your shell or CI, then install:

   ```bash
   npm install @gowthaman-rently/design-system-lit
   ```

## Use

### React and Next.js

```tsx
// Once, in your app entry (main.tsx or app/layout.tsx)
import '@gowthaman-rently/design-system-lit/tokens.css'

// Anywhere
import { Button, TextField } from '@gowthaman-rently/design-system-lit/react'

<TextField name="email" type="email" label="Email" required onInput={(e) => setEmail(e.detail.value)} />
<Button type="submit">Create account</Button>
```

In Next.js, the components render their shadow DOM on the server automatically when they
are used through the `/react` entry point.

### Any other framework or plain HTML

```js
import '@gowthaman-rently/design-system-lit/tokens.css'
import '@gowthaman-rently/design-system-lit'
```

```html
<ds-button variant="secondary">Save</ds-button>
```

### Without a bundler (e.g. Rails with importmap)

`dist/bundle/design-system-lit.js` (also exported as `@gowthaman-rently/design-system-lit/bundle`)
is every component in one minified ES module, with Lit included. Each GitHub release has it
attached, with `tokens.css`. See the Rails guide in Storybook.

## Components

| Element                        | React               |
| ------------------------------ | ------------------- |
| `<ds-alert>`                   | `Alert`             |
| `<ds-auth-card>`               | `AuthCard`          |
| `<ds-button>`                  | `Button`            |
| `<ds-checkbox>`                | `Checkbox`          |
| `<ds-error-summary>`           | `ErrorSummary`      |
| `<ds-icon>`                    | `Icon`              |
| `<ds-identifier-chip>`         | `IdentifierChip`    |
| `<ds-legal-footer>`            | `LegalFooter`       |
| `<ds-otp-field>`               | `OtpField`          |
| `<ds-password-checklist>`      | `PasswordChecklist` |
| `<ds-resend-button>`           | `ResendButton`      |
| `<ds-sso-button>`              | `SsoButton`         |
| `<ds-text-field>`              | `TextField`         |
| `<ds-dialog>`                  | `Dialog`            |
| `<ds-tabs>` + `<ds-tab>` + `<ds-tab-panel>` | `Tabs` + `Tab` + `TabPanel` |

Properties, events, slots and CSS parts are documented in Storybook, and in
`custom-elements.json` in this package.

Links in your own HTML use classes from `tokens.css`: `ds-link`, `ds-link--muted` and
`ds-link--inline`. So do native controls the components don't cover, like a `<select>`:
`ds-field` (label, hint, error) and `ds-input` (the box). In React, `Field` adds them and
links the label, hint and error.

The icons are also SVG files: `dist/icons/<name>.svg`, and `dist/icons/sprite.svg` with a
`<symbol id="ds-icon-<name>">` per icon (exported as `@gowthaman-rently/design-system-lit/icons/*`).

## Theming

Override any `--ds-*` variable from `tokens.css` on `:root` or any element.

The dark theme follows the operating system. If your app has no dark mode, add
`<html data-theme="light">`, or the components turn dark on devices set to dark mode.
`<html data-theme="dark">` forces the dark theme.
