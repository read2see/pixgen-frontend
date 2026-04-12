<script setup lang="ts">
const page = defineModel<number>({ required: true })

defineProps<{
  total: number
  pageSize: number
}>()
</script>

<template>
  <div class="flex justify-center py-6">
    <UPagination
      v-model:page="page"
      :total="total"
      :items-per-page="pageSize"
    />
  </div>
</template>
