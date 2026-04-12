<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  color?: 'primary' | 'error' | 'warning' | 'neutral'
}>(), {
  title: 'Confirm action',
  description: 'This action needs your confirmation.',
  confirmLabel: 'Confirm',
  cancelLabel: 'Cancel',
  color: 'primary'
})

const open = defineModel<boolean>('open', { default: false })

const emit = defineEmits<{
  confirm: []
}>()
</script>

<template>
  <UModal
    v-model:open="open"
    :title="title"
    :description="description"
  >
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          :label="cancelLabel"
          color="neutral"
          variant="ghost"
          @click="open = false"
        />
        <UButton
          :label="confirmLabel"
          :color="color"
          @click="emit('confirm')"
        />
      </div>
    </template>
  </UModal>
</template>
