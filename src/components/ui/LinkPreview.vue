<script lang="ts">
let activePreview: { card: HTMLElement; close: () => void } | undefined
</script>

<script setup lang="ts">
import 'skullet/styles.css'
import GlitchText from './GlitchText.vue'
import { Skeleton } from 'skullet/vue'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { useMetaExtractor } from '@/composables'
import { useGlobalMetaCache } from '@/composables/useGlobalMetaCache'
import { cn, openLink } from '@/lib/utils.ts'
import { BookClosedIcon } from '@untitledui-icons/vue/line'
import { Icon } from '@iconify/vue/offline'
import { gsap } from 'gsap'
import { ForesightManager } from 'js.foresight'
import type { HTMLAttributes } from 'vue'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import type { IMetaData } from '@/types/meta.type'
import { linkPreviewIcons, type LinkPreviewIconName } from './link-preview-icons'

const preloadedImages = new Set<string>()
const pendingImagePreloads = new Map<string, Promise<void>>()
const preconnectedOrigins = new Set<string>()

const ensurePreconnect = (href: string) => {
  if (typeof document === 'undefined') return

  try {
    const origin = new URL(href).origin
    if (preconnectedOrigins.has(origin)) return

    preconnectedOrigins.add(origin)

    const link = document.createElement('link')
    link.rel = 'preconnect'
    link.href = origin
    link.crossOrigin = 'anonymous'
    document.head.appendChild(link)
  } catch {
    // Ignore malformed URLs.
  }
}

const preloadImage = async (src: string): Promise<void> => {
  if (preloadedImages.has(src)) return

  const pending = pendingImagePreloads.get(src)
  if (pending) return pending

  ensurePreconnect(src)

  const promise = new Promise<void>((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.fetchPriority = 'high'
    img.onload = () => {
      preloadedImages.add(src)
      pendingImagePreloads.delete(src)
      resolve()
    }
    img.onerror = (err) => {
      pendingImagePreloads.delete(src)
      reject(err)
    }
    img.src = src
  })

  pendingImagePreloads.set(src, promise)
  return promise
}

interface Props {
  url: string
  icon?: LinkPreviewIconName
  text?: string
  textOffset?: number
  showIcon?: boolean
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<Props>(), {
  showIcon: true,
})

const { extractMetaFromUrl } = useMetaExtractor()
const { getCached, setCached, markImagePreloaded } = useGlobalMetaCache()

const metaData = ref<IMetaData | null>(null)
const imageFailed = ref(false)

/**
 * Sample that shapes the first skeleton before any data arrives: same slots
 * as real content (image block, one title line, a few description lines).
 */
const SAMPLE_META: IMetaData = {
  url: '',
  title: 'Example link title',
  description: 'A short description of the linked page, wrapped over a few lines inside the preview card.',
}

const previewId = computed(() => `link-preview-${hostOf(props.url)}`)

const hostOf = (url: string) => {
  try {
    return new URL(url).host
  } catch {
    return url
  }
}

const repoName = computed(() => {
  try {
    if (typeof window !== 'undefined' && window.URL) {
      const urlObj = new window.URL(props.url)
      return urlObj.pathname.split('/').filter(Boolean).join('/')
    } else {
      const match = props.url.match(/github\.com\/([^\/]+\/[^\/]+)/)
      return match ? match[1] : props.url
    }
  } catch {
    return props.url
  }
})

const iconData = computed(() => (props.icon ? linkPreviewIcons[props.icon] : null))

let pendingFetch: Promise<void> | null = null

/** Fetch metadata once; on failure fall back to host title — never a stuck skeleton. */
const fetchMeta = async () => {
  if (metaData.value || pendingFetch) return

  const cacheKey = props.url
  pendingFetch = (async () => {
    const meta = await extractMetaFromUrl(cacheKey)
    const resolved = meta ?? { url: cacheKey, title: hostOf(cacheKey) }
    metaData.value = resolved
    setCached(cacheKey, resolved)

    if (resolved.ogImage) {
      ensurePreconnect(resolved.ogImage)
      void preloadImage(resolved.ogImage)
        .then(() => markImagePreloaded(cacheKey))
        .catch(() => { })
    }
  })()

  try {
    await pendingFetch
  } finally {
    pendingFetch = null
  }
}

const prefetchCached = async () => {
  const cachedData = getCached(props.url)
  if (cachedData) {
    metaData.value = cachedData
    if (cachedData.ogImage) {
      try {
        await preloadImage(cachedData.ogImage)
        markImagePreloaded(props.url)
      } catch { }
    }
    return
  }

  await fetchMeta()
}

// Reka's HoverCard opens on pointer only by default; drive it manually so
// keyboard focus opens and blurring closes the preview too.
const open = ref(false)
const floatingCard = ref<HTMLDivElement | null>(null)

const close = () => { open.value = false }
let travel: gsap.core.Tween | undefined

const handoffPreview = () => {
  const card = floatingCard.value
  if (!open.value || !card || activePreview?.card === card) return

  const previous = activePreview
  activePreview = { card, close }
  if (!previous) return

  const from = previous.card.getBoundingClientRect()
  const to = card.getBoundingClientRect()
  if (previous.card.parentElement) previous.card.parentElement.dataset.previewHandoff = 'outgoing'
  if (card.parentElement) card.parentElement.dataset.previewHandoff = 'incoming'
  previous.close()

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    travel = gsap.from(card, {
      x: from.x - to.x,
      y: from.y - to.y,
      duration: 0.32,
      ease: 'power3.out',
      clearProps: 'transform',
    })
  }
}

