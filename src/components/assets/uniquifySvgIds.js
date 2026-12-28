export function uniquifySvgIds(markup, prefix) {
  return markup
    .replace(/\sid="([^"]+)"/g, ` id="${prefix}-$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${prefix}-$1)`)
    .replace(/(?:xlink:)?href="#([^"]+)"/g, (match, id) => match.replace(`#${id}`, `#${prefix}-${id}`));
}
