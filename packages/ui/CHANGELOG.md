# Changelog

## 0.2.0

This release adds the components for sign-in, sign-up and verification pages. It also makes the form fields behave like native inputs, and adds a single-file bundle for apps without a JavaScript bundler, such as Rails with importmap.

**Upgrading from 0.1.0?** Read [0.1.1](#011) below too. It was tagged but never reached GitHub Packages, so this is the first release that has its changes.

### Breaking changes

- **`ds-text-field`: `error` no longer blocks submitting.** In 0.1.x, a field with `error` was invalid, so the form wouldn't submit until you cleared the message. Now `error` shows the message and sets `aria-invalid`, but the next submit goes through, so your server can check the corrected value. To block submitting, use constraints (`required`, `pattern`, …) or `setCustomValidity()`.
- **`ds-text-field`: browser validation messages appear after a submit attempt, not on blur.** The layout no longer shifts while the user moves between fields. `error` is still shown straight away.
- **`ds-text-field`: the border is on a new `control` part.** A box now wraps the prefix, the input, the suffix and the password button. If you styled the border, background or height with `::part(input)`, move those styles to `::part(control)`.
- **`<my-element>` (`MyElement` in React) is removed.** It was the starter template's demo element.

### New components

| Element | React | Use it for |
| --- | --- | --- |
| `<ds-auth-card>` | `AuthCard` | Page layout for sign-in, sign-up, password and verification pages. Fills the screen below 640px. |
| `<ds-alert>` | `Alert` | Info, success, warning and error messages, such as flash messages. `dismissible`, and `auto-dismiss="5"` for info and success. |
| `<ds-error-summary>` | `ErrorSummary` | The list of errors above a form after a failed submit. It takes focus, and each link moves focus to its field. |
| `<ds-checkbox>` | `Checkbox` | A checkbox whose label can contain links, e.g. "I agree to the Terms". |
| `<ds-otp-field>` | `OtpField` | Verification codes: a box per digit, with SMS autofill and paste. `plain` shows one text box. `ds-complete` fires when all digits are in. |
| `<ds-password-checklist>` | `PasswordChecklist` | New-password rules, ticked off as the user types. The form can't submit until every rule is met and the confirmation matches. |
| `<ds-sso-button>` | `SsoButton` | "Sign in with Google" and "Sign in with Microsoft" buttons, with the provider's logo. |
| `<ds-resend-button>` | `ResendButton` | "Resend code", usable once a countdown ends (`seconds`, default 30). |
| `<ds-identifier-chip>` | `IdentifierChip` | The email from the previous step, with a button to change it. |
| `<ds-legal-footer>` | `LegalFooter` | Privacy Policy and Terms links below the card. |
| `<ds-icon>` | `Icon` | The built-in icons: `check`, `check-circle`, `circle`, `close`, `edit`, `error`, `eye`, `eye-off`, `info`, `timer`, `warning`, `google`, `microsoft`. |
| — | `Field` | React only: label, hint and error for a native control such as a `<select>`, with the ARIA attributes set for you. |

### Changes to existing components

**`ds-text-field`**

- `type="number"`, with `min`, `max` and `step`.
- `pattern`, `minlength` and `maxlength`. `inputmode`, `enterkeyhint` and `spellcheck` are passed on to the input.
- `password-toggle` adds a show/hide button to password fields. The password is hidden again when the form submits.
- `prefix` and `suffix` slots, for an icon, a unit or a button inside the box.
- `setCustomValidity()`, and `hide-validation-message` for when you show your own messages.
- `defaultValue`: the value a form reset restores. In React 19, pass it from your action's state to keep what the user typed after the action runs.
- Enter submits the form, and a native `change` event fires along with `ds-change`.
- `@tailwindcss/forms` no longer draws a second border around `type="email"` and similar fields.

**`ds-button`**

- `variant="link"` looks like a link, for actions that need a button, such as "Forgot password?".
- `full-width` makes it as wide as its container.
- React: `Button` accepts `form`, the `id` of a form elsewhere on the page.

**React wrappers**

- `autoFocus` now works on `TextField`, `Checkbox` and `OtpField`. React drops it on custom elements, so the wrappers now pass it on.

### Tokens and CSS

New in `tokens.css`:

- Status colours: `--ds-color-{info,success,warning}-{subtle,border,text}`, plus `--ds-color-danger-subtle` and `--ds-color-danger-border`, in light and dark.
- `--ds-color-link`, `--ds-color-link-hover`, `--ds-shadow-card` and `--ds-font-size-xl`.
- Link classes for your own HTML: `ds-link`, `ds-link--muted` and `ds-link--inline`.
- Field classes for native controls that have no component, such as `<select>` and `<textarea>`: `ds-field`, `ds-field__label`, `ds-field__required`, `ds-field__hint`, `ds-field__error` and `ds-input`.

### Packaging

- **Single-file bundle:** `@gowthaman-rently/design-system-lit/bundle` is every component, with Lit, in one minified ES module, for importmap-rails. Each GitHub Release also has it attached, with `tokens.css`.
- **Icon files:** `@gowthaman-rently/design-system-lit/icons/<name>.svg`, and `icons/sprite.svg` with a `<symbol id="ds-icon-<name>">` for each icon.

### Docs and examples

- Storybook: the Rails guide now covers importmap, validation, passwords, checkboxes, verification codes, sign-in pages, flash messages, the error summary and Content Security Policy.
- Storybook: the React guide adds React 19 form actions, Next.js Server Actions and the error summary.
- Storybook: **Examples / Auth pages** shows complete sign-in pages.
- The sign-in flow (sign-in, verification code, new password, create account) is built in all three example apps: `apps/react-19`, `apps/next-16`, and the new `apps/rails-7`.

### Known issues

- **Password managers:** the fields keep their `<input>` in shadow DOM. We haven't yet tested autofill with Chrome, Safari Keychain, 1Password, Bitwarden or iOS. Please report any field that doesn't fill.
- **Dark theme follows the OS**, as in 0.1.x. If your app has no dark mode, add `<html data-theme="light">`, or the components turn dark on devices set to dark mode.
- **No CDN:** the package is only on GitHub Packages, which jsDelivr and unpkg can't serve. Use the bundle attached to the release, or copy it into your app.
- **Brand colours:** the primary colour is still indigo. To change it, override `--ds-color-primary`, `--ds-color-primary-hover`, `--ds-color-primary-subtle` and `--ds-color-on-primary`.

## 0.1.1

Tagged on 2026-11-20 but not published to GitHub Packages: the publish job stopped because `package.json` still said 0.1.0. Its changes first ship in 0.2.0.

Tabs are now built from separate `<ds-tab>` elements, so the server renders the whole tab row (Next.js), not only the panels.

### Breaking changes

- **`<ds-tab-panel>` no longer takes `label`.** Put the label in a `<ds-tab>` instead: the panel gets its accessible name from its tab's text once JavaScript runs.

### Changes

- **New `<ds-tab>`:** each tab draws its own button from its `panel` and `selected` properties. Tab labels can hold icons or badges.
- **`<ds-tabs>`:** new `nav` slot for the tabs. The selection still comes from `value`. If `value` isn't set, it falls back to a tab marked `selected`, then to the first tab.
- **React:** new `Tab`, which adds `slot="nav"` for you. `Tabs` marks the selected `Tab` and `TabPanel`, on the server too.
- **`tokens.css`:** before JavaScript loads, the first panel shows, unless the server already marked the selected one.

```tsx
<Tabs label="Project settings" value={tab} onChange={(e) => setTab(e.detail.value)}>
  <Tab panel="general">General</Tab>
  <Tab panel="members">Members <span className="count">3</span></Tab>

  <TabPanel name="general">…</TabPanel>
  <TabPanel name="members">…</TabPanel>
</Tabs>
```
