<script setup lang="ts">
import { computed } from 'vue'

const segmenter = new Intl.Segmenter('ru', { granularity: 'grapheme' })
const props = defineProps<{ text: string; offset?: number }>()
const tokens = computed(() => {
  let index = props.offset ?? 0
  return props.text.split(/(\s+)/u).map((text) => ({
    text,
    letters: /\S/u.test(text)
      ? [...segmenter.segment(text)].map(({ segment }) => ({ segment, index: index++ }))
      : null,
  }))
})
</script>

<template>
  <span class="sr-only select-none">{{ props.text }}</span>
  <span aria-hidden="true"><template v-for="(token, i) in tokens" :key="i"><span v-if="token.letters" class="glitch-word"><span v-for="letter in token.letters" :key="letter.index" class="glitch-letter" :style="{ '--letter-delay': letter.index * 8 + 'ms', '--letter-hue': (letter.index * 137 + 25) % 360 }">{{ letter.segment }}</span></span><template v-else>{{ token.text }}</template></template></span>
</template>

<style scoped>
  .glitch-word {
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: no-preference) {
    html[data-home-intro] .glitch-letter {
      position: relative;
      animation: letter-in 200ms steps(1, end) backwards;
      animation-delay: calc(var(--reveal-delay, 0ms) + var(--letter-delay));
    }

    html[data-home-intro] .glitch-letter::after {
      content: '';
      position: absolute;
      inset: .23em 0 .1em;
      pointer-events: none;
      opacity: 0;
      background: oklch(.72 .2 var(--letter-hue));
      animation: letter-flash 200ms steps(1, end) backwards;
      animation-delay: inherit;
    }

    [data-animate]:focus-within .glitch-letter {
      color: inherit !important;
    }

    [data-animate]:focus-within .glitch-letter::after {
      opacity: 0 !important;
    }
  }

  @keyframes letter-in {
    0% { color: transparent; }
    40% { color: oklch(.72 .2 var(--letter-hue)); }
    70% { color: oklch(.72 .2 calc(var(--letter-hue) + 60)); }
    100% { color: inherit; }
  }

  @keyframes letter-flash {
    0% { opacity: 0; }
    10% { opacity: .85; }
    40% { opacity: 0; }
  }
</style>
