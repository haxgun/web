type Ledge = {
  element: HTMLElement
  x: number
  top: number
  fixed: boolean
  snow: Float32Array
}

const step = 3
const random = (min: number, max: number) => min + Math.random() * (max - min)

function makeFlake(width: number, height: number) {
  const depth = Math.random()
  return {
    x: Math.random() * width,
    y: height ? Math.random() * height : random(-30, -6),
    depth,
    radius: 1.4 + depth ** 2 * 4.8,
    speed: 15 + depth * 52,
    phase: random(0, Math.PI * 2),
    vx: 0,
    vy: 0,
  }
}

function snowSprite(dark: boolean, soft: boolean) {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 32
  const ctx = sprite.getContext('2d')!
  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
  gradient.addColorStop(0, dark ? '#fff' : '#89aac8')
  gradient.addColorStop(0.5, soft ? (dark ? '#deeeff66' : '#b4cde466') : (dark ? '#deeeff' : '#b4cde4'))
  gradient.addColorStop(1, 'transparent')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 32, 32)
  return sprite
}

export function startSnow(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const flakes: ReturnType<typeof makeFlake>[] = []
  const powder: { x: number; y: number; vx: number; vy: number; life: number }[] = []
  let ledges: Ledge[] = []
  let width = 0
  let height = 0
  let frame = 0
  let last = performance.now()
  let dark = false
  let crisp: HTMLCanvasElement
  let soft: HTMLCanvasElement

  function colors() {
    dark = document.documentElement.dataset.theme !== 'light'
    crisp = snowSprite(dark, false)
    soft = snowSprite(dark, true)
  }

  // Measure the first line of text, excluding padding and full-width link hit areas.
  function measure() {
    const old = new Map(ledges.map(l => [l.element, l.snow]))
    ledges = []
    const range = document.createRange()
    const targets = document.querySelectorAll<HTMLElement>('main h1, main h2, main a, [data-snow-title], [data-theme-toggle], home-snow button')
    for (const element of targets) {
      const fixed = element.tagName === 'BUTTON'
      const text = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      let rect = fixed ? element.getBoundingClientRect() : undefined
      while (!rect && text.nextNode()) {
        if (!text.currentNode.textContent?.trim()) continue
        range.selectNodeContents(text.currentNode)
        rect = Array.from(range.getClientRects()).find(r => r.width > 12)
      }
      if (!rect?.width) continue
      const size = Math.ceil(rect.width / step)
      const snow = old.get(element)
      ledges.push({
        element,
        x: rect.left,
        top: fixed ? rect.top + 2 : rect.top + scrollY + 2,
        fixed,
        snow: snow?.length === size ? snow : new Float32Array(size),
      })
    }
  }

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const mobile = width < 640
    const scale = Math.min(devicePixelRatio, mobile ? 1.5 : 2)
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    const count = Math.min(mobile ? 84 : 176, Math.max(48, Math.round(width * height / 6200)))
    flakes.length = 0
    while (flakes.length < count) flakes.push(makeFlake(width, height))
    measure()
  }

  const pointer = { x: 0, y: 0, time: -Infinity }
  function disturb(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    const x = event.clientX
    const y = event.clientY
    const click = event.type === 'pointerdown'
    const dt = event.timeStamp - pointer.time
    const dx = dt < 180 ? x - pointer.x : 0
    const dy = dt < 180 ? y - pointer.y : 0
    Object.assign(pointer, { x, y, time: event.timeStamp })
    if (!click && !dx && !dy) return

    for (const f of flakes) {
      const force = Math.max(0, 1 - Math.hypot(f.x - x, f.y - y) / 92) * f.depth
      f.vx = Math.max(-190, Math.min(190, f.vx + dx * force * 3))
      f.vy = Math.max(-120, Math.min(120, f.vy + dy * force * 2))
    }

    for (const ledge of ledges) {
      const top = ledge.top - (ledge.fixed ? 0 : scrollY)
      if (click) {
        if (!(event.target instanceof Node && ledge.element.contains(event.target))) continue
      } else if (Math.abs(y - top) > 15 + Math.abs(dy)) continue

      for (let i = 0; i < ledge.snow.length; i++) {
        const px = ledge.x + i * step
        const amount = ledge.snow[i]
        if (!amount || (!click && Math.abs(px - x) > 16 + Math.abs(dx))) continue
        ledge.snow[i] = 0
        if (powder.length < 200) powder.push({
          x: px, y: top - amount, vx: random(-55, 55) + Math.max(-100, Math.min(100, dx * 4)),
          vy: random(-85, -25), life: random(1, 2.5),
        })
      }
    }
  }

  function draw(time: number) {
    const dt = Math.min((time - last) / 1000, 0.05)
    last = time
    const t = time / 1000
    const offset = scrollY
    ctx.clearRect(0, 0, width, height)
    const visible = ledges.filter(l => l.fixed || (l.top >= offset && l.top <= offset + height + 12))
    for (const l of visible) {
      const y = l.top - (l.fixed ? 0 : offset)
      ctx.fillStyle = dark ? '#e2efff' : '#b4cce1'
      ctx.globalAlpha = 0.9
      ctx.beginPath()
      ctx.moveTo(l.x, y)
      for (let i = 0; i < l.snow.length; i++) {
        const x = l.x + i * step
        const h = l.snow[i]
        ctx.quadraticCurveTo(x + step / 2, y - h, x + step, y - (h + (l.snow[i + 1] ?? 0)) / 2)
      }
      ctx.lineTo(l.x + step * l.snow.length, y)
      ctx.fill()
      ctx.fillStyle = 'white'
      for (let i = 1; i < l.snow.length; i += 5) {
        if (l.snow[i] < 2) continue
        ctx.globalAlpha = Math.max(0, Math.sin(t * 2 + i + l.x)) ** 16
        const x = l.x + i * step
        const sy = y - l.snow[i] / 2
        ctx.fillRect(x - 2, sy, 4, 1)
        ctx.fillRect(x, sy - 1.5, 1, 4)
      }
    }

    const wind = 12 * Math.sin(t * 0.35) + 5 * Math.sin(t * 0.81)
    const drag = Math.exp(-3 * dt)
    for (const f of flakes) {
      const before = f.y
      f.vx *= drag
      f.vy *= drag
      f.x += (wind + 12 * Math.sin(t * (0.7 + f.depth) + f.phase) + f.vx) * dt
      f.y += (f.speed + f.vy) * dt
      if (f.x < -8) f.x += width + 16
      if (f.x > width + 8) f.x -= width + 16
      if (f.depth > 0.3) {
        for (const l of visible) {
          const index = Math.floor((f.x - l.x) / step)
          if (index < 0 || index >= l.snow.length) continue
          const surface = l.top - (l.fixed ? 0 : offset) - l.snow[index]
          if (before > surface || f.y < surface || Math.random() < 0.32) continue
          for (let i = Math.max(0, index - 2); i <= Math.min(index + 2, l.snow.length - 1); i++) {
            const limit = 6 + 1.5 * Math.sin(i * 0.4 + l.x)
            l.snow[i] = Math.min(limit, l.snow[i] + f.radius / (1 + (index - i) ** 2))
          }
          f.y = height + 10
          break
        }
      }
      if (f.y > height + 8) {
        Object.assign(f, makeFlake(width, 0))
        continue
      }
      const r = f.radius
      ctx.globalAlpha = f.depth < 0.3 ? 0.36 : f.depth > 0.8 ? 0.55 : 0.8
      ctx.drawImage(f.depth > 0.8 ? soft : crisp, f.x - r, f.y - r, r * 2, r * 2)
    }
    for (let i = powder.length - 1; i >= 0; i--) {
      const p = powder[i]
      p.life -= dt
      if (p.life <= 0) {
        powder.splice(i, 1)
        continue
      }
      p.vx *= drag
      p.vy += 180 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      ctx.globalAlpha = Math.min(1, p.life * 2)
      ctx.drawImage(crisp, p.x - 2, p.y - 2, 4, 4)
    }
    frame = requestAnimationFrame(draw)
  }

  colors()
  resize()
  const theme = new MutationObserver(colors)
  theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  const layout = new ResizeObserver(measure)
  layout.observe(document.querySelector('main')!)
  document.fonts.addEventListener('loadingdone', measure)
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', disturb, { passive: true })
  window.addEventListener('pointerdown', disturb, { passive: true })
  function syncVisibility() {
    cancelAnimationFrame(frame)
    if (document.hidden) return
    last = performance.now()
    frame = requestAnimationFrame(draw)
  }
  document.addEventListener('visibilitychange', syncVisibility)
  syncVisibility()

  return () => {
    cancelAnimationFrame(frame)
    document.removeEventListener('visibilitychange', syncVisibility)
    theme.disconnect()
    layout.disconnect()
    document.fonts.removeEventListener('loadingdone', measure)
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', disturb)
    window.removeEventListener('pointerdown', disturb)
  }
}
