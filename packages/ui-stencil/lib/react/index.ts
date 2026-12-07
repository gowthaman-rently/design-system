'use client'

// React wrappers for the design-system web components.
//   import { Button } from '@gowthaman-rently/design-system/react'
// Importing this file also registers the custom elements in the browser.
// Component events (ds-*) are exposed as typed React props (onInput, onChange, onComplete, onClose, …).
//
// Server rendering: on the server (no `window`), each wrapper renders the `<ds-*>` tag with
// its props as attributes, its shadow root as a `<template shadowrootmode>` (rendered by
// Stencil's server renderer, ./server-render.ts) and its children as light DOM. The browser
// turns the template into the shadow root as it parses the page, and the component reuses
// that shadow root when this module has loaded.
//
// Not `@stencil/react-output-target/ssr`: its async Server Components can't render inside
// Client Components, stop Next.js Cache Components from prerendering, and render a component
// inside another one (a `Tab` in `Tabs`, anything in `AuthCard`) twice.

import {
  createComponent as createClientComponent,
  type EventName,
  type StencilReactComponent,
} from '@stencil/react-output-target/runtime'
import * as React from 'react'
import { defineCustomElement as defineAlert, DsAlert as DsAlertElement } from '../components/ds-alert.js'
import { defineCustomElement as defineAuthCard, DsAuthCard as DsAuthCardElement } from '../components/ds-auth-card.js'
import { defineCustomElement as defineButton, DsButton as DsButtonElement } from '../components/ds-button.js'
import { defineCustomElement as defineCheckbox, DsCheckbox as DsCheckboxElement } from '../components/ds-checkbox.js'
import { defineCustomElement as defineDialog, DsDialog as DsDialogElement } from '../components/ds-dialog.js'
import {
  defineCustomElement as defineErrorSummary,
  DsErrorSummary as DsErrorSummaryElement,
} from '../components/ds-error-summary.js'
import { defineCustomElement as defineIcon, DsIcon as DsIconElement } from '../components/ds-icon.js'
import {
  defineCustomElement as defineIdentifierChip,
  DsIdentifierChip as DsIdentifierChipElement,
} from '../components/ds-identifier-chip.js'
import { defineCustomElement as defineLegalFooter, DsLegalFooter as DsLegalFooterElement } from '../components/ds-legal-footer.js'
import { defineCustomElement as defineOtpField, DsOtpField as DsOtpFieldElement } from '../components/ds-otp-field.js'
import {
  defineCustomElement as definePasswordChecklist,
  DsPasswordChecklist as DsPasswordChecklistElement,
} from '../components/ds-password-checklist.js'
import {
  defineCustomElement as defineResendButton,
  DsResendButton as DsResendButtonElement,
} from '../components/ds-resend-button.js'
import { defineCustomElement as defineSsoButton, DsSsoButton as DsSsoButtonElement } from '../components/ds-sso-button.js'
import { defineCustomElement as defineTab, DsTab as DsTabElement } from '../components/ds-tab.js'
import { defineCustomElement as defineTabPanel, DsTabPanel as DsTabPanelElement } from '../components/ds-tab-panel.js'
import { defineCustomElement as defineTabs, DsTabs as DsTabsElement } from '../components/ds-tabs.js'
import { defineCustomElement as defineTextField, DsTextField as DsTextFieldElement } from '../components/ds-text-field.js'
import type {
  DsAlert,
  DsAuthCard,
  DsButton,
  DsCheckbox,
  DsDialog,
  DsErrorSummary,
  DsIcon,
  DsIdentifierChip,
  DsLegalFooter,
  DsOtpField,
  DsPasswordChecklist,
  DsResendButton,
  DsSsoButton,
  DsTab,
  DsTabPanel,
  DsTabs,
  DsTextField,
} from '../index.js'
import { serverRender, withHostId, type ServerRender } from '#server-render'
import { properties } from './properties.js'

export { Field, type FieldProps } from './field.js'

type Events = Record<string, EventName | string>

const isServer = typeof window === 'undefined'

