import * as cheerio from "cheerio";
import type { APIRoute } from "astro";
import type { IMetaData } from "@/types/meta.type";

export const prerender = false;

/**
 * Strict exact-URL allowlist: only these preview targets may be fetched.
 * Fetching direct (no proxy, no redirects) means an attacker-supplied URL
 * never becomes an SSRF vector, and only URLs linked from the site resolve.
 */
const ALLOWED_URLS: Record<string, true> = {
	"https://core.telegram.org/bots/api": true,
	"https://fastapi.tiangolo.com/": true,
	"https://github.com/aiogram/aiogram": true,
	"https://vite.dev/": true,
	"https://github.com/vuejs/core": true,
	"https://github.com/vuejs/pinia": true,
	"https://github.com/vuejs/router": true,
	"https://tailwindcss.com/": true,
	"https://reka-ui.com/": true,
	"https://github.com/ValoryLabs/monorepo": true,
	"https://twir.app/": true,
};

const FETCH_TIMEOUT_MS = 5000;

const hostOf = (url: string) => {
	try {
		return new URL(url).host;
	} catch {
		return url;
	}
};

/** Always usable metadata, so clients never show a permanent skeleton. */
const fallbackMeta = (url: string): IMetaData => ({ url, title: hostOf(url) });

const absolute = (href: string | undefined, base: string) => {
	if (!href) return undefined;
	try {
		const resolved = new URL(href, base);
		return resolved.protocol === "https:" || resolved.protocol === "http:"
			? resolved.href
			: undefined;
	} catch {
		return undefined;
	}
};

export const GET: APIRoute = async ({ request }) => {
	const url = new URL(request.url).searchParams.get("url") ?? "";

	if (!Object.hasOwn(ALLOWED_URLS, url)) {
		return new Response(JSON.stringify({ error: "URL not allowed" }), {
			status: 400,
			headers: { "Content-Type": "application/json" },
		});
	}

	try {
		const response = await fetch(url, {
			// Refuse to follow redirects: the allowlist is the whole trust boundary.
			redirect: "error",
			signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
			headers: {
				"User-Agent":
					"Mozilla/5.0 (compatible; LinkPreview/1.0; +https://haxgun.dev)",
				Accept: "text/html",
			},
		});

		if (!response.ok) throw new Error(`HTTP ${response.status}`);

		const $ = cheerio.load(await response.text());

		const title =
			$('meta[property="og:title"]').attr("content")?.trim() ||
			$("title").first().text().trim() ||
			$('meta[name="title"]').attr("content")?.trim() ||
			undefined;

		const description =
			$('meta[property="og:description"]').attr("content")?.trim() ||
			$('meta[name="description"]').attr("content")?.trim() ||
			undefined;

		const ogImage =
			absolute($('meta[property="og:image"]').attr("content"), url) ??
			absolute($('meta[name="twitter:image"]').attr("content"), url);

		const favicon =
			absolute($('link[rel="icon"]').attr("href"), url) ??
			absolute($('link[rel="shortcut icon"]').attr("href"), url) ??
			absolute($('link[rel="apple-touch-icon"]').attr("href"), url);

		const meta: IMetaData = { url, title, description, ogImage, favicon };
		return new Response(JSON.stringify(meta), {
			status: 200,
			headers: { "Content-Type": "application/json" },
		});
	} catch {
		// Fetch/parse failure: fall back to host title instead of an error,
		// so the client always gets renderable content.
		return new Response(JSON.stringify(fallbackMeta(url)), {
			status: 200,
			headers: { "Content-Type": "application/json" },
		});
	}
};
