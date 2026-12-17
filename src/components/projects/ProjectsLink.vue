<script setup lang="ts">
import type { IProject } from '@/types/projects.type'
const props = defineProps<Pick<IProject, 'link' | 'title' | 'description'>>()
</script>

<template>
  <a
    data-project-link
    class="block rounded-xl"
    :href="props.link"
    target="_blank"
  >
    <span data-highlight-label class="block w-fit px-3 py-1.5">
      <span class="text-foreground">{{ props.title }}</span>
      <span class="ms-2 text-muted-foreground">{{ props.description }}</span>
    </span>
  </a>
</template>
