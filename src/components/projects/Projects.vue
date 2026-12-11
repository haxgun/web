<script setup lang="ts">
import { Section, SectionContent, SectionHeader } from '@/components/sections'
import { ProjectsData } from '@/data/Projects.data'
import GlitchText from '@/components/ui/GlitchText.vue'
import { ProjectsLink } from '.'
</script>

<template>
  <Section>
    <SectionHeader>
      <h2 class="text-base font-normal"><GlitchText text="Проекты" /></h2>
    </SectionHeader>
    <SectionContent class="gap-1">
      <ProjectsLink
        v-for="project in ProjectsData"
        :key="project.title"
        :link="project.link"
        :title="project.title"
        :description="project.description"
        :icon="project.icon"
      />
    </SectionContent>
  </Section>
</template>