// A component in HTML that arrives after this module has loaded (a <Suspense> boundary that
// resolves later, while the page is still loading) is set up as soon as the browser reads
// its tag, before its <template shadowrootmode>: it attaches its own shadow root, so the
// browser can't use the template and leaves it in the light DOM, where React doesn't expect
// it when it hydrates. Remove those templates as they arrive; the component renders its
// shadow root itself. Only while the page loads: client-side renders have no templates.
if (!isServer && document.readyState === 'loading') {
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        const host = node.parentElement
        if (node.nodeName === 'TEMPLATE' && host?.shadowRoot && host.localName.startsWith('ds-')) {
          if ((node as Element).hasAttribute('shadowrootmode')) (node as Element).remove()
        }
      }
    }
  })
  observer.observe(document, { childList: true, subtree: true })
  document.addEventListener('DOMContentLoaded', () => observer.disconnect(), { once: true })
}

/**
 * On the server: renders `<tag>` with the props as attributes (`fullWidth` → `full-width`,
 * from custom-elements.json), its shadow root, and the children as light DOM. Event handlers,
 * objects and `false`/`null`/`undefined` props are left out; the browser wrapper sets them.
 */
function serverElement(tagName: string, events: Events = {}) {
  const attributeNames = properties[tagName] ?? {}
  const propAttributes = new Set(Object.values(attributeNames))
  return React.forwardRef<HTMLElement, Record<string, unknown> & { children?: React.ReactNode }>(
    function ServerElement({ children, ...props }, _ref) {
      // Unique on the page, and the same on every render of the page.
      const id = React.useId().replace(/[^A-Za-z0-9]/g, '')
      // The browser wrapper sets props as properties, not attributes, when it hydrates.
      const attributes: Record<string, unknown> = { suppressHydrationWarning: true }
      // The component's own props, for the server renderer. A boolean prop set to false is
      // passed as "false", which Stencil reads as false: leaving it out would give the prop's
      // default, which is true for some (a `TabPanel`'s `active`).
      const componentAttributes: Record<string, string> = {}
      for (const [name, value] of Object.entries(props)) {
        if (Object.hasOwn(events, name) || value === undefined || value === null) continue
        if (typeof value === 'function' || (typeof value === 'object' && name !== 'style')) continue
        const attribute = attributeNames[name] ?? name
        if (propAttributes.has(attribute)) componentAttributes[attribute] = value === true ? '' : String(value)
        if (value !== false) attributes[attribute] = value === true ? '' : value
      }

      const shadow = settled(serverRender(tagName, componentAttributes))
      if (!shadow) return React.createElement(tagName, attributes, children as React.ReactNode)

      // As the first child, so the browser makes it the shadow root while it parses the page.
      // React doesn't see it when it hydrates: the template is gone from the DOM by then.
      const template = React.createElement('template', {
        ...shadow.templateAttributes,
        dangerouslySetInnerHTML: { __html: withHostId(shadow, id) },
      })
      return React.createElement(
        tagName,
        { ...shadow.hostAttributes, ...attributes, 's-id': id },
        template,
        children as React.ReactNode,
      )
    },
  )
}

/** A finished server render's shadow root, or suspends the component until it has finished. */
function settled(render: ServerRender) {
  if (render.status === 'done') return render.shadow
  // React 19 waits for the promise; React 18 waits for a thrown one.
  const use = (React as { use?: (promise: Promise<void>) => void }).use
  if (use) use(render.promise)
  else throw render.promise
  return null
}

/**
 * A React component for a Stencil element: the `@lit/react` wrapper in the browser, and
 * `serverElement()` on the server.
 */
function wrap<I extends HTMLElement, E extends Events = {}>(options: {
  tagName: string
  elementClass: { new (): HTMLElement }
  defineCustomElement: () => void
  events?: E
}): StencilReactComponent<I, E> {
  if (isServer) return serverElement(options.tagName, options.events) as unknown as StencilReactComponent<I, E>
  const Component = createClientComponent<I, E>({
    tagName: options.tagName,
    elementClass: options.elementClass as unknown as { new (): I },
    react: React,
    events: options.events,
    defineCustomElement: options.defineCustomElement,
  })
  // serverElement() calls useId(), and React gives a component's children other ids
  // (useId) when it does, so the browser wrapper calls it too: the ids in the server HTML
  // then match the ones React expects when it hydrates.
  const Wrapped = React.forwardRef<I, React.ComponentProps<typeof Component>>(function Element(props, ref) {
    React.useId()
    return React.createElement(Component, { ...props, ref } as React.ComponentProps<typeof Component>)
  })
  Wrapped.displayName = Component.displayName
  return Wrapped as unknown as StencilReactComponent<I, E>
}

