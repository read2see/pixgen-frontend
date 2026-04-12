<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  description?: string
  retryLabel?: string
}>(), {
  title: 'Unable to load this view',
  description: 'The request failed. Please try again in a moment.',
  retryLabel: 'Try again'
})

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <UAlert
    color="error"
    variant="subtle"
    icon="i-lucide-circle-alert"
    :title="title"
    :description="description"
    :actions="[{
      label: retryLabel,
      color: 'error',
      variant: 'soft',
      onClick: () => emit('retry')
    }]"
  />
</template>
