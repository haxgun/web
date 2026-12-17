import { gsap } from 'gsap'

export function attachListHighlight(list: HTMLElement) {
  const highlight = document.createElement('div')
  highlight.className = 'pointer-events-none absolute left-0 top-0 -z-10 max-w-full rounded-xl bg-accent opacity-0'
  highlight.setAttribute('aria-hidden', 'true')
  list.prepend(highlight)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new AbortController()
  const options = { signal: events.signal }
  let active: HTMLElement | undefined

  function show(event: PointerEvent | FocusEvent) {
    if ('pointerType' in event && event.pointerType === 'touch') return
    const item = event.currentTarget
    if (!(item instanceof HTMLElement) || item === active) return

    const label = item.querySelector<HTMLElement>('[data-highlight-label]') ?? item
    const bounds = { y: item.offsetTop, width: label.offsetWidth, height: item.offsetHeight }
    if (!active) gsap.set(highlight, bounds)
    gsap.to(highlight, {
      ...bounds,
      autoAlpha: 1,
      duration: reduced.matches ? 0 : active ? 0.3 : 0.15,
      ease: 'power3.out',
      overwrite: true,
    })
    active = item
  }

  function hide(event: PointerEvent | FocusEvent) {
    if (event.relatedTarget instanceof Node && list.contains(event.relatedTarget)) return
    gsap.to(highlight, { autoAlpha: 0, duration: reduced.matches ? 0 : 0.15, overwrite: true })
    active = undefined
  }

  for (const link of list.querySelectorAll('a')) {
    link.addEventListener('pointerenter', show, options)
    link.addEventListener('focus', show, options)
  }
  list.addEventListener('pointerleave', hide, options)
  list.addEventListener('focusout', hide, options)

  return () => {
    events.abort()
    gsap.killTweensOf(highlight)
    highlight.remove()
  }
}
