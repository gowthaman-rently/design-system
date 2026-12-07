'use client'

// React wrappers for the design-system web components.
//   import { Button } from '@gowthaman-rently/design-system-lit/react'
// Importing this file also registers the custom elements in the browser.
// Component events (ds-*) are exposed as typed React props (onInput, onChange, onComplete, onClose, …).

// Lit SSR. Must stay the first import, before anything that loads `lit`:
// - on the server it patches React so Lit components render their shadow DOM
//   (as <template shadowrootmode>) into the HTML;
// - in the browser it loads Lit's hydration support, so components reuse that
//   server-rendered shadow DOM instead of rendering again.
import '@lit-labs/ssr-react/enable-lit-ssr.js'

import { createComponent, type EventName } from '@lit/react'
import * as React from 'react'
import { DsAlert } from '../alert.js'
import { DsAuthCard } from '../auth-card.js'
import { DsButton } from '../button.js'
import { DsCheckbox } from '../checkbox.js'
import { DsDialog } from '../dialog.js'
import { DsErrorSummary } from '../error-summary.js'
import { DsIcon } from '../icon.js'
import { DsIdentifierChip } from '../identifier-chip.js'
import { DsLegalFooter } from '../legal-footer.js'
import { DsOtpField } from '../otp-field.js'
import { DsPasswordChecklist } from '../password-checklist.js'
import { DsResendButton } from '../resend-button.js'
import { DsSsoButton } from '../sso-button.js'
import { DsTab, DsTabPanel, DsTabs } from '../tabs.js'
import { DsTextField } from '../text-field.js'

export { Field, type FieldProps } from './field.js'

/**
 * A button's props, plus `form`: the `id` of a form elsewhere on the page, which the button
 * submits, as on a native button. React's types don't list `form` for custom elements.
 */
type WithFormAttribute<C extends React.ElementType, E> = React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<C> & { form?: string } & React.RefAttributes<E>
>

/**
 * React drops `autoFocus` on custom elements. Pass it on as the `autofocus` attribute,
 * which the fields read when they first render.
 */
function withAutoFocus<E extends HTMLElement, P extends { autoFocus?: boolean }>(
  Component: React.ForwardRefExoticComponent<P & React.RefAttributes<E>>,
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

export const Alert = createComponent({
  tagName: 'ds-alert',
  elementClass: DsAlert,
  react: React,
  events: {
    onClose: 'ds-close' as CloseEvent,
  },
})

export const AuthCard = createComponent({
  tagName: 'ds-auth-card',
  elementClass: DsAuthCard,
  react: React,
})

const ButtonElement = createComponent({
  tagName: 'ds-button',
  elementClass: DsButton,
  react: React,
})
export const Button = ButtonElement as WithFormAttribute<typeof ButtonElement, DsButton>

const SsoButtonElement = createComponent({
  tagName: 'ds-sso-button',
  elementClass: DsSsoButton,
  react: React,
})
export const SsoButton = SsoButtonElement as WithFormAttribute<typeof SsoButtonElement, DsSsoButton>

const ResendButtonElement = createComponent({
  tagName: 'ds-resend-button',
  elementClass: DsResendButton,
  react: React,
  events: {
    onReady: 'ds-ready',
  },
})
export const ResendButton = ResendButtonElement as WithFormAttribute<typeof ResendButtonElement, DsResendButton>

export const ErrorSummary = createComponent({
  tagName: 'ds-error-summary',
  elementClass: DsErrorSummary,
  react: React,
})

export const Icon = createComponent({
  tagName: 'ds-icon',
  elementClass: DsIcon,
  react: React,
})

export const IdentifierChip = createComponent({
  tagName: 'ds-identifier-chip',
  elementClass: DsIdentifierChip,
  react: React,
  events: {
    onEdit: 'ds-edit',
  },
})

export const LegalFooter = createComponent({
  tagName: 'ds-legal-footer',
  elementClass: DsLegalFooter,
  react: React,
})

export const PasswordChecklist = createComponent({
  tagName: 'ds-password-checklist',
  elementClass: DsPasswordChecklist,
  react: React,
  events: {
    onChange: 'ds-change' as ValidEvent,
  },
})

export const TextField = withAutoFocus(
  createComponent({
    tagName: 'ds-text-field',
    elementClass: DsTextField,
    react: React,
    events: {
      onInput: 'ds-input' as ValueEvent,
      onChange: 'ds-change' as ValueEvent,
    },
  }),
)

export const Checkbox = withAutoFocus(
  createComponent({
    tagName: 'ds-checkbox',
    elementClass: DsCheckbox,
    react: React,
    events: {
      onChange: 'ds-change' as CheckedEvent,
    },
  }),
)

export const OtpField = withAutoFocus(
  createComponent({
    tagName: 'ds-otp-field',
    elementClass: DsOtpField,
    react: React,
    events: {
      onInput: 'ds-input' as ValueEvent,
      onComplete: 'ds-complete' as ValueEvent,
      onChange: 'ds-change' as ValueEvent,
    },
  }),
)

export const Dialog = createComponent({
  tagName: 'ds-dialog',
  elementClass: DsDialog,
  react: React,
  events: {
    onClose: 'ds-close',
  },
})

export const TabPanel = createComponent({
  tagName: 'ds-tab-panel',
  elementClass: DsTabPanel,
  react: React,
})

const TabElement = createComponent({
  tagName: 'ds-tab',
  elementClass: DsTab,
  react: React,
})

type TabProps = Omit<React.ComponentPropsWithoutRef<typeof TabElement>, 'slot'>

/** `<ds-tab>` for React. It is placed in the tab row (`slot="nav"`) automatically. */
export const Tab = React.forwardRef<DsTab, TabProps>(function Tab(props, ref) {
  return React.createElement(TabElement, { ...props, slot: 'nav', ref })
})

const TabsElement = createComponent({
  tagName: 'ds-tabs',
  elementClass: DsTabs,
  react: React,
  events: {
    onChange: 'ds-change' as ValueEvent,
  },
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
    { ...props, ref },
    React.Children.map(children, (child) => {
      if (isTab(child)) return React.cloneElement(child, { selected: child.props.panel === selected })
      if (isTabPanel(child)) return React.cloneElement(child, { active: child.props.name === selected })
      return child
    }),
  )
})
