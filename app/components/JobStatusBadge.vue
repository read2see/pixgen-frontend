<script setup lang="ts">
import type { JobStatus } from '~/types/api'

defineProps<{
  status: JobStatus
}>()
</script>

<template>
  <UBadge
    :color="getJobStatusColor(status)"
    variant="soft"
    :label="getJobStatusLabel(status)"
  />
</template>