/**
 * A button's props, plus `form`: the `id` of a form elsewhere on the page, which the button
 * submits, as on a native button. React's types don't list `form` for custom elements.
 */
type WithFormAttribute<C extends React.ElementType> = React.FunctionComponent<
  React.ComponentPropsWithRef<C> & { form?: string }
>

/**
 * React drops `autoFocus` on custom elements. Pass it on as the `autofocus` attribute,
 * which the fields read when they first render.
 */
function withAutoFocus<E extends HTMLElement, P extends { autoFocus?: boolean }>(
  Component: React.FunctionComponent<P & React.RefAttributes<E>>,
) {
  const Wrapped = React.forwardRef<E, P>(function AutoFocus({ autoFocus, ...props }, ref) {
    // `autofocus` isn't in the props' type, but the wrapper sets it on the element like any property.
    const elementProps = { ...props, ...(autoFocus && { autofocus: true }), ref }
    return React.createElement(Component, elementProps as unknown as P & React.RefAttributes<E>)
  })
  Wrapped.displayName = Component.displayName
  return Wrapped
}

type ValueEvent = EventName<CustomEvent<{ value: string }>>
type CloseEvent = EventName<CustomEvent<{ reason: 'button' | 'timeout' }>>
type CheckedEvent = EventName<CustomEvent<{ checked: boolean; value: string }>>
type ValidEvent = EventName<CustomEvent<{ valid: boolean }>>

export const Alert = wrap<DsAlert, { onClose: CloseEvent }>({
  tagName: 'ds-alert',
  elementClass: DsAlertElement,
  defineCustomElement: defineAlert,
  events: { onClose: 'ds-close' as CloseEvent },
})

export const AuthCard = wrap<DsAuthCard>({
  tagName: 'ds-auth-card',
  elementClass: DsAuthCardElement,
  defineCustomElement: defineAuthCard,
})

const ButtonElement = wrap<DsButton>({
  tagName: 'ds-button',
  elementClass: DsButtonElement,
  defineCustomElement: defineButton,
})
export const Button = ButtonElement as WithFormAttribute<typeof ButtonElement>

const SsoButtonElement = wrap<DsSsoButton>({
  tagName: 'ds-sso-button',
  elementClass: DsSsoButtonElement,
  defineCustomElement: defineSsoButton,
})
export const SsoButton = SsoButtonElement as WithFormAttribute<typeof SsoButtonElement>

const ResendButtonElement = wrap<DsResendButton, { onReady: string }>({
  tagName: 'ds-resend-button',
  elementClass: DsResendButtonElement,
  defineCustomElement: defineResendButton,
  events: { onReady: 'ds-ready' },
})
export const ResendButton = ResendButtonElement as WithFormAttribute<typeof ResendButtonElement>

export const ErrorSummary = wrap<DsErrorSummary>({
  tagName: 'ds-error-summary',
  elementClass: DsErrorSummaryElement,
  defineCustomElement: defineErrorSummary,
})

export const Icon = wrap<DsIcon>({
  tagName: 'ds-icon',
  elementClass: DsIconElement,
  defineCustomElement: defineIcon,
})

export const IdentifierChip = wrap<DsIdentifierChip, { onEdit: string }>({
  tagName: 'ds-identifier-chip',
  elementClass: DsIdentifierChipElement,
  defineCustomElement: defineIdentifierChip,
  events: { onEdit: 'ds-edit' },
})

export const LegalFooter = wrap<DsLegalFooter>({
  tagName: 'ds-legal-footer',
  elementClass: DsLegalFooterElement,
  defineCustomElement: defineLegalFooter,
})

