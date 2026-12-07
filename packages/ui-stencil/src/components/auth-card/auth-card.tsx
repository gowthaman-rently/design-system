import { Component, Prop, h } from '@stencil/core'

/**
 * The page layout for sign-in, sign-up, password and verification pages: a card centred
 * on the page, with a logo, a heading, the content and a footer below the card. On narrow
 * screens (under 640px) the card fills the screen.
 *
 * The heading is the page's `<h1>`. The component isn't a landmark: put it inside your
 * layout's `<main>`.
 *
 * @slot - The content, e.g. a form. Direct children are spaced evenly.
 * @slot logo - A logo above the heading, e.g. an `<img>`.
 * @slot footer - Below the card, e.g. `ds-legal-footer`.
 * @part page - The full-page background.
 * @part card - The card.
 * @part header - Wrapper around the logo and the heading.
 * @part heading - The `<h1>`.
 * @part body - Wrapper around the content.
 * @part footer - Wrapper around the footer.
 */
@Component({
  tag: 'ds-auth-card',
  styleUrls: ['../../styles/base.css', 'auth-card.css'],
  shadow: true,
})
export class DsAuthCard {
  /** The page's heading, e.g. "Sign in". */
  @Prop() heading = ''

  render() {
    return (
      <div part="page" class="page">
        <div part="card" class="card">
          <div part="header" class="header">
            <slot name="logo"></slot>
            {this.heading ? (
              <h1 part="heading" class="heading">
                {this.heading}
              </h1>
            ) : null}
          </div>
          <div part="body" class="body">
            <slot></slot>
          </div>
        </div>
        <div part="footer" class="footer">
          <slot name="footer"></slot>
        </div>
      </div>
    )
  }
}
