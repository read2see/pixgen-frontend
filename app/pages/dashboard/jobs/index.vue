<script setup lang="ts">
import type { Job, JobEvent, JobStatus } from '~/types/api'

definePageMeta({
  requiresAuth: true,
  middleware: 'auth'
})

useSeoMeta({
  title: 'Jobs | PixGen',
  description: 'Track and cancel your PixGen generation jobs.'
})

const statusOptions: { label: string, value: JobStatus | 'ALL' }[] = [
  { label: 'All jobs', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Running', value: 'RUNNING' },
  { label: 'Succeeded', value: 'SUCCEEDED' },
  { label: 'Failed', value: 'FAILED' },
  { label: 'Cancelled', value: 'CANCELLED' }
]

const route = useRoute()
const jobsApi = useJobsApi()
const cancelOpen = ref(false)
const cancelJob = ref<Job | null>(null)
const cancelPending = ref(false)
const cancelError = ref('')

function normalizeStatus(value: unknown): JobStatus | 'ALL' {
  return statusOptions.some(option => option.value === value) ? value as JobStatus | 'ALL' : 'ALL'
}

const selectedStatus = computed({
  get: () => normalizeStatus(route.query.status),
  set: (status: JobStatus | 'ALL') => {
    void navigateTo({
      query: {
        ...route.query,
        status: status === 'ALL' ? undefined : status
      }
    })
  }
})

const { data: jobs, pending, error, refresh } = await useAsyncData(
  'my-generation-jobs',
  () => jobsApi.listMine({
    status: selectedStatus.value === 'ALL' ? null : selectedStatus.value
  }),
  {
    default: () => [],
    watch: [selectedStatus]
  }
)

const hasActiveJobs = computed(() => jobs.value.some(job => !isTerminalJobStatus(job.status)))
const streamPath = computed(() => hasActiveJobs.value ? jobsApi.streamMine() : null)

function applyJobEvent(job: Job, event: JobEvent): Job {
  if (job.id !== event.jobId) {
    return job
  }

  return {
    ...job,
    status: event.status ?? job.status,
    progress: event.progress ?? job.progress,
    updatedAt: event.timestamp || job.updatedAt
  }
}

const { streamState, streamError } = useJobStream({
  path: streamPath,
  onEvent: (event) => {
    const existing = jobs.value.find(job => job.id === event.jobId)

    if (!existing) {
      void refresh()
      return
    }

    jobs.value = jobs.value.map(job => applyJobEvent(job, event))
  },
  onFallbackPoll: () => refresh(),
  shouldStop: () => !hasActiveJobs.value
})

function requestCancel(job: Job) {
  cancelError.value = ''
  cancelJob.value = job
  cancelOpen.value = true
}

async function confirmCancel() {
  if (!cancelJob.value) {
    return
  }

  cancelPending.value = true
  cancelError.value = ''

  try {
    await jobsApi.cancel(cancelJob.value.id)
    cancelOpen.value = false
    await refresh()
  } catch (err) {
    cancelError.value = getApiErrorMessage(err, 'Unable to cancel this job.')
  } finally {
    cancelPending.value = false
  }
}
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Jobs"
      description="Review generation progress, queue state, failures, and completed work."
    >
      <template #links>
        <UButton
          to="/dashboard/generate"
          label="New generation"
          icon="i-lucide-wand-sparkles"
        />
      </template>
    </UPageHeader>

    <UPageSection class="pt-8">
      <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex flex-wrap items-center gap-2 text-sm text-muted">
          <span>{{ jobs.length }} {{ jobs.length === 1 ? 'job' : 'jobs' }}</span>
          <UBadge
            v-if="hasActiveJobs"
            color="primary"
            variant="soft"
            :label="streamState === 'polling' ? 'Polling updates' : 'Live updates'"
          />
          <span v-if="streamError">{{ streamError }}</span>
        </div>

        <UFormField
          label="Filter by status"
          name="status"
          class="sm:w-56"
        >
          <select
            v-model="selectedStatus"
            class="w-full rounded-md border border-default bg-default px-3 py-2 text-sm text-highlighted outline-none focus:ring-2 focus:ring-primary"
          >
            <option
              v-for="option in statusOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
        </UFormField>
      </div>

      <AppLoadingState
        v-if="pending"
        title="Loading jobs"
        description="Fetching your generation history."
      />

      <AppErrorState
        v-else-if="error"
        title="Unable to load jobs"
        :description="getApiErrorMessage(error, 'Your jobs could not be loaded.')"
        @retry="refresh"
      />

      <AppEmptyState
        v-else-if="jobs.length === 0"
        icon="i-lucide-list-checks"
        title="No jobs found"
        description="Create a generation job to see progress and history here."
      >
        <UButton
          to="/dashboard/generate"
          label="Start generating"
          icon="i-lucide-wand-sparkles"
        />
      </AppEmptyState>

      <div
        v-else
        class="space-y-4"
      >
        <JobProgressCard
          v-for="job in jobs"
          :key="job.id"
          :job="job"
          @cancel="requestCancel(job)"
        />
      </div>
    </UPageSection>

    <AppConfirmModal
      v-model:open="cancelOpen"
      title="Cancel generation job?"
      :description="cancelJob ? `Job #${cancelJob.id} will stop if it has not already completed.` : 'Cancel this generation job?'"
      confirm-label="Cancel job"
      color="error"
      @confirm="confirmCancel"
    />

    <UAlert
      v-if="cancelError"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      title="Cancel failed"
      :description="cancelError"
      class="fixed bottom-4 right-4 z-50 max-w-md"
    />
  </UContainer>
</template>
