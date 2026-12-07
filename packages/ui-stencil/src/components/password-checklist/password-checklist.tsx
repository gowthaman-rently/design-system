import { AttachInternals, Build, Component, Element, Event, type EventEmitter, Prop, State, h } from '@stencil/core'
import { icon } from '../../utils/icons'

interface Rule {
  text: string
  pattern?: RegExp
  /** "Passwords match": the password field and the confirmation field are equal. */
  match: boolean
  met: boolean
}

/** A `ds-text-field` or a native `<input>`. */
type Field = HTMLElement & { value: string; setCustomValidity?: (message: string) => void }

const compile = (source: string | undefined) => {
  if (source === undefined) return undefined
  try {
    return new RegExp(source)
  } catch {
    console.warn(`ds-password-checklist: invalid data-pattern ${JSON.stringify(source)}; the rule is ignored.`)
    return undefined
  }
}

/**
 * The requirements for a new password, ticked off as the user types. Write the rules as a
 * list inside it; before the JavaScript loads, that list shows as it is:
 *
 * ```html
 * <ds-password-checklist for="password" confirm="password-confirmation">
 *   <ul>
 *     <li data-pattern=".{8,}">At least 8 characters</li>
 *     <li data-pattern="[A-Z]">An uppercase letter</li>
 *     <li data-pattern="[0-9]">A number</li>
 *     <li data-match>Passwords match</li>
 *   </ul>
 * </ds-password-checklist>
 * ```
 *
 * `data-pattern` is a regular expression the password must contain a match for.
 * `data-match` means the password and confirmation fields are equal.
 *
 * It also keeps the fields' validity in sync, so the form won't submit until the password
 * meets every rule and the confirmation matches: it calls `setCustomValidity()` on the
 * password field (`invalid-message`) and the confirmation field (`mismatch-message`), which
 * show their messages after a submit attempt. Don't set custom validity on these fields
 * yourself. `valid` and the `ds-change` event say whether everything is met.
 *
 * Screen readers hear each rule's state in the list, and changes are announced a moment
 * after the user stops typing.
 *
 * @slot - The list of rules. It isn't shown once the component has loaded; the component shows its own copy.
 * @part list - The rendered list.
 * @part rule - Each rule.
 */
@Component({
  tag: 'ds-password-checklist',
  styleUrls: ['../../styles/base.css', 'password-checklist.css'],
  shadow: true,
})
export class DsPasswordChecklist {
  @Element() el!: HTMLElement
  @AttachInternals() internals!: ElementInternals

  /** `id` of the password field (`ds-text-field` or `<input>`). */
  @Prop() for = ''
  /** `id` of the confirmation field, if there is one. */
  @Prop() confirm = ''
  /** Hide the list until the password field gets focus or has a value. */
  @Prop({ attribute: 'show-on-focus' }) showOnFocus = false
  /** The password field's validation message while a rule isn't met. Translate it for other languages. */
  @Prop({ attribute: 'invalid-message' }) invalidMessage = "Your password doesn't meet all the requirements."
  /** The confirmation field's validation message while it doesn't match. */
  @Prop({ attribute: 'mismatch-message' }) mismatchMessage = "Passwords don't match."
  /** Read by screen readers after a rule that's met. */
  @Prop({ attribute: 'met-label' }) metLabel = 'done'
  /** Read by screen readers after a rule that isn't met. */
  @Prop({ attribute: 'unmet-label' }) unmetLabel = 'not done yet'

  /** When `valid` changes. `event.detail.valid` is the new value. */
  @Event({ eventName: 'ds-change', cancelable: false }) dsChange!: EventEmitter<{ valid: boolean }>

  @State() rules: Rule[] = []
  @State() revealed = false
  @State() announcement = ''

  private root?: Document | ShadowRoot
  private observer?: MutationObserver
  private lastValid?: boolean
  private pendingAnnouncements = new Map<string, boolean>()
  private announceTimer?: ReturnType<typeof setTimeout>

  /** Whether the password meets every rule (and matches the confirmation field, if there is one). */
  get valid() {
    return this.lastValid ?? false
  }

  connectedCallback() {
    // The server can't read the rules or the fields: it renders the author's list in the slot.
    if (Build.isServer) return
    // Listen on the document (or shadow root) rather than on the fields: they may be added
    // after this element, or replaced, e.g. by Turbo.
    this.root = this.el.getRootNode() as Document | ShadowRoot
    this.root.addEventListener('input', this.handleInput)
    this.root.addEventListener('focusin', this.handleFocusIn)
    this.root.addEventListener('reset', this.handleReset)
    this.observer = new MutationObserver(() => this.readRules())
    this.observer.observe(this.el, { childList: true, subtree: true, characterData: true, attributes: true })
    this.readRules()
    // A field that isn't upgraded yet has no `value` or `setCustomValidity()`; check again once it is.
    for (const field of [this.field, this.confirmField]) {
      if (field?.matches(':not(:defined)')) customElements.whenDefined(field.localName).then(() => this.evaluate(false))
    }
  }

