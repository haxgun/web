<script setup lang="ts">
import PermClock from '@/components/ui/PermClock.vue'
import { Contacts } from '@/components/contacts'
import { Twir, Valory } from '@/components/icons/logotypes'
import { Projects } from '@/components/projects'
import { GitHubContributions, LinkPreview } from '@/components/ui'
import { useProfileAnimation } from '@/composables/useProfileAnimation'
import { onMounted, ref } from 'vue'

const nameRef = ref<HTMLElement>()
const roleRef = ref<HTMLElement>()
const contactsRef = ref<HTMLElement>()
const descriptionRefs = ref<HTMLElement[]>([])
const githubRef = ref<HTMLElement>()
const projectsRef = ref<HTMLElement>()

const { animateProfile } = useProfileAnimation()

const setDescriptionRef = (el: HTMLElement | null, index: number) => {
  if (el) {
    descriptionRefs.value[index] = el
  }
}

onMounted(() => {
  const elements = {
    name: nameRef.value,
    role: roleRef.value,
    contacts: contactsRef.value,
    descriptions: descriptionRefs.value.filter(Boolean),
    github: githubRef.value,
    projects: projectsRef.value,
  }

  animateProfile(elements)
})
</script>

<template>
  <main class="max-w-screen-md z-10 antialiased w-full mx-auto h-dvh">
    <div class="h-full grow px-5 md:pt-16 flex flex-col justify-center">
      <div class="h-full flex flex-col gap-3">
        <div class="flex gap-4 md:items-center mb-4 mt-8 md:mt-4">
          <div class="flex flex-col gap-1 flex-1">
            <div ref="nameRef"
              class="inline-flex gap-1.5 items-center font-medium text-xl pointer-events-none text-[oklch(94.9%_0_0)]">
              Миша Гусев
            </div>
            <div ref="roleRef" class="text-[oklch(77.3%_0_0)]">Full-stack разработчик</div>
            <div ref="contactsRef">
              <Contacts />
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-3 text-[oklch(77.3%_0_0)]">
          <div :ref="(el) => setDescriptionRef(el, 0)">
            Я <strong class="font-medium text-[oklch(94.9%_0_0)]">разработчик</strong>, которому нравится создавать
            <strong class="font-medium text-[oklch(94.9%_0_0)]">современные инструменты</strong> и удобные интерфейсы.
          </div>

          <div :ref="(el) => setDescriptionRef(el, 1)">
            Начал делать сайты ещё в школе на <strong class="font-medium text-[oklch(94.9%_0_0)]">HTML и CSS</strong>,
            в университете создавал <strong class="font-medium text-[oklch(94.9%_0_0)]">ботов для автоматизации</strong>.
            Позже работал с backend-разработкой и сосредоточился на том, что нравится больше —
            <strong class="font-medium text-[oklch(94.9%_0_0)]">frontend-разработке</strong>.
          </div>

          <div :ref="(el) => setDescriptionRef(el, 2)">
            Долгое время работал на <strong class="font-medium text-[oklch(94.9%_0_0)]">фрилансе</strong>:
            разрабатывал ботов для разных мессенджеров и создавал
            <strong class="font-medium text-[oklch(94.9%_0_0)]">одностраничные и многостраничные сайты</strong>
            с интерактивными интерфейсами. Широкий опыт помогает мне уверенно работать на стыке
            <strong class="font-medium text-[oklch(94.9%_0_0)]">frontend и backend</strong>.
          </div>

          <div :ref="(el) => setDescriptionRef(el, 3)" class="flex flex-wrap items-center gap-1">
            Сейчас работаю над проектом
            <LinkPreview url="https://github.com/ValoryLabs/monorepo" class="text-red-500 hover:bg-red-500/15">
              <Valory :size="19" />
              VALORY
            </LinkPreview>
          </div>

          <div :ref="(el) => setDescriptionRef(el, 4)" class="flex flex-wrap items-center gap-1">
            Также вношу вклад в
            <LinkPreview url="https://twir.app/" class="text-[#4F69FD] hover:bg-[#4F69FD]/15">
              <Twir :size="19" />
              Twir
            </LinkPreview>
          </div>
        </div>

        <div ref="githubRef">
          <GitHubContributions username="haxgun" />
        </div>

        <div ref="projectsRef">
          <Projects />
        </div>
        <div class="pt-8 pb-4">
          <PermClock />
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
main {
  will-change: filter, transform, opacity;
}

[ref] {
  will-change: filter, transform, opacity;
}

:deep(.link-preview) {
  transition: background-color 0.2s ease;
}
</style>
