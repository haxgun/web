<script setup lang="ts">
import { computed, onMounted, onUnmounted, shallowRef } from 'vue'

const formatter = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Asia/Yekaterinburg',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})
const now = shallowRef<Date>()
const clock = computed(() => {
  if (!now.value) return
  const value = formatter.format(now.value)
  const [hours, minutes, seconds] = value.split(':').map(Number)
  return {
    label: value.slice(0, 5),
    datetime: `${value}+05:00`,
    hour: hours * 30 + minutes / 2,
    minute: minutes * 6 + seconds / 10,
    second: seconds * 6,
  }
})

let timer: ReturnType<typeof setTimeout>
function tick() {
  const time = Date.now()
  now.value = new Date(time)
  timer = setTimeout(tick, 1000 - time % 1000)
}
onMounted(tick)
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div class="perm-clock inline-flex items-center gap-2 text-sm text-muted-foreground" :class="{ 'perm-clock-ready': clock }">
    <svg aria-hidden="true" class="size-4 shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round">
      <circle cx="10" cy="10" r="8" />
      <path d="M10 10V6" :transform="`rotate(${clock?.hour ?? 0} 10 10)`" />
      <path d="M10 10V4.5" :transform="`rotate(${clock?.minute ?? 0} 10 10)`" />
      <path class="stroke-amber-500 motion-reduce:hidden" d="M10 10V4" :transform="`rotate(${clock?.second ?? 0} 10 10)`" />
    </svg>
    <span v-if="clock"><time :datetime="clock.datetime" class="tabular-nums">{{ clock.label }}</time> в Перми</span>
  </div>
</template>

<style scoped>
.perm-clock:not(.perm-clock-ready) {
  visibility: hidden;
}

@media (prefers-reduced-motion: no-preference) {
  .perm-clock-ready {
    animation: clock-appear 420ms ease-out backwards;
  }
}

@keyframes clock-appear {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: none; }
}
</style>
