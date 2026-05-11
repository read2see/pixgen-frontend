<script setup lang="ts">
import type { Job, JobEvent } from '~/types/api'

definePageMeta({
  requiresAuth: true,
  middleware: 'auth'
})

const route = useRoute()
const jobId = computed(() => Number(route.params.id))

if (!Number.isFinite(jobId.value) || jobId.value <= 0) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Job not found'
  })
}

const jobsApi = useJobsApi()
const imagesApi = useImagesApi()
const cancelPending = ref(false)
const cancelError = ref('')

const { data: job, pending, error, refresh } = await useAsyncData(
  `job-${jobId.value}`,
  () => jobsApi.get(jobId.value)
)

const { data: images, refresh: refreshImages } = await useAsyncData(
  `job-${jobId.value}-images`,
  () => imagesApi.listMine(),
  {
    default: () => []
  }
)

const jobImages = computed(() => images.value.filter(image => image.jobId === job.value?.id))
const activeJob = computed(() => job.value && !isTerminalJobStatus(job.value.status) ? job.value : null)
const canRequestCancel = computed(() => Boolean(activeJob.value && !activeJob.value.cancelRequested))
const streamPath = computed(() => activeJob.value ? jobsApi.streamOne(activeJob.value.id) : null)
const pageTitle = computed(() => job.value ? `Job #${job.value.id} | PixGen` : 'Job | PixGen')

useSeoMeta({
  title: () => pageTitle.value,
  description: 'View generation job status and generated images.'
})

function applyJobEvent(currentJob: Job, event: JobEvent): Job {
  if (currentJob.id !== event.jobId) {
    return currentJob
  }

  return {
    ...currentJob,
    status: event.status ?? currentJob.status,
    progress: event.progress ?? currentJob.progress,
    updatedAt: event.timestamp || currentJob.updatedAt
  }
}

const { streamState, streamError } = useJobStream({
  path: streamPath,
  onEvent: (event) => {
    if (job.value) {
      job.value = applyJobEvent(job.value, event)

      if (job.value.status === 'SUCCEEDED') {
        void refreshImages()
      }
    }
  },
  onFallbackPoll: async () => {
    await refresh()

    if (job.value?.status === 'SUCCEEDED') {
      await refreshImages()
    }
  },
  shouldStop: () => !job.value || isTerminalJobStatus(job.value.status)
})

async function cancelJob() {
  if (!job.value) {
    return
  }

  cancelPending.value = true
  cancelError.value = ''

  try {
    await jobsApi.cancel(job.value.id)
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
    <AppLoadingState
      v-if="pending"
      title="Loading job"
      description="Fetching generation status."
    />

    <AppErrorState
      v-else-if="error"
      title="Unable to load job"
      :description="getApiErrorMessage(error, 'This job could not be loaded.')"
      @retry="refresh"
    />

    <template v-else-if="job">
      <UPageHeader
        :title="`Job #${job.id}`"
        :description="job.prompt"
      >
        <template #headline>
          <UBreadcrumb
            :items="[{
              label: 'Jobs',
              to: '/dashboard/jobs'
            }, {
              label: `Job #${job.id}`
            }]"
          />
        </template>

        <template #links>
          <UButton
            to="/dashboard/jobs"
            label="Back to jobs"
            icon="i-lucide-arrow-left"
            color="neutral"
            variant="soft"
          />
          <UButton
            v-if="canRequestCancel"
            label="Cancel job"
            icon="i-lucide-ban"
            color="error"
            variant="soft"
            :loading="cancelPending"
            @click="cancelJob"
          />
        </template>
      </UPageHeader>

      <UPageSection class="pt-8">
        <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div class="space-y-6">
            <JobProgressCard
              :job="job"
              :show-details="false"
              @cancel="cancelJob"
            />

            <UAlert
              v-if="cancelError"
              color="error"
              variant="subtle"
              icon="i-lucide-circle-alert"
              title="Cancel failed"
              :description="cancelError"
            />

            <UPageSection
              title="Generated images"
              description="Images produced by this job appear after it succeeds."
              class="pt-0"
            >
              <AppEmptyState
                v-if="jobImages.length === 0"
                icon="i-lucide-image-off"
                title="No images for this job yet"
                description="Successful jobs will add their generated images here."
              />

              <div
                v-else
                class="grid gap-6 sm:grid-cols-2"
              >
                <ImageCard
                  v-for="image in jobImages"
                  :key="image.id"
                  :image="image"
                />
              </div>
            </UPageSection>
          </div>

          <aside class="space-y-4">
            <UCard>
              <div class="space-y-4">
                <div class="flex items-center justify-between gap-3 text-sm">
                  <span class="text-muted">Updates</span>
                  <UBadge
                    color="neutral"
                    variant="soft"
                    :label="streamState"
                  />
                </div>
                <p
                  v-if="streamError"
                  class="text-sm text-muted"
                >
                  {{ streamError }}
                </p>
              </div>
            </UCard>

            <UCard>
              <dl class="space-y-4 text-sm">
                <div>
                  <dt class="text-muted">
                    Started
                  </dt>
                  <dd class="font-medium text-highlighted">
                    {{ job.startedAt ? formatDateTime(job.startedAt) : 'Not started' }}
                  </dd>
                </div>
                <div>
                  <dt class="text-muted">
                    Completed
                  </dt>
                  <dd class="font-medium text-highlighted">
                    {{ job.completedAt ? formatDateTime(job.completedAt) : 'Not completed' }}
                  </dd>
                </div>
                <div>
                  <dt class="text-muted">
                    Dimensions
                  </dt>
                  <dd class="font-medium text-highlighted">
                    {{ job.width ?? 'Auto' }} x {{ job.height ?? 'Auto' }}
                  </dd>
                </div>
                <div>
                  <dt class="text-muted">
                    Steps
                  </dt>
                  <dd class="font-medium text-highlighted">
                    {{ job.numInferenceSteps ?? 'Default' }}
                  </dd>
                </div>
                <div>
                  <dt class="text-muted">
                    Guidance scale
                  </dt>
                  <dd class="font-medium text-highlighted">
                    {{ job.guidanceScale ?? 'Default' }}
                  </dd>
                </div>
                <div>
                  <dt class="text-muted">
                    Seed
                  </dt>
                  <dd class="font-medium text-highlighted">
                    {{ job.seed ?? 'Random' }}
                  </dd>
                </div>
                <div>
                  <dt class="text-muted">
                    Sampler
                  </dt>
                  <dd class="font-medium text-highlighted">
                    {{ job.sampler || 'Default' }}
                  </dd>
                </div>
              </dl>
            </UCard>
          </aside>
        </div>
      </UPageSection>
    </template>
  </UContainer>
</template>
