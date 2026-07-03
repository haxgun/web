# AGENTS.md

## Commands
- Use Bun: `bun run dev`, `bun run build`, `bun run preview`, `bun run check`, `bun run lint`, `bun run format`.
- `bun run lint` runs `eslint . --fix` and can rewrite files.
- `bun run format` only formats `src/`.

## Structure
- `src/pages` owns routes; `src/layouts/BaseLayout.astro` is the site shell.
- `src/components` is the shared UI layer, mostly Vue SFCs.
- `@` resolves to `./src` in `astro.config.mjs`.
- `BaseLayout.astro` already loads global CSS, favicon switching, the tracking script, and `js.foresight`; do not duplicate those in pages.

## Content
- Blog posts live in `src/content/blog/*.mdx` and are validated by `src/content/config.ts`.
- Blog frontmatter must match the schema: `title`, `description`, `publishDate`, optional `updatedDate`, `readingTime`, `tags`, `heroImage`.
- `src/pages/blog/[slug].astro` and `src/pages/rss.xml.js` are driven by that collection.
- Project/contact data is centralized in `src/data/*.data.ts`; edit those instead of hard-coding lists in components.
- Copy is mostly Russian; keep language consistent unless the task says otherwise.

## Runtime
- `astro.config.mjs` is set to `output: 'static'`, but the Docker runtime still serves `./dist/server/entry.mjs` on port `4321`.
- Keep `astro.config.mjs`, `Dockerfile`, and the compose files in sync if you change host, port, or adapter behavior.
- Dev container runs `bun run dev --host`.

## Verify
- Prefer `bun run check` before `bun run build` for validation.
- There is no dedicated test script in `package.json`.