export const PasswordChecklist = wrap<DsPasswordChecklist, { onChange: ValidEvent }>({
  tagName: 'ds-password-checklist',
  elementClass: DsPasswordChecklistElement,
  defineCustomElement: definePasswordChecklist,
  events: { onChange: 'ds-change' as ValidEvent },
})

export const TextField = withAutoFocus(
  wrap<DsTextField, { onInput: ValueEvent; onChange: ValueEvent }>({
    tagName: 'ds-text-field',
    elementClass: DsTextFieldElement,
    defineCustomElement: defineTextField,
    events: { onInput: 'ds-input' as ValueEvent, onChange: 'ds-change' as ValueEvent },
  }),
)

export const Checkbox = withAutoFocus(
  wrap<DsCheckbox, { onChange: CheckedEvent }>({
    tagName: 'ds-checkbox',
    elementClass: DsCheckboxElement,
    defineCustomElement: defineCheckbox,
    events: { onChange: 'ds-change' as CheckedEvent },
  }),
)

export const OtpField = withAutoFocus(
  wrap<DsOtpField, { onInput: ValueEvent; onComplete: ValueEvent; onChange: ValueEvent }>({
    tagName: 'ds-otp-field',
    elementClass: DsOtpFieldElement,
    defineCustomElement: defineOtpField,
    events: {
      onInput: 'ds-input' as ValueEvent,
      onComplete: 'ds-complete' as ValueEvent,
      onChange: 'ds-change' as ValueEvent,
    },
  }),
)

export const Dialog = wrap<DsDialog, { onClose: string }>({
  tagName: 'ds-dialog',
  elementClass: DsDialogElement,
  defineCustomElement: defineDialog,
  events: { onClose: 'ds-close' },
})

export const TabPanel = wrap<DsTabPanel>({
  tagName: 'ds-tab-panel',
  elementClass: DsTabPanelElement,
  defineCustomElement: defineTabPanel,
})

const TabElement = wrap<DsTab>({
  tagName: 'ds-tab',
  elementClass: DsTabElement,
  defineCustomElement: defineTab,
})

type TabProps = Omit<React.ComponentPropsWithoutRef<typeof TabElement>, 'slot'>

/** `<ds-tab>` for React. It is placed in the tab row (`slot="nav"`) automatically. */
export const Tab = React.forwardRef<DsTab, TabProps>(function Tab(props, ref) {
  return React.createElement(TabElement, { ...props, slot: 'nav', ref } as React.ComponentProps<typeof TabElement>)
})

const TabsElement = wrap<DsTabs, { onChange: ValueEvent }>({
  tagName: 'ds-tabs',
  elementClass: DsTabsElement,
  defineCustomElement: defineTabs,
  events: { onChange: 'ds-change' as ValueEvent },
})

type TabPanelProps = React.ComponentPropsWithoutRef<typeof TabPanel>
type TabsProps = React.ComponentPropsWithoutRef<typeof TabsElement>

const isTab = (node: React.ReactNode): node is React.ReactElement<TabProps> =>
  React.isValidElement(node) && node.type === Tab
const isTabPanel = (node: React.ReactNode): node is React.ReactElement<TabPanelProps> =>
  React.isValidElement(node) && node.type === TabPanel

/**
 * `<ds-tabs>` for React. It marks the selected `Tab` `selected` and the selected
 * `TabPanel` `active` from `value`, so the right tab and panel are also rendered on
 * the server. `Tab`s and `TabPanel`s must be direct children.
 */
export const Tabs = React.forwardRef<DsTabs, TabsProps>(function Tabs({ children, ...props }, ref) {
  const tabs = React.Children.toArray(children).filter(isTab)
  const selected = (tabs.find((tab) => tab.props.panel === props.value) ?? tabs[0])?.props.panel

  return React.createElement(
    TabsElement,
    { ...props, ref } as React.ComponentProps<typeof TabsElement>,
    React.Children.map(children, (child) => {
      if (isTab(child)) return React.cloneElement(child, { selected: child.props.panel === selected })
      if (isTabPanel(child)) return React.cloneElement(child, { active: child.props.name === selected })
      return child
    }),
  )
})
