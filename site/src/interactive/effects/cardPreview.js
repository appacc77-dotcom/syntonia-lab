import './cardPreview.css'

// Только для сравнения по ссылке. Не заменяем штатное листание и порядок элементов.
const rows = [2820,3253,5178,5239,5300,5427,5488,5549,5676]
const selectors = rows.map(id => '[data-node="' + id + '"]').concat('.practice-track').join(',')

export function cardPreview(root) {
  const mode = new URLSearchParams(location.search).get('cards')
  if (!['arc','sides','spiral','orbit','vortex'].includes(mode)) return []
  const vortex = mode === 'vortex'
  const stack = mode === 'spiral' || vortex
  const curved = stack || mode === 'orbit'
  const groups = []
  for (const row of root.querySelectorAll(selectors)) {
    const cards = [...row.children].filter(el => el.dataset.node !== '2821')
    if (cards.length < 2) continue
    cards.forEach((box, i) => {
      const side = (i - (cards.length - 1) / 2) * 2 / (cards.length - 1)
      const delay = vortex ? .09 * (1 - Math.abs(side)) : Math.abs(side) * (curved ? .065 : .14)
      box.dataset.assembly = mode
      box.style.setProperty('--side', side)
      box.style.setProperty('--edge', Math.abs(side))
      box.style.setProperty('--alternate', i % 2 ? 1 : -1)
      box.style.setProperty('--slot', i - (cards.length - 1) / 2)
      groups.push({
        box, anchor: row, items: [box], card: true, curved, vortex,
        paint(t) {
          const x = Math.max(0, Math.min(1, (t - delay) / ((curved ? 1 : .87) - delay)))
          const rest = (1 - x) ** 2 * (1 + 2 * x)
          if (stack && i === 0) {
            row.style.setProperty('--stack-visibility', Math.min(1, (1 - rest) * 1.6).toFixed(4))
          }
          box.style.setProperty('--rest', rest.toFixed(4))
          box.toggleAttribute('data-arriving', rest > .0001)
        },
        clear() {
          if (stack && i === 0) row.style.removeProperty('--stack-visibility')
          delete box.dataset.assembly
          delete box.dataset.arriving
          for (const key of ['--side','--edge','--alternate','--rest','--slot']) box.style.removeProperty(key)
        }
      })
    })
  }
  return groups
}
