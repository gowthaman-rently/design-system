import { html, type TemplateResult } from 'lit'
import { unsafeSVG } from 'lit/directives/unsafe-svg.js'
import { iconData, lineAttributes, type IconData, type IconName } from './icon-data.js'

export type { IconName } from './icon-data.js'

const draw = ({ viewBox, line, body }: IconData) =>
  line
    ? html`<svg
        viewBox=${viewBox}
        fill=${lineAttributes.fill}
        stroke=${lineAttributes.stroke}
        stroke-width=${lineAttributes['stroke-width']}
        stroke-linecap=${lineAttributes['stroke-linecap']}
        stroke-linejoin=${lineAttributes['stroke-linejoin']}
        aria-hidden="true"
      >${unsafeSVG(body)}</svg>`
    : html`<svg viewBox=${viewBox} aria-hidden="true">${unsafeSVG(body)}</svg>`

/** Every icon as a Lit template: an `<svg>` with `aria-hidden="true"`. */
export const icons = Object.fromEntries(
  Object.entries(iconData).map(([name, data]) => [name, draw(data)]),
) as Record<IconName, TemplateResult>

export const isIconName = (name: string): name is IconName => Object.hasOwn(iconData, name)
