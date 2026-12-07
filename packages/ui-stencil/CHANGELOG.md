# Changelog

## 0.3.0

The first release of `@gowthaman-rently/design-system`: the components of `@gowthaman-rently/design-system-lit` 0.2.0, rebuilt with [Stencil](https://stenciljs.com). It continues that package's version numbers. `design-system-lit` now gets fixes only, as 0.2.x, and new work goes into this package.

Tags, attributes, properties, events, slots, CSS parts, React components and `tokens.css` are the same as in design-system-lit 0.2.0. To move an app over, you change the package name. There are no other breaking changes. Read [Differences from design-system-lit](#differences-from-design-system-lit) for what works differently.

**New to the package?** It has all of design-system-lit 0.2.0's features. Its [changelog](https://github.com/gowthaman-rently/design-system/blob/master/packages/ui/CHANGELOG.md) lists them.

### Moving from design-system-lit

1. In `package.json` and in every import, replace `@gowthaman-rently/design-system-lit` with `@gowthaman-rently/design-system`. That includes `/react`, `/tokens.css` and `/icons/*`.
2. Remove `@gowthaman-rently/design-system-lit` from the app. Both packages register the same `ds-*` tags, so only one of them can load in a page.
3. **Rails with importmap:**
   - Download `design-system.js` and `tokens.css` from the [release tagged `v0.3.0`](https://github.com/gowthaman-rently/design-system/releases/tag/v0.3.0). The bundle used to be called `design-system-lit.js`.
   - In `config/importmap.rb`, pin `"@gowthaman-rently/design-system", to: "design-system.js"`, and change the import in `application.js` to the new name.
   - With a Content Security Policy, remove the `window.litNonce` script from the layout and keep `<%= csp_meta_tag %>`. The components read the nonce from it.
4. **Next.js:** nothing else to change. Server rendering needs no configuration, as before.

### Differences from design-system-lit

**Server rendering (Next.js)**

- The server now renders each component's shadow DOM too, not only its styles. When the JavaScript loads, the browser keeps that DOM instead of drawing the component again.
- It works in Server and Client Components, in static pages and with Cache Components.
- It no longer uses `@lit-labs/ssr-react`, the experimental Lit Labs package.
- It needs the Node.js runtime. In the Edge runtime, components arrive as bare tags and draw in the browser, and `tokens.css` gives them their size until then.

**Rails**

- **Content Security Policy:** the components take the nonce from `<%= csp_meta_tag %>`. design-system-lit needed `window.litNonce` set in an inline script.

**Components**

- **Fix:** disabling a field that is required and empty, or invalid in another way, no longer throws an error from `setValidity()`. The field's validity is cleared, as for a disabled native input.
- **Lit's own members are gone:** elements no longer have `updateComplete`, `requestUpdate()` or `renderRoot`. They weren't part of the documented API. If your tests wait for `updateComplete`, wait for the element's content instead.

**Packaging**

- **New `/components/*` entry:** load only the components you use, for example `@gowthaman-rently/design-system/components/ds-button.js`. Each file registers its element. `ds-tabs.js` doesn't register `ds-tab` and `ds-tab-panel`, so import those too.
- **New `/hydrate` entry:** Stencil's server renderer (`renderToString`). The React components use it on the server, and other Node.js servers can use it too.
- **New `/custom-elements.json` export**, for editors and tools that read the manifest. It doesn't list the form fields' methods (`checkValidity`, `reportValidity`, `setCustomValidity`) or their read-only properties (`form`, `validity`, `validationMessage`). The TypeScript types have them.
- **Single-file bundle:** `@gowthaman-rently/design-system/bundle`, attached to each release as `design-system.js`, is 27 kB gzipped. design-system-lit's was 21 kB.
- The package no longer installs `lit`, `@lit/react` or `@lit-labs/ssr-react`. Its one dependency is `@stencil/react-output-target`.

**Tokens and CSS**

- The `tokens.css` rules that size components before JavaScript loads now skip components rendered on the server, which already have their size.

### Docs and examples

- **The repository is renamed** from `gowthaman-rently/design-system-lit` to [`gowthaman-rently/design-system`](https://github.com/gowthaman-rently/design-system). GitHub redirects the old links, and `git` commands that use them.
- **Storybook has a new address:** https://gowthaman-rently.github.io/design-system/. The old address, `…/design-system-lit/`, no longer works, so update your bookmarks.
- The hosted Storybook now documents this package. design-system-lit's Storybook isn't hosted any more. Run it with `pnpm storybook:lit` in the repository.
- The Rails and React guides in Storybook describe this package, including the server rendering and CSP differences above.
- The three example apps (`apps/react-19`, `apps/next-16` and `apps/rails-7`) use this package.

### Known issues

- **Suspense in Next.js:** if a component inside a `<Suspense>` boundary streams in after the JavaScript has loaded, the component draws itself again in the browser. Chrome logs "A second declarative shadow root cannot be created on a host" for it. The page works normally.
- These issues from design-system-lit 0.2.0 still apply:
  - **Password managers:** we haven't tested autofill with Chrome, Safari Keychain, 1Password, Bitwarden or iOS yet. Please report any field that doesn't fill.
  - **The dark theme follows the OS:** if your app has no dark mode, add `<html data-theme="light">`.
  - **No CDN:** the package is only on GitHub Packages. Use the bundle attached to the release.
  - **Brand colours:** the primary colour is still indigo. To change it, override the `--ds-color-primary*` variables and `--ds-color-on-primary`.
