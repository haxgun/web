/* Блог временно отключён. Для возврата установите пакеты командой
bun add @astrojs/mdx @astrojs/rss, подключите mdx() в astro.config.mjs,
включите коллекцию blog и снимите расширение .disabled с маршрутов блога и RSS.

import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const blog = defineCollection({
  loader: glob({
    base: './src/content/blog',
*/
//  pattern: '**/*.{md,mdx}',
/*
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    readingTime: z.string().optional(),
    tags: z.array(z.string()).default([]),
    heroImage: z.string().optional(),
  }),
})
*/

export const collections = {
  // blog,
}
