<script setup lang="ts">
import { attachListHighlight } from '../../lib/listHighlight'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Section, SectionContent, SectionHeader } from '@/components/sections'
import { ProjectsData } from '@/data/Projects.data'
import ProjectsLink from './ProjectsLink.vue'

const list = ref<HTMLElement>()
let cleanup: (() => void) | undefined

onMounted(() => {
  if (list.value) cleanup = attachListHighlight(list.value)
})
onBeforeUnmount(() => cleanup?.())
</script>

<template>
  <Section>
    <SectionHeader>
      <h2 class="font-normal">Проекты</h2>
    </SectionHeader>
    <SectionContent class="gap-1">
      <div ref="list" class="relative isolate -mx-3 flex flex-col gap-1">
        <ProjectsLink
          v-for="project in ProjectsData"
          :key="project.title"
          :link="project.link"
          :title="project.title"
          :description="project.description"
        />
      </div>
    </SectionContent>
  </Section>
</template>
