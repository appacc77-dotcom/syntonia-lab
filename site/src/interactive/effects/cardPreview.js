import './cardPreview.css'

// Не заменяем штатное листание и порядок элементов.
// «Коды состояний» не участвуют в сборке: у иллюстраций есть fx-paint.
const rows = [2820,3253,5178,5239,5300,5361,5676]
const selectors = rows.map(id => '[data-node="' + id + '"]').concat('.practice-track').join(',')
const phases = {2: [180, 0], 3: [210, 90, 330], 4: [180, 270, 90, 360]}
const profiles = {
  default: { '.practice-track': 'sides', '3253': 'spiral', '2820': 'sides',
    pair: 'pair', '5676': 'cascade', formats: 'b', voices: 'b' },
  a: { '3253': 'spiral', '2820': 'arc', pair: 'pair', '5676': 'sides' },
  b: { '3253': 'arc', '2820': 'sides', pair: 'spiral', '5676': 'arc' }
}
function ease(t) {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

export function cardPreview(root) {
  const query = new URLSearchParams(location.search).get('cards')
  if (query === 'off') return []
  const preview = ['arc','sides','spiral','orbit','vortex','circle','cross'].includes(query) ? query : null
  const groups = []
  const comparison = query === 'a' || query === 'b'
  const options = comparison ? profiles[query] : profiles.default
  if (!preview) {
    for (const box of root.querySelectorAll('.format-tabs,.voice-track')) {
      const effect = comparison ? query : options[box.matches('.format-tabs') ? 'formats' : 'voices']
      // Лента отзывов сдвигается при листании, поэтому видимость считаем по её
      // неподвижному окну. Иначе лента «уходит» с экрана и карточки гаснут.
      const frame = box.matches('.voice-track') ? box.parentElement : box
      groups.push({
        box: frame, anchor: frame, items: [frame], card: true,
        paint(t) {
          if (t >= .999) return this.clear()
          box.dataset.sample = effect
          box.style.setProperty('--travel', t.toFixed(4))
        },
        clear() {
          delete box.dataset.sample
          box.style.removeProperty('--travel')
        }
      })
    }
  }
  for (const row of root.querySelectorAll(selectors)) {
    // Даже принудительный режим сравнения не должен двигать «Коды состояний».
    if (row.closest('[data-node="5422"]')) continue
    const cards = [...row.children].filter(el => el.dataset.node !== '2821')
    const key = row.matches('.practice-track') ? '.practice-track' : row.dataset.node
    // «Вернуться к радости» стоит в ряду одна: тихо поднимается, без бокового хода.
    const single = key === '5361'
    if (cards.length < 2 && !single) continue
    const preset = options[key] || profiles.default[key] || (cards.length === 2 ? options.pair : null)
    const profile = single ? 'sides' : preview === 'cross' ? (key === '.practice-track' ? 'cross' : 'circle') : preview || preset
    if (!profile) continue
    const cross = profile === 'cross' && cards.length === 4
    const mode = profile === 'cross' ? 'circle' : profile
    const vortex = mode === 'vortex'
    const stack = mode === 'spiral' || vortex
    const curved = stack || mode === 'orbit'
    const circle = mode === 'circle' && !!phases[cards.length]
    cards.forEach((box, i) => {
      const side = single ? 0 : (i - (cards.length - 1) / 2) * 2 / (cards.length - 1)
      const delay = mode === 'cascade' ? i * .15
        : vortex ? .09 * (1 - Math.abs(side)) : Math.abs(side) * (curved ? .065 : .14)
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
          const duration = mode === 'cascade' ? .64 : (curved ? 1 : .87) - delay
          const x = Math.max(0, Math.min(1, (t - delay) / duration))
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
