<script setup lang="ts">
import type { IProject } from '@/types/projects.type'
import GlitchText from '@/components/ui/GlitchText.vue'
import type { Component } from 'vue'
const props = defineProps<Pick<IProject, 'link' | 'title' | 'description'> & { icon: Component }>()
</script>

<template>
  <a
    class="-mx-3 flex items-center justify-between gap-3 rounded-xl px-3 py-1.5 transition-colors hover:bg-accent focus-visible:bg-accent"
    :href="props.link"
    target="_blank"
  >
    <span class="min-w-0">
      <span class="text-foreground"><GlitchText :text="props.title" /></span>
      <span class="ms-2 text-muted-foreground"><GlitchText :text="props.description" :offset="props.title.length" /></span>
    </span>
    <component :is="props.icon" aria-hidden="true" class="size-4 shrink-0 text-muted-foreground" />
  </a>
</template>
