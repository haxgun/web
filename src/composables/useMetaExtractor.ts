import { ref } from "vue";
import type { IMetaData } from "@/types/meta.type";

const REQUEST_TIMEOUT_MS = 8000;

/**
 * Fetches metadata through the same-origin Astro endpoint
 * (`/api/link-preview`), which fetches the target directly under a strict
 * server-side allowlist. The endpoint never returns an error body for
 * allowed URLs — it answers with fallback metadata — so callers always get
 * renderable data and never hold a skeleton permanently.
 */
export function useMetaExtractor() {
	const loading = ref(false);
	const error = ref<string | null>(null);

	const extractMetaFromUrl = async (url: string): Promise<IMetaData | null> => {
		loading.value = true;
		error.value = null;

		try {
			const response = await fetch(
				`/api/link-preview.json?url=${encodeURIComponent(url)}`,
				{ signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) },
			);

			if (!response.ok) throw new Error(`HTTP ${response.status}`);

			return (await response.json()) as IMetaData;
		} catch (err) {
			error.value = "Failed to fetch metadata";
			return null;
		}
	};

	return { extractMetaFromUrl, loading, error };
}
