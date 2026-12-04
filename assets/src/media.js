// Builds each .shot from vertical slices of a panel capture, so lines can be skipped (data-cuts="0-180,206-900").
const SHOTS = '../../.orca/shots/showcase/'
for (const el of document.querySelectorAll('.shot')) {
  const w = Number(el.dataset.w || 640), s = Number(el.dataset.scale || 1)
  const src = SHOTS + el.dataset.src + '.png'
  el.style.width = `${w * s}px`
  for (const range of el.dataset.cuts.split(',')) {
    const [a, b] = range.split('-').map(Number)
    const part = document.createElement('div')
    part.style.height = `${(b - a) * s}px`
    const img = new Image()
    img.src = src
    img.style.top = `${-a * s}px`
    img.style.width = `${w * s}px`
    part.appendChild(img)
    el.appendChild(part)
  }
}