  disconnectedCallback() {
    if (Build.isServer) return
    this.root?.removeEventListener('input', this.handleInput)
    this.root?.removeEventListener('focusin', this.handleFocusIn)
    this.root?.removeEventListener('reset', this.handleReset)
    this.observer?.disconnect()
    clearTimeout(this.announceTimer)
    // Don't leave the fields invalid once the rules are gone.
    this.field?.setCustomValidity?.('')
    this.confirmField?.setCustomValidity?.('')
  }

  private get field() {
    return this.for ? (this.root?.getElementById(this.for) as Field | null) : null
  }

  private get confirmField() {
    return this.confirm ? (this.root?.getElementById(this.confirm) as Field | null) : null
  }

  private readRules() {
    this.rules = [...this.el.querySelectorAll('li')].map((item) => ({
      text: (item.textContent ?? '').trim().replace(/\s+/g, ' '),
      pattern: compile(item.dataset.pattern),
      match: item.hasAttribute('data-match'),
      met: false,
    }))
    this.evaluate(false)
  }

  private handleInput = (event: Event) => {
    const id = (event.target as Element | null)?.id
    if (id && (id === this.for || id === this.confirm)) this.evaluate(true)
  }

  private handleFocusIn = (event: Event) => {
    if (this.for && (event.target as Element | null)?.id === this.for) this.revealed = true
  }

  private handleReset = () => {
    // The reset event comes before the fields are reset.
    setTimeout(() => this.evaluate(false))
  }

  private evaluate(announce: boolean) {
    const field = this.field
    const confirmField = this.confirmField
    const value = String(field?.value ?? '')
    const confirmValue = String(confirmField?.value ?? '')

    const changed: Rule[] = []
    this.rules = this.rules.map((rule) => {
      const met = rule.match ? value !== '' && value === confirmValue : rule.pattern ? rule.pattern.test(value) : true
      if (met !== rule.met) changed.push({ ...rule, met })
      return { ...rule, met }
    })

    const rulesMet = this.rules.every((rule) => rule.match || rule.met)
    const matches = !confirmField || value === confirmValue
    // An empty field is left to `required`.
    field?.setCustomValidity?.(value && !rulesMet ? this.invalidMessage : '')
    confirmField?.setCustomValidity?.(confirmValue && !matches ? this.mismatchMessage : '')

    if (value) this.revealed = true
    const valid = value !== '' && rulesMet && matches
    if (this.lastValid !== undefined && valid !== this.lastValid) this.dsChange.emit({ valid })
    this.lastValid = valid

    if (announce && changed.length) this.queueAnnouncement(changed)
  }

  componentDidRender() {
    // While `show-on-focus` hides the list, take no space at all, so a grid or flex gap
    // around the component doesn't double up.
    const collapsed = this.showOnFocus && !this.revealed && this.rules.length > 0
    try {
      if (collapsed) this.internals.states.add('collapsed')
      else this.internals.states.delete('collapsed')
    } catch {
      // Browsers without custom states (before 2024) keep the gap.
    }
  }

  /** Announces rules that changed once the user pauses, not on every keystroke. */
  private queueAnnouncement(changed: Rule[]) {
    for (const rule of changed) this.pendingAnnouncements.set(rule.text, rule.met)
    clearTimeout(this.announceTimer)
    this.announceTimer = setTimeout(() => {
      this.announcement = [...this.pendingAnnouncements]
        .map(([text, met]) => `${text}: ${met ? this.metLabel : this.unmetLabel}`)
        .join('. ')
      this.pendingAnnouncements.clear()
    }, 700)
  }

  render() {
    // Before the rules are read (server rendering), show the author's list.
    if (!this.rules.length) return <slot></slot>
    return [
      <ul part="list" class="list" hidden={this.showOnFocus && !this.revealed}>
        {this.rules.map((rule) => (
          <li part="rule" class={rule.met ? 'rule met' : 'rule'}>
            <span class="icon">{icon(rule.met ? 'check' : 'circle')}</span>
            <span>
              {rule.text}
              <span class="visually-hidden"> ({rule.met ? this.metLabel : this.unmetLabel})</span>
            </span>
          </li>
        ))}
      </ul>,
      <div class="visually-hidden" aria-live="polite">
        {this.announcement}
      </div>,
    ]
  }
}
