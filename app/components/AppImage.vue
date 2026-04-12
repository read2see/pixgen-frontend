<script setup lang="ts">
const props = withDefaults(defineProps<{
  id: number
  alt?: string
  aspectClass?: string
}>(), {
  alt: 'Generated image',
  aspectClass: 'aspect-square'
})

const { imageUrl } = useApiClient()
const src = computed(() => imageUrl(props.id))
</script>

<template>
  <div :class="['overflow-hidden rounded-2xl border border-default bg-muted', aspectClass]">
    <img
      :src="src"
      :alt="alt"
      class="size-full object-cover"
      loading="lazy"
    >
  </div>
</template>
