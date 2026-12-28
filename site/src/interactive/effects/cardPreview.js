import './cardPreview.css'

// Только для сравнения по ссылке. Не заменяем штатное листание и порядок элементов.
const rows = [2820,3253,5178,5239,5300,5427,5488,5549,5676]
const selectors = rows.map(id => '[data-node="' + id + '"]').concat('.practice-track').join(',')

export function cardPreview(root) {
  const mode = new URLSearchParams(location.search).get('cards')
  if (!['arc','sides'].includes(mode)) return []
  const groups = []
  for (const row of root.querySelectorAll(selectors)) {
    const cards = [...row.children].filter(el => el.dataset.node !== '2821')
    cards.forEach((box, i) => {
      const side = (i - (cards.length - 1) / 2) * 2 / (cards.length - 1)
      const delay = Math.abs(side) * .14
      box.dataset.assembly = mode
      box.style.setProperty('--side', side)
      box.style.setProperty('--edge', Math.abs(side))
      box.style.setProperty('--alternate', i % 2 ? 1 : -1)
      groups.push({
        box, anchor: row, items: [box], card: true,
        paint(t) {
          const x = Math.max(0, Math.min(1, (t - delay) / (.87 - delay)))
          const rest = (1 - x) ** 2 * (1 + 2 * x)
          box.style.setProperty('--rest', rest.toFixed(4))
          box.toggleAttribute('data-arriving', rest > .0001)
        },
        clear() {
          delete box.dataset.assembly
          delete box.dataset.arriving
          for (const key of ['--side','--edge','--alternate','--rest']) box.style.removeProperty(key)
        }
      })
    })
  }
  return groups
}
