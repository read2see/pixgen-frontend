<script setup lang="ts">
import type { Job } from '~/types/api'

const props = withDefaults(defineProps<{
  job: Job
  allowCancel?: boolean
  showDetails?: boolean
}>(), {
  allowCancel: true,
  showDetails: true
})

const progressValue = computed(() => Math.min(Math.max(props.job.progress ?? 0, 0), 100))
const canCancel = computed(() => props.allowCancel && ['PENDING', 'RUNNING'].includes(props.job.status) && !props.job.cancelRequested)
const statusLabel = computed(() => props.job.cancelRequested ? 'Cancel requested' : getJobStatusLabel(props.job.status))
const statusColor = computed(() => props.job.cancelRequested ? 'warning' : getJobStatusColor(props.job.status))
const isProgressActive = computed(() => ['PENDING', 'RUNNING'].includes(props.job.status))
const isProgressLoading = computed(() => isProgressActive.value && progressValue.value === 0)
const progressColorClass = computed(() => props.job.cancelRequested ? 'bg-warning' : 'bg-primary')
const waitLabel = computed(() => {
  if (props.job.queuePosition !== null && props.job.queuePosition !== undefined) {
    return `Queue position ${props.job.queuePosition}`
  }

  if (props.job.estimatedWaitMs !== null && props.job.estimatedWaitMs !== undefined) {
    return `Estimated wait ${Math.ceil(props.job.estimatedWaitMs / 1000)}s`
  }

  return null
})

defineEmits<{
  cancel: []
}>()
</script>

<template>
  <UCard>
    <div class="space-y-5">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <UBadge
              :color="statusColor"
              variant="soft"
              :label="statusLabel"
            />
          </div>
          <h2 class="mt-3 text-xl font-semibold text-highlighted">
            Job #{{ job.id }}
          </h2>
          <p class="mt-1 line-clamp-3 text-sm text-muted">
            {{ job.prompt }}
          </p>
        </div>

        <div class="flex gap-2">
          <UButton
            v-if="showDetails"
            :to="`/dashboard/jobs/${job.id}`"
            label="Details"
            icon="i-lucide-arrow-right"
            color="neutral"
            variant="soft"
          />
          <UButton
            v-if="canCancel"
            label="Cancel"
            icon="i-lucide-ban"
            color="error"
            variant="soft"
            @click="$emit('cancel')"
          />
        </div>
      </div>

      <div>
        <div class="mb-2 flex items-center justify-between text-sm">
          <span class="text-muted">Progress</span>
          <span class="font-medium text-highlighted">{{ progressValue }}%</span>
        </div>
        <div class="h-2 overflow-hidden rounded-full bg-muted">
          <div
            v-if="isProgressLoading"
            class="job-progress-loading h-full rounded-full"
          />
          <div
            v-else
            :class="[
              'h-full rounded-full transition-all',
              progressColorClass
            ]"
            :style="{ width: `${progressValue}%` }"
          />
        </div>
      </div>

      <dl class="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt class="text-muted">
            Model
          </dt>
          <dd class="font-medium text-highlighted">
            {{ job.modelId || 'Pending' }}
          </dd>
        </div>
        <div>
          <dt class="text-muted">
            Cost
          </dt>
          <dd class="font-medium text-highlighted">
            {{ job.creditsCost }} credits
          </dd>
        </div>
        <div>
          <dt class="text-muted">
            Created
          </dt>
          <dd class="font-medium text-highlighted">
            {{ formatDateTime(job.createdAt) }}
          </dd>
        </div>
        <div>
          <dt class="text-muted">
            Queue
          </dt>
          <dd class="font-medium text-highlighted">
            {{ waitLabel || 'Not queued' }}
          </dd>
        </div>
      </dl>

      <UAlert
        v-if="job.errorMessage"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        title="Generation failed"
        :description="job.errorMessage"
      />
    </div>
  </UCard>
</template>

<style scoped>
.job-progress-loading {
  width: 100%;
  background-color: var(--ui-primary);
  background-image:
    linear-gradient(45deg, rgb(255 255 255 / 22%) 25%, transparent 25%),
    linear-gradient(-45deg, rgb(255 255 255 / 22%) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, rgb(255 255 255 / 22%) 75%),
    linear-gradient(-45deg, transparent 75%, rgb(255 255 255 / 22%) 75%);
  background-position:
    0 0,
    0 0.5rem,
    0.5rem -0.5rem,
    -0.5rem 0;
  background-size: 1rem 1rem;
  animation: job-progress-checker 900ms linear infinite;
}

@keyframes job-progress-checker {
  to {
    background-position:
      1rem 0,
      1rem 0.5rem,
      1.5rem -0.5rem,
      0.5rem 0;
  }
}
</style>
