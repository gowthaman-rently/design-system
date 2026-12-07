import { Build, Component, Element, Prop, Watch, forceUpdate, h } from '@stencil/core'

/**
 * One tab of `<ds-tabs>`. Its content is the tab's label, so it can include
 * icons or badges. Place it in the tab row with `slot="nav"` (the React `Tab`
 * does this for you).
 *
 * @slot - The tab's label.
 * @part base - The tab (`role="tab"`).
 */
@Component({
  tag: 'ds-tab',
  styleUrls: ['../../styles/base.css', 'tab.css'],
  shadow: true,
})
export class DsTab {
  @Element() el!: HTMLElement

  /** Name of the `<ds-tab-panel>` this tab shows. */
  @Prop() panel = ''
  /**
   * Whether the tab is selected. Set by `<ds-tabs>` from its `value` (and on the
   * server by the React `Tabs`). Reflected, so CSS can style the selected tab.
   */
  @Prop({ reflect: true, mutable: true }) selected = false

  private button?: HTMLButtonElement

  /** Moves focus to the tab. */
  focus(options?: FocusOptions) {
    this.button?.focus(options)
  }

  componentDidLoad() {
    // A tab upgraded after its <ds-tabs> hasn't been read yet: let it sync again.
    if (!Build.isServer) this.syncParent()
  }

  @Watch('panel')
  syncParent() {
    // Let the parent <ds-tabs> sync its tabs and panels again.
    const parent = this.el.parentElement
    if (parent?.localName === 'ds-tabs') forceUpdate(parent)
  }

  render() {
    return (
      <button
        part="base"
        class="tab"
        type="button"
        role="tab"
        aria-selected={this.selected ? 'true' : 'false'}
        tabindex={this.selected ? 0 : -1}
        ref={(el) => (this.button = el)}
      >
        <slot></slot>
      </button>
    )
  }
}
