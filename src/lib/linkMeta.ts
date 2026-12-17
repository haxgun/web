import type { IMetaData } from '@/types/meta.type'

export async function extractMetaFromUrl(url: string): Promise<IMetaData | null> {
  try {
    const response = await fetch(`/api/link-preview.json?url=${encodeURIComponent(url)}`, {
      signal: AbortSignal.timeout(8000),
    })
    return response.ok ? await response.json() : null
  } catch {
    return null
  }
}