watch([open, floatingCard], ([isOpen, card], [, previousCard], onCleanup) => {
  if (!isOpen || !card) {
    if (previousCard && activePreview?.card === previousCard) activePreview = undefined
    travel?.kill()
    travel = undefined
    return
  }

  const wrapper = card.closest<HTMLElement>('[data-reka-popper-content-wrapper]')!
  const moveWhenPositioned = () => {
    // Reka parks the wrapper off-screen until collision-aware placement is ready.
    if (wrapper.style.transform.includes('-200%')) return
    observer.disconnect()
    handoffPreview()
  }
  const observer = new MutationObserver(moveWhenPositioned)
  observer.observe(wrapper, { attributes: true, attributeFilter: ['style'] })
  onCleanup(() => observer.disconnect())
  moveWhenPositioned()
}, { flush: 'post' })

const handleFocus = () => {
  open.value = true
  void prefetchCached()
}

const handleBlur = () => {
  open.value = false
}

const handlePointerEnter = (event: PointerEvent) => {
  if (event.pointerType !== 'touch' && activePreview) open.value = true
  void prefetchCached()
}

let foresightUnregister: (() => void) | null = null

const registerForesight = async () => {
  await nextTick()

  const element = linkRef.value

  if (!element) {
    return
  }

  if (typeof element.getBoundingClientRect !== 'function') {
    return
  }

  if (foresightUnregister) {
    return
  }

  try {
    const { unregister } = ForesightManager.instance.register({
      element: element,
      callback: prefetchCached,
      hitSlop: {
        top: 48,
        left: 48,
        bottom: 48,
        right: 48,
      },
      name: `LinkPreview-${repoName.value || 'unnamed'}`,
    })

    foresightUnregister = unregister
  } catch (err) {
    console.error('Ошибка регистрации ForesightJS:', err)
  }
}

onMounted(() => {
  const cachedData = getCached(props.url)
  if (cachedData) {
    metaData.value = cachedData
  }

  void registerForesight()
})

onUnmounted(() => {
  if (activePreview?.close === close) activePreview = undefined
  travel?.kill()
  if (foresightUnregister) {
    try {
      foresightUnregister()
    } catch (err) {
      console.warn('Ошибка при отмене регистрации ForesightJS:', err)
    }
    foresightUnregister = null
  }
})
</script>

<template>
  <HoverCard :open="open" @update:open="open = $event">
    <HoverCardTrigger as-child>
      <a ref="linkRef" :href="props.url" :class="cn(
        'cursor-pointer font-medium gap-1 py-px px-1 hover:bg-accent hover:rounded-sm transition-all inline-flex items-baseline active:scale-95',
        props.class,
      )
        " @pointerenter="handlePointerEnter" @focus="handleFocus" @blur="handleBlur">
        <span v-if="$slots.icon || (props.showIcon && iconData)" class="inline-flex shrink-0 self-center" aria-hidden="true">
          <slot name="icon">
            <Icon v-if="iconData" :icon="iconData" inline class="size-[0.95em]" />
          </slot>
        </span>
        <span class="underline decoration-dotted decoration-1 underline-offset-4">
          <GlitchText v-if="props.text" :text="props.text" :offset="props.textOffset" />
          <slot v-else />
        </span>
      </a>
    </HoverCardTrigger>

    <HoverCardContent
      class="link-preview-panel w-80 max-w-[calc(100vw-1rem)] bg-transparent p-0 outline-hidden data-[state=open]:animate-none data-[state=closed]:animate-none"
      side="top"
      :collision-padding="8"
    >
      <div ref="floatingCard" class="rounded-lg bg-popover p-4">
      <Skeleton :data="metaData" :sample="SAMPLE_META" :id="previewId" label="Загрузка предпросмотра ссылки" class="link-preview-skullet">
        <template #default="{ data }">
          <div class="mb-4 aspect-[120/63] w-full overflow-hidden rounded-md bg-muted">
            <div v-if="!data.ogImage || imageFailed" class="flex h-full w-full items-center justify-center">
              <BookClosedIcon class="size-6 text-muted-foreground" />
            </div>
            <img v-else :src="data.ogImage" alt="" class="h-full w-full rounded-md object-cover"
              width="320" height="168" @error="imageFailed = true" />
          </div>
          <div class="flex flex-col gap-2">
            <h3 @click="openLink(props.url)"
              class="cursor-pointer line-clamp-1 text-sm font-semibold text-popover-foreground">
              {{ data.title || repoName }}
            </h3>
            <p v-if="data.description" class="line-clamp-3 text-xs text-muted-foreground">
              {{ data.description }}
            </p>
          </div>
        </template>
      </Skeleton>
      </div>
    </HoverCardContent>
  </HoverCard>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  :global(.link-preview-panel[data-state='open']:not([data-preview-handoff])) {
    animation: preview-fade-in 180ms ease-out both;
  }

  :global(.link-preview-panel[data-state='closed']:not([data-preview-handoff='outgoing'])) {
    animation: preview-fade-out 160ms ease-in both;
    pointer-events: none;
  }
}

@keyframes preview-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes preview-fade-out {
  from { opacity: 1; }
  to { opacity: 0; }
}

/* Theme the skeleton with the current shadcn tokens: follows light/dark. */
.link-preview-skullet {
  --skullet-base: color-mix(in oklab, var(--foreground) 10%, transparent);
  --skullet-highlight: color-mix(in oklab, var(--foreground) 30%, transparent);
  --skullet-radius: 0.375rem;
}

.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
