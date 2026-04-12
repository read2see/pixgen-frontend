<script setup lang="ts">
withDefaults(defineProps<{
  icon?: string
  title?: string
  description?: string
}>(), {
  icon: 'i-lucide-image-off',
  title: 'Nothing here yet',
  description: 'Once PixGen has data to show, it will appear here.'
})
</script>

<template>
  <UCard>
    <div
      class="flex flex-col items-center py-10 text-center"
    >
      <UIcon
        :name="icon"
        class="size-10 text-muted"
      />
      <h2
        class="mt-4 text-lg font-semibold text-highlighted"
      >
        {{ title }}
      </h2>
      <p
        class="mt-2 max-w-md text-sm text-muted"
      >
        {{ description }}
      </p>
      <div
        v-if="$slots.default"
        class="mt-6"
      >
        <slot />
      </div>
    </div>
  </UCard>
</template>
