import { Build, Component, Element, Prop, Watch, forceUpdate, h } from '@stencil/core'

/**
 * One panel of `<ds-tabs>`, shown by the `<ds-tab>` whose `panel` matches its `name`.
 *
 * @slot - Panel content.
 * @part base - The panel (`role="tabpanel"`).
 */
@Component({
  tag: 'ds-tab-panel',
  styleUrls: ['../../styles/base.css', 'tab-panel.css'],
  shadow: true,
})
export class DsTabPanel {
  @Element() el!: HTMLElement

  /** Identifies the panel; a `<ds-tab panel>` and `<ds-tabs value>` refer to it by this name. */
  @Prop() name = ''
  /**
   * Whether the panel is shown. Set by `<ds-tabs>` from its `value` (and on the
   * server by the React `Tabs`). Reflected, so CSS can show the selected panel
   * before JavaScript loads.
   */
  @Prop({ reflect: true, mutable: true }) active = true
  /**
   * The text of the panel's tab, used as its accessible name. Set by `<ds-tabs>`.
   * @internal
   */
  @Prop({ attribute: null, mutable: true }) tabLabel = ''

  componentDidLoad() {
    // A panel upgraded after its <ds-tabs> hasn't been read yet: let it sync again.
    if (!Build.isServer) this.syncParent()
  }

  @Watch('name')
  syncParent() {
    // Let the parent <ds-tabs> sync its tabs and panels again.
    const parent = this.el.parentElement
    if (parent?.localName === 'ds-tabs') forceUpdate(parent)
  }

  render() {
    return (
      <div part="base" class="panel" role="tabpanel" tabindex="0" aria-label={this.tabLabel || undefined} hidden={!this.active}>
        <slot></slot>
      </div>
    )
  }
}
