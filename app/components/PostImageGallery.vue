<script setup lang="ts">
import type { Image } from '~/types/api'

withDefaults(defineProps<{
  images: Image[]
  title: string
  compact?: boolean
}>(), {
  compact: false
})
</script>

<template>
  <div
    v-if="images.length"
    :class="images.length === 1 ? 'grid grid-cols-1' : 'grid grid-cols-2 gap-3'"
  >
    <AppImage
      v-for="image in images"
      :id="image.id"
      :key="image.id"
      :alt="`${title} generated image ${image.id}`"
      :aspect-class="compact ? 'aspect-square' : 'aspect-[4/3]'"
    />
  </div>

  <div
    v-else
    class="grid aspect-[4/3] place-items-center rounded-2xl border border-dashed border-default bg-muted/40 text-sm text-muted"
  >
    No images attached
  </div>
</template>
