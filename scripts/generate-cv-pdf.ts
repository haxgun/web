import { accessSync, constants } from 'node:fs'
import { delimiter, join } from 'node:path'
import { PDFDocument } from 'pdf-lib'
import { launch } from 'puppeteer-core'

function chromiumPath() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH
  for (const dir of (process.env.PATH ?? '').split(delimiter).filter(Boolean)) {
    for (const name of ['chromium', 'chromium-browser']) {
      const path = join(dir, name)
      try {
        accessSync(path, constants.X_OK)
        return path
      } catch {
        // Check the next executable on PATH.
      }
    }
  }
  throw new Error('Install Chromium or set CHROMIUM_PATH to generate the CV PDF.')
}

export async function renderCvPdf(url: URL, { javascript = false } = {}) {
  const browser = await launch({
    executablePath: chromiumPath(),
    args: process.getuid?.() === 0 ? ['--no-sandbox'] : [],
  })
  try {
    const page = await browser.newPage()
    await page.setJavaScriptEnabled(javascript)
    await page.setRequestInterception(true)
    page.on('request', (request) => {
      void (request.url().startsWith(`${url.origin}/`) ? request.continue() : request.abort())
    })
    await page.emulateMediaType('print')
    // The CV PDF is always generated in the light theme, regardless of the
    // system color scheme the headless browser reports or any saved preference.
    await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }])
    await page.evaluateOnNewDocument(() => {
      document.documentElement.dataset.theme = 'light'
    })
    const response = await page.goto(url.href, { waitUntil: 'load' })
    if (!response?.ok()) throw new Error('Could not load the CV page.')

    await page.evaluate(async () => {
      await document.fonts.ready
      const cv = document.querySelector<HTMLElement>('#cv')!
      const ruler = document.createElement('div')
      ruler.style.cssText = 'position: absolute; height: var(--cv-print-height);'
      document.body.append(ruler)
      const height = ruler.getBoundingClientRect().height - 2
      ruler.remove()
      const scale = Math.min(1, height / cv.getBoundingClientRect().height)
      if (scale < 0.8) throw new Error(`The CV needs ${Math.round(scale * 100)}% scale to fit on A4; minimum is 80%.`)
      if (scale < 1) cv.style.zoom = String(scale)
    })

    const bytes = await page.pdf({ preferCSSPageSize: true, printBackground: true })
    const pdf = await PDFDocument.load(bytes)
    if (pdf.getPageCount() !== 1) throw new Error(`Expected a one-page CV, got ${pdf.getPageCount()} pages.`)
    return bytes
  } finally {
    await browser.close()
  }
}

if (import.meta.main) {
  const client = new URL('../dist/client/', import.meta.url)
  const server = Bun.serve({
    hostname: '127.0.0.1',
    port: 0,
    async fetch(request) {
      const path = new URL(request.url).pathname
      const asset = new URL(path === '/cv/' ? 'cv/index.html' : path.slice(1), client)
      if (!asset.href.startsWith(client.href)) return new Response(null, { status: 404 })
      const body = Bun.file(asset)
      return await body.exists() ? new Response(body) : new Response(null, { status: 404 })
    },
  })

  try {
    const bytes = await renderCvPdf(new URL('cv/', server.url))
    await Bun.write(new URL('cv/resume.pdf', client), bytes)
    console.log('Generated /cv/resume.pdf (1 A4 page)')
  } finally {
    await server.stop(true)
  }
}
