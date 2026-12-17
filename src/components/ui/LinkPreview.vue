<script lang="ts">
let activePreview: { card: HTMLElement; close: () => void } | undefined
</script>

<script setup lang="ts">
import 'skullet/styles.css'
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
const faviconFailed = ref(false)

/** Real favicon of the linked site, served as a rounded square tile. */
const faviconUrl = computed(() => {
  try {
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostOf(props.url))}&sz=64`
  } catch {
    return null
  }
})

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
const linkRef = ref<HTMLAnchorElement | null>(null)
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
        'cursor-pointer',
        props.class,
      )
        " @pointerenter="handlePointerEnter" @focus="handleFocus" @blur="handleBlur">
        <span v-if="$slots.icon || (props.showIcon && iconData) || faviconUrl" class="link-icon-mark inline-block size-3.5 overflow-hidden rounded-[3.5px]" aria-hidden="true">
          <img v-if="faviconUrl && !faviconFailed" :src="faviconUrl" alt="" class="size-full object-cover"
            width="24" height="24" @error="faviconFailed = true">
          <span v-else class="inline-flex size-full items-center justify-center bg-card">
            <slot name="icon">
              <Icon v-if="iconData" :icon="iconData" inline />
            </slot>
          </span>
        </span>
        <span class="link-text underline decoration-1 underline-offset-[3px]">
          <span v-if="props.text">{{ props.text }}</span>
          <slot v-else />
        </span>
      </a>
    </HoverCardTrigger>

    <HoverCardContent
      class="link-preview-panel w-64 max-w-[calc(100vw-1rem)] bg-transparent p-0 outline-hidden data-[state=open]:animate-none data-[state=closed]:animate-none"
      side="top"
      :collision-padding="8"
    >
      <div ref="floatingCard"
        class="link-preview-window overflow-hidden rounded-[10px] bg-card">
      <Skeleton :data="metaData" :sample="SAMPLE_META" :id="previewId" label="Загрузка предпросмотра ссылки" class="link-preview-skullet">
        <template #default="{ data }">
          <div class="w-full overflow-hidden bg-muted">
            <div v-if="!data.ogImage || imageFailed" class="flex aspect-[8/5] w-full items-center justify-center">
              <img v-if="data.favicon" :src="data.favicon" alt="" class="size-10 object-contain">
              <BookClosedIcon v-else class="size-6 text-muted-foreground" />
            </div>
            <img v-else :src="data.ogImage" alt="" class="block w-full"
              @error="imageFailed = true" @click="openLink(props.url)" />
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

/* Preview card floats like a small browser window (zaidmukaddam.com). */
.link-preview-window {
  box-shadow: 0 0 0 1px var(--border), 0 12px 32px -8px rgba(0, 0, 0, 0.35);
}

/* Favicon mark, per zaidmukaddam.com: soft drop shadow in light,
   hairline ring in dark. */
.link-icon-mark {
  vertical-align: -2px;
  margin-right: 5px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.24), 0 0 0 0.5px rgba(0, 0, 0, 0.12);
}

:global(html:not([data-theme='light']) .link-icon-mark) {
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.16);
}

/* Size every slotted or built-in icon uniformly inside the favicon mark. */
.link-icon-mark :deep(svg) {
  width: 10px;
  height: 10px;
}

/* Underline sits in --border, darkens to full ink on hover/focus. */
.link-text {
  text-decoration-color: var(--border);
  transition: text-decoration-color 0.15s ease;
}

a:hover .link-text,
a:focus-visible .link-text {
  text-decoration-color: var(--foreground);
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
