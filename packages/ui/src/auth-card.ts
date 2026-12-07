import { LitElement, css, html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { baseStyles } from './styles.js'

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
 * @csspart page - The full-page background.
 * @csspart card - The card.
 * @csspart header - Wrapper around the logo and the heading.
 * @csspart heading - The `<h1>`.
 * @csspart body - Wrapper around the content.
 * @csspart footer - Wrapper around the footer.
 */
@customElement('ds-auth-card')
export class DsAuthCard extends LitElement {
  /** The page's heading, e.g. "Sign in". */
  @property() heading = ''

  render() {
    return html`
      <div part="page" class="page">
        <div part="card" class="card">
          <div part="header" class="header">
            <slot name="logo"></slot>
            ${this.heading ? html`<h1 part="heading" class="heading">${this.heading}</h1>` : nothing}
          </div>
          <div part="body" class="body"><slot></slot></div>
        </div>
        <div part="footer" class="footer"><slot name="footer"></slot></div>
      </div>
    `
  }

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .page {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        min-height: 100dvh;
        padding: var(--ds-space-6) var(--ds-space-4);
        background: var(--ds-color-bg);
        color: var(--ds-color-text);
      }

      .card {
        width: 100%;
        max-width: var(--ds-auth-card-width, 28rem);
        padding: 2rem;
        border: 1px solid var(--ds-color-border);
        border-radius: var(--ds-radius-lg);
        background: var(--ds-color-surface);
        box-shadow: var(--ds-shadow-card);
      }

      /*
       * Spacing and centring come from containers in here, not from margins on slotted
       * elements: page CSS beats ::slotted(), and Tailwind's Preflight sets every margin to 0.
       * A slot is display: contents, so an empty logo slot adds no gap.
       */
      .header {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--ds-space-6);
        margin-block-end: var(--ds-space-6);
      }
      ::slotted([slot='logo']) {
        max-height: 2.5rem;
      }

      .heading {
        margin: 0;
        font-size: var(--ds-font-size-xl);
        font-weight: var(--ds-font-weight-bold);
        line-height: 1.25;
        text-align: center;
      }

      .body {
        display: grid;
        /* Not auto: long unbreakable content (an email address) must not widen the card. */
        grid-template-columns: minmax(0, 1fr);
        gap: var(--ds-space-4);
      }

      .footer {
        width: 100%;
        max-width: var(--ds-auth-card-width, 28rem);
        padding-block-start: var(--ds-space-6);
      }

      /* Narrow screens: the card is the page. */
      @media (max-width: 39.99rem) {
        .page {
          justify-content: flex-start;
          padding: 0;
          background: var(--ds-color-surface);
        }
        .card {
          max-width: none;
          padding: var(--ds-space-6) var(--ds-space-4);
          border: 0;
          border-radius: 0;
          box-shadow: none;
        }
        .footer {
          max-width: none;
          padding: 0 var(--ds-space-4) var(--ds-space-6);
        }
      }
    `,
  ]
}

declare global {
  interface HTMLElementTagNameMap {
    'ds-auth-card': DsAuthCard
  }
}
