import { useEffect } from 'react'

// Секция метода перед подвалом и пять одинаковых вступлений в каталоге.
// Одна координата для пары. Сглаживаем только текст, не прокрутку документа.
const PAIRS = [9048, 5044, 5175, 5424, 5673, 5791].map(id => '[data-node="' + id + '"]').join(',')
const clamp = x => Math.max(0, Math.min(1, x))
const smooth = x => x * x * (3 - 2 * x)

export function useSoftPairs(root) {
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    if (!('IntersectionObserver' in window)) return
    const visible = new Set()
    let frame = 0
    let previous = 0
    let pairs = []

    function render(now) {
      const dt = previous ? Math.min(48, now - previous) : 16
      previous = now
      frame = 0
      const h = window.innerHeight
      const travel = Math.min(520, h * .46)
      // Сначала читаем координаты, потом меняем только отрисовку.
      const samples = [...visible].map(pair => {
        const {top, height} = pair.title.getBoundingClientRect()
        // На высоком телефоне заголовок уже попадает в первый экран.
        // Пока его нельзя прокрутить ниже, не оставляем его в расфокусе.
        const firstScreen = top + window.scrollY + height / 2 <= h
        return [pair, firstScreen ? 1 : clamp((h - top) / travel)]
      })
      for (const [pair, target] of samples) {
        const delta = target - pair.value
        if (Math.abs(delta) < .001) pair.value = target
        else {
          pair.value += delta * (1 - Math.exp(-dt / 105))
          frame ||= requestAnimationFrame(render)
        }
        const t = pair.value
        pair.title.style.setProperty('--reveal', smooth(clamp(t / .9)).toFixed(4))
        pair.copy.style.setProperty('--reveal', smooth(clamp((t - .12) / .88)).toFixed(4))
      }
      if (!frame) previous = 0
    }
    function update() {
      if (visible.size && !frame) frame = requestAnimationFrame(render)
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const pair = pairs.find(item => item.box === entry.target)
        if (!pair) continue
        if (entry.isIntersecting) visible.add(pair)
        else {
          visible.delete(pair)
          pair.value = entry.boundingClientRect.bottom < 0 ? 1 : 0
          pair.title.style.setProperty('--reveal', pair.value)
          pair.copy.style.setProperty('--reveal', pair.value)
        }
      }
      update()
    }, { rootMargin: '180px 0px' })
    function stop() {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      cancelAnimationFrame(frame)
      frame = previous = 0
      visible.clear()
      for (const {box, title, copy} of pairs) {
        delete box.dataset.softPair
        title.style.removeProperty('--reveal')
        copy.style.removeProperty('--reveal')
      }
      pairs = []
    }
    function start() {
      stop()
      if (!motion.matches) return
      for (const box of root.current.querySelectorAll(PAIRS)) {
        const title = box.querySelector(':scope > h2')
        const copy = box.querySelector(':scope > p')
        if (!title || !copy) continue
        const {top, height} = title.getBoundingClientRect()
        const value = top + height / 2 <= innerHeight ? 1 : clamp((innerHeight - top) / Math.min(520, innerHeight * .46))
        const pair = {box, title, copy, value}
        box.dataset.softPair = ''
        pairs.push(pair)
        visible.add(pair)
        observer.observe(box)
      }
      if (!pairs.length) return
      render(performance.now())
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
