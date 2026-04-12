<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  description?: string
}>(), {
  title: 'Access restricted',
  description: 'Your account does not have permission to open this area.'
})
</script>

<template>
  <UCard>
    <div class="flex flex-col items-center py-10 text-center">
      <UIcon
        name="i-lucide-shield-x"
        class="size-10 text-warning"
      />
      <h2 class="mt-4 text-lg font-semibold text-highlighted">
        {{ title }}
      </h2>
      <p class="mt-2 max-w-md text-sm text-muted">
        {{ description }}
      </p>
      <UButton
        to="/"
        label="Back to feed"
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="soft"
        class="mt-6"
      />
    </div>
  </UCard>
</template>
