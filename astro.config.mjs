// import mdx from '@astrojs/mdx'
import node from '@astrojs/node'
import sitemap from '@astrojs/sitemap'
import vue from '@astrojs/vue'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'
import path from 'node:path'
import { renderCvPdf } from './scripts/generate-cv-pdf.ts'
import oscuraDusk from './src/themes/oscura-dusk.json'

function cvPdfDev() {
  return {
    name: 'cv-pdf-dev',
    configureServer(server) {
      let pending
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'GET' || req.url !== '/cv/resume.pdf') return next()

        try {
          const { port } = server.httpServer.address()
          pending ??= renderCvPdf(new URL(`http://127.0.0.1:${port}/cv/`), { javascript: true })
            .finally(() => { pending = undefined })
          const pdf = await pending
          res.setHeader('Content-Type', 'application/pdf')
          res.setHeader('Content-Disposition', 'attachment; filename="Misha-Gusev-CV.pdf"')
          res.end(pdf)
        } catch (error) {
          server.config.logger.error(`CV PDF: ${error.message}`)
          res.statusCode = 500
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.end(`Не удалось создать PDF: ${error.message}`)
        }
      })
    },
  }
}

export default defineConfig({
  site: 'https://haxgun.ru',
  redirects: {
    '/colophon': '/about-site/',
  },
  integrations: [sitemap(), vue() /*, mdx() */],
  vite: {
    plugins: [tailwindcss(), cvPdfDev()],
    resolve: {
      alias: {
        '@': path.resolve('./src'),
      },
    },
  },
  markdown: {
    shikiConfig: {
      theme: oscuraDusk,
    },
  },
  output: 'static',
  adapter: node({
    mode: 'standalone',
  }),
  server: {
    host: '0.0.0.0',
    port: 4321,
  },
})
