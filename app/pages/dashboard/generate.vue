<script setup lang="ts">
import type { CreateJobRequest, Image, Job, JobEvent } from '~/types/api'

type OptionalNumberInput = number | ''

const samplerOptions = [
  'euler',
  'euler_a',
  'ddim',
  'dpmpp_2m',
  'dpmpp_sde'
]

function randomSixDigitSeed() {
  return Math.floor(100000 + Math.random() * 900000)
}

definePageMeta({
  requiresAuth: true,
  middleware: 'auth'
})

useSeoMeta({
  title: 'Generate | PixGen',
  description: 'Create a PixGen image generation job and follow its progress.'
})

const generationApi = useGenerationApi()
const jobsApi = useJobsApi()
const imagesApi = useImagesApi()

const { data: models, pending: modelsPending, error: modelsError, refresh: refreshModels } = await useAsyncData(
  'generation-models',
  () => generationApi.listModels(),
  {
    default: () => []
  }
)

const form = reactive({
  prompt: '',
  negativePrompt: '',
  modelId: '',
  width: 1024 as OptionalNumberInput,
  height: 1024 as OptionalNumberInput,
  numInferenceSteps: 30 as OptionalNumberInput,
  guidanceScale: 7.5 as OptionalNumberInput,
  seed: randomSixDigitSeed() as OptionalNumberInput,
  sampler: 'euler'
})

watch(models, (availableModels) => {
  const firstModel = availableModels[0]

  if (!form.modelId && firstModel) {
    form.modelId = firstModel.model_id
  }
}, { immediate: true })

const submitPending = ref(false)
const submitError = ref('')
const fieldErrors = ref<Record<string, string>>({})
const cancelPending = ref(false)
const currentJob = ref<Job | null>(null)
const generatedImages = ref<Image[]>([])

const activeJob = computed(() => currentJob.value && !isTerminalJobStatus(currentJob.value.status) ? currentJob.value : null)
const canRequestCancel = computed(() => Boolean(activeJob.value && !activeJob.value.cancelRequested))
const streamPath = computed(() => activeJob.value ? jobsApi.streamOne(activeJob.value.id) : null)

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
    if (currentJob.value) {
      currentJob.value = applyJobEvent(currentJob.value, event)

      if (currentJob.value.status === 'SUCCEEDED') {
        void refreshGeneratedImages(currentJob.value.id)
      }
    }
  },
  onFallbackPoll: async () => {
    if (currentJob.value) {
      currentJob.value = await jobsApi.get(currentJob.value.id)

      if (currentJob.value.status === 'SUCCEEDED') {
        await refreshGeneratedImages(currentJob.value.id)
      }
    }
  },
  shouldStop: () => !currentJob.value || isTerminalJobStatus(currentJob.value.status)
})

async function refreshGeneratedImages(jobId: number, attempts = 3) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const images = await imagesApi.listMine()
    const jobImages = images.filter(image => image.jobId === jobId)

    generatedImages.value = jobImages

    if (jobImages.length > 0 || attempt === attempts) {
      return
    }

    await new Promise(resolve => window.setTimeout(resolve, 1000))
  }
}

function toNullableNumber(value: OptionalNumberInput) {
  if (value === '') {
    return null
  }

  return Number.isFinite(value) ? value : null
}

function validateGenerationForm() {
  const availableModelIds = new Set(models.value.map(model => model.model_id))
  const nextErrors: Record<string, string> = {
    prompt: validateRequiredText(form.prompt, 'Prompt'),
    model_id: form.modelId && availableModelIds.has(form.modelId) ? '' : 'Choose a valid model.',
    width: validateOptionalNumber(toNullableNumber(form.width), 'Width', { min: 1, integer: true }),
    height: validateOptionalNumber(toNullableNumber(form.height), 'Height', { min: 1, integer: true }),
    num_inference_steps: validateOptionalNumber(toNullableNumber(form.numInferenceSteps), 'Inference steps', { min: 1, integer: true }),
    guidance_scale: validateOptionalNumber(toNullableNumber(form.guidanceScale), 'Guidance scale', { min: 0 }),
    seed: validateOptionalNumber(toNullableNumber(form.seed), 'Seed', { min: 0, integer: true }),
    sampler: samplerOptions.includes(form.sampler) ? '' : 'Choose a valid sampler.'
  }

  fieldErrors.value = Object.fromEntries(
    Object.entries(nextErrors).filter(([, message]) => message)
  )

  return Object.keys(fieldErrors.value).length === 0
}

