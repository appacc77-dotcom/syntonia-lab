import { useEffect } from 'react'
import { cardPreview } from './cardPreview.js'

const selector = ids => ids.map(id => '[data-node="' + id + '"]').join(',')
const PAIRS = selector([9048, 5044, 5175, 5424, 5673, 5791])
// На «Методе» рукописная цифра и заголовок идут одной группой (9032, 9037, 9042).
const LEFT = selector([969,974,975,1025,1064,1078,1090,1091,1187,1188,1277,9032,9037,9042,2821,3228,3229,3230,5157])
const RIGHT = selector([1044,1052,1072,1263,9035,9040,9045,3214,3215,3218])
const clamp = x => Math.max(0, Math.min(1, x))
const smooth = x => x * x * (3 - 2 * x)

// Скорость ограничиваем только при появлении. Медленный скролл и обратный
// ход следуют за страницей; при смене направления нет очереди анимаций.
function follow(group, delta, dt) {
  const step = delta * (1 - Math.exp(-dt / 105))
  if (!group.card || delta <= 0) return step
  const travelMs = group.circle ? 1020 : group.curved ? 960 : 860
  return Math.min(step, dt / travelMs)
}

function textGroups(root) {
  const groups = []
  for (const box of root.querySelectorAll(PAIRS)) {
    const title = box.querySelector(':scope > h2')
    const copy = box.querySelector(':scope > p')
    if (title && copy) groups.push({box, anchor: title, items: [title, copy]})
  }
  for (const [direction, query] of [['left', LEFT], ['right', RIGHT]]) {
    for (const box of root.querySelectorAll(query)) {
      groups.push({box, anchor: box, direction, items: [box]})
    }
  }
  return groups
}

// Координата опирается на неподвижный контейнер, а не на смещение карточки.
function progress(group, h) {
  const {top, height} = group.anchor.getBoundingClientRect()
  const y = top + (group.card && group.box !== group.anchor ? group.items[0].offsetTop : 0)
  if (y + scrollY + Math.min(height / 2, 120) <= h) return 1
  const span = group.circle ? .70 * Math.min(780, h * .76)
    : group.vortex ? Math.min(690, h * .66)
    : group.curved ? Math.min(620, h * .58) : Math.min(520, h * .46)
  return clamp((h - y) / span)
}

function draw(group, value) {
  if (group.value === value) return
  group.value = value
  if (group.card) {
    group.paint(value)
    return
  }
  const [title, copy] = group.items
  const first = smooth(clamp(value / (copy ? .9 : 1)))
  title.style.setProperty('--reveal', first.toFixed(4))
  // В покое снимаем фильтр, чтобы текст не оставался на отдельном слое.
  title.toggleAttribute('data-rest', first > .999)
  copy?.style.setProperty('--reveal', smooth(clamp((value - .12) / .88)).toFixed(4))
}

export function useSoftPairs(root) {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    const visible = new Set()
    const groups = new Map()
    let frame = 0
    let previous = 0

    function render(now) {
      const dt = previous ? Math.min(48, now - previous) : 16
      previous = now
      frame = 0
      const h = innerHeight
      const samples = [...visible].map(group => [group, progress(group, h)])
      for (const [group, target] of samples) {
        const delta = target - group.value
        if (Math.abs(delta) < .001) draw(group, target)
        else {
          draw(group, group.value + follow(group, delta, dt))
          frame ||= requestAnimationFrame(render)
        }
      }
      if (!frame) previous = 0
    }
    function update() {
      if (visible.size && !frame) frame = requestAnimationFrame(render)
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        for (const group of groups.get(entry.target) || []) {
          if (entry.isIntersecting) visible.add(group)
          else {
            visible.delete(group)
            draw(group, entry.boundingClientRect.bottom < 0 ? 1 : 0)
          }
        }
      }
      update()
    }, { rootMargin: '220px 0px' })

    function stop() {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      cancelAnimationFrame(frame)
      frame = previous = 0
      visible.clear()
      for (const group of [...groups.values()].flat()) {
        if (group.card) group.clear()
        else {
          delete group.box.dataset.softPair
          delete group.box.dataset.softText
          for (const item of group.items) {
            item.style.removeProperty('--reveal')
            item.removeAttribute('data-rest')
          }
        }
      }
      groups.clear()
    }
    function start() {
      stop()
      if (!motion.matches) return
      const all = [...textGroups(root.current), ...cardPreview(root.current)]
      if (!all.length) return
      const values = all.map(group => progress(group, innerHeight))
      all.forEach((group, i) => {
        if (!group.card) {
          if (group.direction) group.box.dataset.softText = group.direction
          else group.box.dataset.softPair = ''
        }
        // Все участники ленты стартуют вместе, независимо от начального смещения.
        const target = group.card ? group.anchor : group.box
        if (!groups.has(target)) groups.set(target, [])
        groups.get(target).push(group)
        draw(group, values[i])
        observer.observe(target)
      })
      window.addEventListener('scroll', update, {passive: true})
      window.addEventListener('resize', update)
    }
    start()
    motion.addEventListener('change', start)
    return () => {
      motion.removeEventListener('change', start)
      stop()
    }
  }, [root])
}
