<script setup lang="ts">
import { type IContact } from '@/types/contacts.type'
const props = defineProps<IContact>()

const toRgba = (hex: string, alpha: number) => {
  const value = hex.replace('#', '')
  const normalized = value.length === 3 ? value.split('').map((part) => part + part).join('') : value
  const int = Number.parseInt(normalized, 16)

  if (Number.isNaN(int)) return `rgba(255, 255, 255, ${alpha})`

  const r = (int >> 16) & 255
  const g = (int >> 8) & 255
  const b = int & 255

  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

const hoverBackground = toRgba(props.color, 0.15)
</script>

<template>
  <a
    class="text-sm contact-link group w-fit cursor-pointer font-medium gap-1.5 py-1 px-2 -ml-2 hover:rounded-sm transition-colors flex items-center active:scale-95"
    :href="props.url"
    :style="{ color: props.color }"
  >
    <component v-if="props.icon" :is="props.icon" class="size-4 stroke-[2]" />
    <span>{{ props.name }}</span>
  </a>
</template>

<style scoped>
.contact-link {
  transition-property: background-color, color, transform;
}

.contact-link:hover {
  background-color: v-bind(hoverBackground);
}
</style>