function buildRequest(): CreateJobRequest {
  return {
    prompt: form.prompt.trim(),
    negative_prompt: form.negativePrompt.trim() || null,
    width: toNullableNumber(form.width),
    height: toNullableNumber(form.height),
    num_inference_steps: toNullableNumber(form.numInferenceSteps),
    guidance_scale: toNullableNumber(form.guidanceScale),
    seed: toNullableNumber(form.seed),
    sampler: form.sampler,
    model_id: form.modelId
  }
}

async function submit() {
  if (!validateGenerationForm()) {
    submitError.value = 'Fix the highlighted fields before creating a generation job.'
    return
  }

  submitPending.value = true
  submitError.value = ''
  fieldErrors.value = {}

  try {
    generatedImages.value = []
    currentJob.value = await generationApi.createJob(buildRequest())

    if (currentJob.value.status === 'SUCCEEDED') {
      await refreshGeneratedImages(currentJob.value.id)
    }
  } catch (error) {
    fieldErrors.value = getApiFieldErrors(error)
    submitError.value = getApiErrorMessage(error, 'Unable to create a generation job.')
  } finally {
    submitPending.value = false
  }
}

async function cancelCurrentJob() {
  if (!currentJob.value) {
    return
  }

  cancelPending.value = true

  try {
    await jobsApi.cancel(currentJob.value.id)
    currentJob.value = await jobsApi.get(currentJob.value.id)
  } catch (error) {
    submitError.value = getApiErrorMessage(error, 'Unable to cancel this job.')
  } finally {
    cancelPending.value = false
  }
}
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Generate"
      description="Create one image generation job, then watch it move through the queue and renderer."
    >
      <template #links>
        <UButton
          to="/dashboard/jobs"
          label="View jobs"
          icon="i-lucide-list-checks"
          color="neutral"
          variant="soft"
        />
        <UButton
          to="/dashboard/images"
          label="My images"
          icon="i-lucide-images"
          color="neutral"
          variant="soft"
        />
      </template>
    </UPageHeader>

    <UPageSection class="pt-8">
      <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <UPageCard
          title="Prompt"
          description="Choose a model and generation settings for the next job."
        >
          <AppLoadingState
            v-if="modelsPending"
            title="Loading models"
            description="Fetching available generation models."
          />

          <AppErrorState
            v-else-if="modelsError"
            title="Unable to load models"
            :description="getApiErrorMessage(modelsError, 'Generation models could not be loaded.')"
            @retry="refreshModels"
          />

          <form
            v-else
            class="space-y-5"
            @submit.prevent="submit"
          >
            <UAlert
              v-if="submitError"
              color="error"
              variant="subtle"
              icon="i-lucide-circle-alert"
              title="Generation request failed"
              :description="submitError"
            />

            <UAlert
              v-if="activeJob"
              color="warning"
              variant="subtle"
              icon="i-lucide-hourglass"
              title="A job is already active"
              description="Wait for this job to finish or cancel it before starting another generation."
            />

            <UFormField
              label="Prompt"
              name="prompt"
              :error="fieldErrors.prompt"
              required
            >
              <UTextarea
                v-model="form.prompt"
                :rows="5"
                placeholder="A cinematic neon fox in a rainy cyberpunk alley"
                class="w-full"
                required
              />
            </UFormField>

            <UFormField
              label="Negative prompt"
              name="negativePrompt"
              description="Optional terms to avoid."
            >
              <UTextarea
                v-model="form.negativePrompt"
                :rows="3"
                placeholder="blurry, low quality, distorted hands"
                class="w-full"
              />
            </UFormField>

            <UFormField
              label="Model"
              name="model_id"
              :error="fieldErrors.model_id"
              required
            >
              <select
                v-model="form.modelId"
                class="w-full rounded-md border border-default bg-default px-3 py-2 text-sm text-highlighted outline-none focus:ring-2 focus:ring-primary"
                required
              >
                <option
                  v-for="model in models"
                  :key="model.model_id"
                  :value="model.model_id"
                >
                  {{ model.label }}
                </option>
              </select>
            </UFormField>

            <div class="grid gap-4 sm:grid-cols-2">
              <UFormField
                label="Width"
                name="width"
                :error="fieldErrors.width"
              >
                <UInput
                  v-model.number="form.width"
                  type="number"
                  min="1"
                  class="w-full"
                />
              </UFormField>
              <UFormField
                label="Height"
                name="height"
                :error="fieldErrors.height"
              >
                <UInput
                  v-model.number="form.height"
                  type="number"
                  min="1"
                  class="w-full"
                />
              </UFormField>
              <UFormField
                label="Inference steps"
                name="num_inference_steps"
                :error="fieldErrors.num_inference_steps"
              >
                <UInput
                  v-model.number="form.numInferenceSteps"
                  type="number"
                  min="1"
                  class="w-full"
                />
              </UFormField>
              <UFormField
                label="Guidance scale"
                name="guidance_scale"
                :error="fieldErrors.guidance_scale"
              >
                <UInput
                  v-model.number="form.guidanceScale"
                  type="number"
                  min="0"
                  step="0.1"
                  class="w-full"
                />
              </UFormField>
              <UFormField
                label="Seed"
                name="seed"
                description="Defaults to a random six-digit integer."
                :error="fieldErrors.seed"
              >
                <UInput
                  v-model.number="form.seed"
                  type="number"
                  class="w-full"
                />
              </UFormField>
              <UFormField
                label="Sampler"
                name="sampler"
                :error="fieldErrors.sampler"
                required
              >
                <select
                  v-model="form.sampler"
                  class="w-full rounded-md border border-default bg-default px-3 py-2 text-sm text-highlighted outline-none focus:ring-2 focus:ring-primary"
                  required
                >
                  <option
                    v-for="sampler in samplerOptions"
                    :key="sampler"
                    :value="sampler"
                  >
                    {{ sampler }}
                  </option>
                </select>
              </UFormField>
            </div>

            <UButton
              type="submit"
              label="Create generation job"
              icon="i-lucide-wand-sparkles"
              block
              :loading="submitPending"
              :disabled="Boolean(activeJob) || models.length === 0 || submitPending"
            />
          </form>
        </UPageCard>

        <aside class="space-y-4">
          <JobProgressCard
            v-if="currentJob"
            :job="currentJob"
            @cancel="cancelCurrentJob"
          />

          <UCard v-if="generatedImages.length > 0">
            <div class="space-y-4">
              <div>
                <h2 class="font-semibold text-highlighted">
                  Generated image
                </h2>
                <p class="mt-1 text-sm text-muted">
                  The finished output from this job.
                </p>
              </div>

              <ImageCard
                v-for="image in generatedImages"
                :key="image.id"
                :image="image"
              />
            </div>
          </UCard>

          <UCard v-if="currentJob">
            <div class="space-y-3 text-sm">
              <div class="flex items-center justify-between gap-3">
                <span class="text-muted">Updates</span>
                <UBadge
                  color="neutral"
                  variant="soft"
                  :label="streamState"
                />
              </div>
              <p
                v-if="streamError"
                class="text-muted"
              >
                {{ streamError }}
              </p>
              <UButton
                v-if="currentJob.status === 'SUCCEEDED'"
                to="/dashboard/images"
                label="View generated images"
                icon="i-lucide-images"
                block
              />
              <UButton
                v-else-if="canRequestCancel"
                label="Cancel job"
                icon="i-lucide-ban"
                color="error"
                variant="soft"
                block
                :loading="cancelPending"
                @click="cancelCurrentJob"
              />
            </div>
          </UCard>

          <AppEmptyState
            v-else
            icon="i-lucide-sparkles"
            title="No active generation"
            description="Submit a prompt to create a job and live status will appear here."
          />
        </aside>
      </div>
    </UPageSection>
  </UContainer>
</template>
