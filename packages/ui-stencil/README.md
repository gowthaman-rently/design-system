# @gowthaman-rently/design-system

The design system's web components built with [Stencil](https://stenciljs.com), with React
wrappers and design tokens (light and dark themes). They have the same tags, attributes,
events and React components as `@gowthaman-rently/design-system-lit`, and continue its
version numbers: this package starts at 0.3.0, and `design-system-lit` gets fixes only, as
0.2.x.

- **Source:** https://github.com/gowthaman-rently/design-system-lit (`packages/ui-stencil`)
- **Storybook (docs and live examples):** https://gowthaman-rently.github.io/design-system-lit/

Use one of the two packages per app, not both: they register the same `<ds-*>` tags.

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
   npm install @gowthaman-rently/design-system
   ```

## Use

### React and Next.js

```tsx
// Once, in your app entry (main.tsx or app/layout.tsx)
import '@gowthaman-rently/design-system/tokens.css'

// Anywhere
import { Button, TextField } from '@gowthaman-rently/design-system/react'

<TextField name="email" type="email" label="Email" required onInput={(e) => setEmail(e.detail.value)} />
<Button type="submit">Create account</Button>
```

In Next.js, the components are rendered on the server, including their shadow DOM, when
they are used through the `/react` entry point. It works with Cache Components and static
pages.

### Any other framework or plain HTML

```js
import '@gowthaman-rently/design-system/tokens.css'
import '@gowthaman-rently/design-system'
```

```html
<ds-button variant="secondary">Save</ds-button>
```

To load only some components, import them one by one, for example
`@gowthaman-rently/design-system/components/ds-button.js`. Each file registers its
element. `ds-tabs.js` doesn't register `ds-tab` and `ds-tab-panel`: import those too.

### Without a bundler (e.g. Rails with importmap)

`dist/bundle/design-system.js` (also exported as
`@gowthaman-rently/design-system/bundle`) is every component in one minified ES
module, with the Stencil runtime included. Each GitHub release of this package (tagged
`v<version>`, from `v0.3.0`) has it attached, with `tokens.css`. See the Rails guide in Storybook.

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
`custom-elements.json` in this package. The form fields' methods (`checkValidity`,
`reportValidity`, `setCustomValidity`) and properties (`form`, `validity`,
`validationMessage`) are in the TypeScript types, not in `custom-elements.json`.

Links in your own HTML use classes from `tokens.css`: `ds-link`, `ds-link--muted` and
`ds-link--inline`. So do native controls the components don't cover, like a `<select>`:
`ds-field` (label, hint, error) and `ds-input` (the box). In React, `Field` adds them and
links the label, hint and error.

The icons are also SVG files: `dist/icons/<name>.svg`, and `dist/icons/sprite.svg` with a
`<symbol id="ds-icon-<name>">` per icon (exported as `@gowthaman-rently/design-system/icons/*`).

## Theming

Override any `--ds-*` variable from `tokens.css` on `:root` or any element.

The dark theme follows the operating system. If your app has no dark mode, add
`<html data-theme="light">`, or the components turn dark on devices set to dark mode.
`<html data-theme="dark">` forces the dark theme.

## Differences from design-system-lit

- **Server rendering needs Node.js:** in the Edge runtime, the React components render
  their tags without shadow DOM, and draw in the browser.
- **`hydrate` entry:** `@gowthaman-rently/design-system/hydrate` is Stencil's
  server renderer (`renderToString`), which the React components use on the server. Other
  Node.js servers can use it too.
- **Disabling an invalid field works:** disabling a field that is required and empty (or
  invalid in another way) clears its validity, like a native disabled input. In
  design-system-lit 0.2.0 it throws an error from `setValidity()`.
