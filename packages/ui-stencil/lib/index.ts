// The package's main entry point: `import '@gowthaman-rently/design-system'` registers
// every component. To register only some, import their modules:
//   import '@gowthaman-rently/design-system/components/ds-button.js'
//
// Compiled to dist/index.js by tsconfig.lib.json. `./components/…` and `./types/…` are
// Stencil's output in dist/ (tsconfig's rootDirs makes them resolve from here).
//
// Each component is exported twice under one name: the element class (a value) and the
// element's type. Stencil's generated types only list `@Prop`s, so the types here also have
// the getters and methods (`checkValidity()`, `defaultValue`, `restart()`, …).

import { DsAlert as DsAlertElement } from './components/ds-alert.js'
import { DsAuthCard as DsAuthCardElement } from './components/ds-auth-card.js'
import { DsButton as DsButtonElement } from './components/ds-button.js'
import { DsCheckbox as DsCheckboxElement } from './components/ds-checkbox.js'
import { DsDialog as DsDialogElement } from './components/ds-dialog.js'
import { DsErrorSummary as DsErrorSummaryElement } from './components/ds-error-summary.js'
import { DsIcon as DsIconElement } from './components/ds-icon.js'
import { DsIdentifierChip as DsIdentifierChipElement } from './components/ds-identifier-chip.js'
import { DsLegalFooter as DsLegalFooterElement } from './components/ds-legal-footer.js'
import { DsOtpField as DsOtpFieldElement } from './components/ds-otp-field.js'
import { DsPasswordChecklist as DsPasswordChecklistElement } from './components/ds-password-checklist.js'
import { DsResendButton as DsResendButtonElement } from './components/ds-resend-button.js'
import { DsSsoButton as DsSsoButtonElement } from './components/ds-sso-button.js'
import { DsTab as DsTabElement } from './components/ds-tab.js'
import { DsTabPanel as DsTabPanelElement } from './components/ds-tab-panel.js'
import { DsTabs as DsTabsElement } from './components/ds-tabs.js'
import { DsTextField as DsTextFieldElement } from './components/ds-text-field.js'

import type { DsAlert as DsAlertClass } from './types/components/alert/alert'
import type { DsAuthCard as DsAuthCardClass } from './types/components/auth-card/auth-card'
import type { DsButton as DsButtonClass } from './types/components/button/button'
import type { DsCheckbox as DsCheckboxClass } from './types/components/checkbox/checkbox'
import type { DsDialog as DsDialogClass } from './types/components/dialog/dialog'
import type { DsErrorSummary as DsErrorSummaryClass } from './types/components/error-summary/error-summary'
import type { DsIcon as DsIconClass } from './types/components/icon/icon'
import type { DsIdentifierChip as DsIdentifierChipClass } from './types/components/identifier-chip/identifier-chip'
import type { DsLegalFooter as DsLegalFooterClass } from './types/components/legal-footer/legal-footer'
import type { DsOtpField as DsOtpFieldClass } from './types/components/otp-field/otp-field'
import type { DsPasswordChecklist as DsPasswordChecklistClass } from './types/components/password-checklist/password-checklist'
import type { DsResendButton as DsResendButtonClass } from './types/components/resend-button/resend-button'
import type { DsSsoButton as DsSsoButtonClass } from './types/components/sso-button/sso-button'
import type { DsTab as DsTabClass } from './types/components/tabs/tab'
import type { DsTabPanel as DsTabPanelClass } from './types/components/tabs/tab-panel'
import type { DsTabs as DsTabsClass } from './types/components/tabs/tabs'
import type { DsTextField as DsTextFieldClass } from './types/components/text-field/text-field'

import type { Components } from './types/components'

/** Class members that aren't part of an element's public API. */
type Internal = 'el' | 'internals' | 'render' | `component${string}` | `form${string}Callback` | `ds${Capitalize<string>}`

/** An element's public API: the component class's members, on an `HTMLElement`. */
type ElementOf<Class> = HTMLElement & Omit<Class, Internal>

/** What a component class adds to Stencil's generated element type (`@Prop`s only). */
type Extra<Class, Props> = Omit<Class, Internal | keyof Props | keyof HTMLElement>

