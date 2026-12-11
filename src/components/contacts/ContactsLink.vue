<script setup lang="ts">
import { type IContact } from '@/types/contacts.type'
import GlitchText from '@/components/ui/GlitchText.vue'
const props = defineProps<IContact>()
</script>

<template>
  <a
    class="flex w-fit cursor-pointer py-1 px-2 -ml-2 text-sm font-normal text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"
    :href="props.url"
  >
    <GlitchText :text="props.name" />
  </a>
</template>
