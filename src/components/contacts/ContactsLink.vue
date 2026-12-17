<script setup lang="ts">
import { type IContact } from '@/types/contacts.type'
const props = defineProps<IContact>()
</script>

<template>
  <a
    class="flex w-fit cursor-pointer py-1 px-2 -ml-2 font-normal text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"
    :href="props.url"
  >
    {{ props.name }}
  </a>
</template>
