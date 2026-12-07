import { Build, Component, Element, Event, type EventEmitter, Prop, forceUpdate, h } from '@stencil/core'

type TabElement = HTMLElement & { panel: string; selected: boolean }
type PanelElement = HTMLElement & { name: string; active: boolean; tabLabel: string }

// A child that isn't upgraded yet has no properties: read its attribute instead.
const panelOf = (tab: HTMLElement) => (tab as TabElement).panel ?? tab.getAttribute('panel') ?? ''
const isSelected = (tab: HTMLElement) => (tab as TabElement).selected ?? tab.hasAttribute('selected')
const nameOf = (panel: HTMLElement) => (panel as PanelElement).name ?? panel.getAttribute('name') ?? ''

/**
 * Tabs: a row of `<ds-tab slot="nav">` elements, each showing the
 * `<ds-tab-panel>` with the matching name.
 * Keyboard: Left/Right arrows move between tabs (mirrored in right-to-left
 * layouts), Home/End jump to the first/last tab.
 *
 * @slot nav - The `<ds-tab>` elements.
 * @slot - The `<ds-tab-panel>` elements.
 * @part tablist - The row of tabs.
 */
@Component({
  tag: 'ds-tabs',
  styleUrls: ['../../styles/base.css', 'tabs.css'],
  shadow: true,
})
export class DsTabs {
  @Element() el!: HTMLElement

  /** Name of the selected panel. Defaults to the tab marked `selected`, or the first tab. */
  @Prop({ mutable: true }) value = ''
  /** Accessible name of the tab list. */
  @Prop() label = ''

  /** When the user selects a tab. `event.detail.value` is the panel's name. */
  @Event({ eventName: 'ds-change', cancelable: false }) dsChange!: EventEmitter<{ value: string }>

  private childObserver?: MutationObserver

  connectedCallback() {
    if (Build.isServer) return
    this.childObserver = new MutationObserver(() => forceUpdate(this.el))
    this.childObserver.observe(this.el, { childList: true })
  }

  disconnectedCallback() {
    this.childObserver?.disconnect()
  }

  private get tabs() {
    return [...this.el.children].filter((child): child is HTMLElement => child.localName === 'ds-tab')
  }

  private get selectedName(): string | undefined {
    const tabs = this.tabs
    const tab = tabs.find((tab) => panelOf(tab) === this.value) ?? tabs.find(isSelected) ?? tabs[0]
    return tab && panelOf(tab)
  }

  /**
   * Marks the selected tab and panel. It runs before every render, also on the server, so
   * the tabs and the selected panel are rendered right: <ds-tabs> renders before its children.
   */
  componentWillRender() {
    const selected = this.selectedName
    const tabs = this.tabs
    for (const tab of tabs) (tab as TabElement).selected = panelOf(tab) === selected
    for (const panel of this.el.children) {
      if (panel.localName !== 'ds-tab-panel') continue
      const name = nameOf(panel as HTMLElement)
      ;(panel as PanelElement).active = name === selected
      ;(panel as PanelElement).tabLabel = tabs.find((tab) => panelOf(tab) === name)?.textContent?.trim() ?? ''
    }
  }

  private select(name: string) {
    if (name === this.selectedName) return
    this.value = name
    this.dsChange.emit({ value: name })
  }

  /** The `<ds-tab>` an event came from. */
  private tabOf(event: Event) {
    return event.composedPath().find((node) => (node as HTMLElement).localName === 'ds-tab' && (node as HTMLElement).parentElement === this.el) as
      | TabElement
      | undefined
  }

  private handleClick = (event: MouseEvent) => {
    const tab = this.tabOf(event)
    if (tab) this.select(panelOf(tab))
  }

  private handleKeydown = (event: KeyboardEvent) => {
    const tabs = this.tabs as TabElement[]
    const tab = this.tabOf(event)
    if (!tab) return
    const current = tabs.indexOf(tab)
    const step = getComputedStyle(this.el).direction === 'rtl' ? -1 : 1
    const targets: Record<string, number> = {
      ArrowRight: current + step,
      ArrowLeft: current - step,
      Home: 0,
      End: tabs.length - 1,
    }
    if (!(event.key in targets)) return
    event.preventDefault()
    const next = tabs[(targets[event.key] + tabs.length) % tabs.length]
    next.focus()
    this.select(panelOf(next))
  }

  render() {
    return [
      <div
        part="tablist"
        class="tablist"
        role="tablist"
        aria-label={this.label || undefined}
        onClick={this.handleClick}
        onKeyDown={this.handleKeydown}
      >
        <slot name="nav"></slot>
      </div>,
      <slot></slot>,
    ]
  }
}
