<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  description?: string
}>(), {
  title: 'Loading',
  description: 'Fetching the latest PixGen data.'
})
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-4 rounded-2xl border border-default bg-muted/30 p-10 text-center">
    <UIcon
      name="i-lucide-loader-circle"
      class="size-8 animate-spin text-primary"
    />
    <div>
      <p class="font-medium text-highlighted">
        {{ title }}
      </p>
      <p class="mt-1 text-sm text-muted">
        {{ description }}
      </p>
    </div>
  </div>
</template>
