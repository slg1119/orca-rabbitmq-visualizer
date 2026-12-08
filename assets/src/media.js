// Cuts use whole named elements measured by shoot-showcase.mjs. "A:B" includes both
// endpoints, "B@top" ends before B, and adding +/- pixels adjusts the whitespace.
// "header" includes the tab row. "end" is the bottom of the capture.
const SHOTS = '../../.orca/shots/showcase/'

for (const element of document.querySelectorAll('.shot')) {
  const name = element.dataset.src
  const layout = window.LAYOUT?.[name]
  if (!layout) throw new Error(`Missing capture layout for ${name}. Run node scripts/shoot-showcase.mjs.`)

  const scale = Number(element.dataset.scale || 1)
  const width = layout.width * scale
  const position = (anchor, edge) => {
    const [, label, override, offset] = anchor.trim().match(/^(.*?)(?:@(top|bottom))?([+-]\d+)?$/)
    if (label === 'end') return layout.height + Number(offset || 0)
    const bounds = layout[label]
    if (!bounds) throw new Error(`${name}: no anchor named "${label}"`)
    return bounds[override === 'top' ? 0 : override === 'bottom' ? 1 : edge] + Number(offset || 0)
  }
  element.style.width = `${width}px`

  for (const cut of element.dataset.cuts.split(',')) {
    const anchors = cut.trim().split(':')
    const [first, last = first] = anchors
    const start = first === 'header' ? 0 : position(first, 0)
    const finish = first === 'header' && anchors.length === 1 ? position('tabs', 1) : position(last, 1)
    if (start < 0 || finish > layout.height || finish <= start) {
      throw new Error(`${name}: invalid cut "${cut}" (${start}–${finish}, height ${layout.height})`)
    }

    const part = document.createElement('div')
    part.style.height = `${(finish - start) * scale}px`
    const image = new Image()
    image.alt = ''
    image.src = `${SHOTS}${name}.png`
    image.style.top = `${-start * scale}px`
    image.style.width = `${width}px`
    part.append(image)
    element.append(part)
  }
}