// Add the getters and methods to Stencil's element interfaces, so that e.g.
// `document.querySelector('ds-text-field').setCustomValidity('…')` type-checks.
declare global {
  interface HTMLDsAlertElement extends Extra<DsAlertClass, Components.DsAlert> {}
  interface HTMLDsAuthCardElement extends Extra<DsAuthCardClass, Components.DsAuthCard> {}
  interface HTMLDsButtonElement extends Extra<DsButtonClass, Components.DsButton> {}
  interface HTMLDsCheckboxElement extends Extra<DsCheckboxClass, Components.DsCheckbox> {}
  interface HTMLDsDialogElement extends Extra<DsDialogClass, Components.DsDialog> {}
  interface HTMLDsErrorSummaryElement extends Extra<DsErrorSummaryClass, Components.DsErrorSummary> {}
  interface HTMLDsIconElement extends Extra<DsIconClass, Components.DsIcon> {}
  interface HTMLDsIdentifierChipElement extends Extra<DsIdentifierChipClass, Components.DsIdentifierChip> {}
  interface HTMLDsLegalFooterElement extends Extra<DsLegalFooterClass, Components.DsLegalFooter> {}
  interface HTMLDsOtpFieldElement extends Extra<DsOtpFieldClass, Components.DsOtpField> {}
  interface HTMLDsPasswordChecklistElement extends Extra<DsPasswordChecklistClass, Components.DsPasswordChecklist> {}
  interface HTMLDsResendButtonElement extends Extra<DsResendButtonClass, Components.DsResendButton> {}
  interface HTMLDsSsoButtonElement extends Extra<DsSsoButtonClass, Components.DsSsoButton> {}
  interface HTMLDsTabElement extends Extra<DsTabClass, Components.DsTab> {}
  interface HTMLDsTabPanelElement extends Extra<DsTabPanelClass, Components.DsTabPanel> {}
  interface HTMLDsTabsElement extends Extra<DsTabsClass, Components.DsTabs> {}
  interface HTMLDsTextFieldElement extends Extra<DsTextFieldClass, Components.DsTextField> {}
}

export const DsAlert = DsAlertElement
export type DsAlert = ElementOf<DsAlertClass>
export const DsAuthCard = DsAuthCardElement
export type DsAuthCard = ElementOf<DsAuthCardClass>
export const DsButton = DsButtonElement
export type DsButton = ElementOf<DsButtonClass>
export const DsCheckbox = DsCheckboxElement
export type DsCheckbox = ElementOf<DsCheckboxClass>
export const DsDialog = DsDialogElement
export type DsDialog = ElementOf<DsDialogClass>
export const DsErrorSummary = DsErrorSummaryElement
export type DsErrorSummary = ElementOf<DsErrorSummaryClass>
export const DsIcon = DsIconElement
export type DsIcon = ElementOf<DsIconClass>
export const DsIdentifierChip = DsIdentifierChipElement
export type DsIdentifierChip = ElementOf<DsIdentifierChipClass>
export const DsLegalFooter = DsLegalFooterElement
export type DsLegalFooter = ElementOf<DsLegalFooterClass>
export const DsOtpField = DsOtpFieldElement
export type DsOtpField = ElementOf<DsOtpFieldClass>
export const DsPasswordChecklist = DsPasswordChecklistElement
export type DsPasswordChecklist = ElementOf<DsPasswordChecklistClass>
export const DsResendButton = DsResendButtonElement
export type DsResendButton = ElementOf<DsResendButtonClass>
export const DsSsoButton = DsSsoButtonElement
export type DsSsoButton = ElementOf<DsSsoButtonClass>
export const DsTab = DsTabElement
export type DsTab = ElementOf<DsTabClass>
export const DsTabPanel = DsTabPanelElement
export type DsTabPanel = ElementOf<DsTabPanelClass>
export const DsTabs = DsTabsElement
export type DsTabs = ElementOf<DsTabsClass>
export const DsTextField = DsTextFieldElement
export type DsTextField = ElementOf<DsTextFieldClass>

export type { AlertVariant } from './types/components/alert/alert'
export type { ButtonSize, ButtonVariant } from './types/utils/button-base'
export type { SsoProvider } from './types/components/sso-button/sso-button'
export type { TextFieldType } from './types/components/text-field/text-field'
export { iconData, type IconData, type IconName } from './icon-data.js'
