# Changelog

## 0.3.0

The first release of `@gowthaman-rently/design-system`: the components of
`@gowthaman-rently/design-system-lit` 0.2.0, rebuilt with Stencil. It continues that
package's version numbers; `design-system-lit` gets fixes only, as 0.2.x. The tags,
attributes, events, slots, CSS parts, React components and `tokens.css` are the same, so
moving an app over means changing the package name in its imports.

### Moving from design-system-lit

1. Replace `@gowthaman-rently/design-system-lit` with
   `@gowthaman-rently/design-system` in `package.json` and in every import.
2. Remove `design-system-lit` from the app. The two packages register the same tags, so
   they can't both load in one page.
3. Rails with importmap: download `design-system.js` from the release tagged `v0.3.0`,
   and pin `@gowthaman-rently/design-system` to it.

### Differences

- **Next.js:** components are rendered on the server with their shadow DOM, as before,
  also with Cache Components. It needs the Node.js runtime: in the Edge runtime they draw in
  the browser.
- **New entry points:** `/components/*` registers one component per file, and `/hydrate`
  is Stencil's server renderer, for other Node.js servers.
- **Fix:** disabling a field that is required and empty no longer throws an error.
- `custom-elements.json` doesn't list the form fields' methods (`checkValidity`,
  `reportValidity`, `setCustomValidity`) or their read-only properties. They are in the
  TypeScript types.
