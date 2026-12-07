// The icon set as plain SVG markup, without Lit. `ds-icon` and the components draw icons
// from it, and the build writes it out as files (dist/icons/*.svg and dist/icons/sprite.svg)
// for pages that use the icons without the components.

export interface IconData {
  viewBox: string
  /** A line icon: drawn with `stroke="currentColor"`, no fill. Otherwise the shapes set their own colors. */
  line: boolean
  /** The shapes inside the `<svg>`. */
  body: string
}

/** Attributes of a line icon's `<svg>`. */
export const lineAttributes = {
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
} as const

const line = (body: string): IconData => ({ viewBox: '0 0 24 24', line: true, body })

export const iconData = {
  check: line('<path d="M20 6 9 17l-5-5"/>'),
  'check-circle': line('<circle cx="12" cy="12" r="10"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'),
  circle: line('<circle cx="12" cy="12" r="9"/>'),
  close: line('<path d="M18 6 6 18M6 6l12 12"/>'),
  edit: line('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
  error: line('<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>'),
  eye: line('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
  'eye-off': line(
    '<path d="M10.7 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-2.2 3.2M6.6 6.6A17.3 17.3 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="m2 2 20 20"/>',
  ),
  info: line('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'),
  timer: line('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/>'),
  warning: line(
    '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  ),
  // Brand logos keep their colors, as the providers' guidelines require.
  google: {
    viewBox: '0 0 48 48',
    line: false,
    body:
      '<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>' +
      '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>' +
      '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>' +
      '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>',
  },
  microsoft: {
    viewBox: '0 0 21 21',
    line: false,
    body:
      '<rect x="0" y="0" width="10" height="10" fill="#F25022"/>' +
      '<rect x="11" y="0" width="10" height="10" fill="#7FBA00"/>' +
      '<rect x="0" y="11" width="10" height="10" fill="#00A4EF"/>' +
      '<rect x="11" y="11" width="10" height="10" fill="#FFB900"/>',
  },
} satisfies Record<string, IconData>

export type IconName = keyof typeof iconData
