import './cardPreview.css'

// Только для сравнения по ссылке. Не заменяем штатное листание и порядок элементов.
const rows = [2820,3253,5178,5239,5300,5427,5488,5549,5676]
const selectors = rows.map(id => '[data-node="' + id + '"]').concat('.practice-track').join(',')
const phases = {2: [180, 0], 3: [210, 90, 330], 4: [180, 270, 90, 360]}
// Отдельные сценарии для лент. Включаются только в превью ?cards=cross.
const profiles = { '.practice-track': 'cross', '3253': 'circle', '2820': 'circle' }
function ease(t) {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

export function cardPreview(root) {
  const preview = new URLSearchParams(location.search).get('cards')
  if (!['arc','sides','spiral','orbit','vortex','circle','cross'].includes(preview)) return []
  const groups = []
  for (const row of root.querySelectorAll(selectors)) {
    const cards = [...row.children].filter(el => el.dataset.node !== '2821')
    if (cards.length < 2) continue
    const key = row.matches('.practice-track') ? '.practice-track' : row.dataset.node
    const profile = preview === 'cross' ? profiles[key] || 'circle' : preview
    const cross = profile === 'cross' && cards.length === 4
    const mode = profile === 'cross' ? 'circle' : profile
    const vortex = mode === 'vortex'
    const stack = mode === 'spiral' || vortex
    const curved = stack || mode === 'orbit'
    const circle = mode === 'circle' && !!phases[cards.length]
    cards.forEach((box, i) => {
      const side = (i - (cards.length - 1) / 2) * 2 / (cards.length - 1)
      const delay = vortex ? .09 * (1 - Math.abs(side)) : Math.abs(side) * (curved ? .065 : .14)
      box.dataset.assembly = mode
      box.style.setProperty('--side', side)
      box.style.setProperty('--edge', Math.abs(side))
      box.style.setProperty('--alternate', i % 2 ? 1 : -1)
      box.style.setProperty('--slot', i - (cards.length - 1) / 2)
      groups.push({
        box, anchor: row, items: [box], card: true, curved, vortex, circle,
        paint(t) {
          if (circle) {
            const entry = 1 - ease(t / .49)
            const flight = 1 - ease((t - .48) / .52)
            const turn = t < .48 ? t : .48 + .2 * (1 - Math.exp(-5 * (t - .48)))
            const angle = (phases[cards.length][i] - 119 + 203 * turn) * Math.PI / 180
            const exchange = cross && (i === 1 || i === 2)
            // Непрерывная координата пары: меняем стороны до выхода из орбиты.
            const dx = exchange ? Math.sign(side) * (.5 - 1.22 * (1 - ease((t - .22) / .78)) - .65 * entry)
              : Math.cos(angle) * ((cross ? 1.38 : 1.10) + 1.95 * entry) * (cards.length - 1) / 3
            const dy = exchange ? (i === 1 ? -1.29 : .26) + .12 * Math.cos(Math.PI * t)
              : Math.sin(angle) * (1 + .55 * entry)
            box.style.setProperty('--cx', dx.toFixed(5))
            box.style.setProperty('--drift', (exchange ? 1 : cards.length === 4 && Math.abs(side) < .5
              ? 1 - ease((t - .47) / .39) : flight).toFixed(5))
            box.style.setProperty('--cy', dy.toFixed(5))
            box.style.setProperty('--rest', flight.toFixed(5))
            box.style.setProperty('--entry', entry.toFixed(5))
            box.toggleAttribute('data-arriving', flight > .00001)
            return
          }
          const x = Math.max(0, Math.min(1, (t - delay) / ((curved ? 1 : .87) - delay)))
          const rest = (1 - x) ** 2 * (1 + 2 * x)
          if (stack && i === 0) {
            row.style.setProperty('--stack-visibility', Math.min(1, (1 - rest) * 1.6).toFixed(4))
          }
          box.style.setProperty('--rest', rest.toFixed(4))
          box.toggleAttribute('data-arriving', rest > .0001)
        },
        clear() {
          if (circle) for (const key of ['--cx','--cy','--entry','--drift']) box.style.removeProperty(key)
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
