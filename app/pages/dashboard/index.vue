<script setup lang="ts">
definePageMeta({
  requiresAuth: true,
  middleware: 'auth'
})

useSeoMeta({
  title: 'Dashboard | PixGen',
  description: 'Your PixGen account overview.'
})

const { user } = useCurrentUser()
const usersApi = useUsersApi()
const jobsApi = useJobsApi()
const imagesApi = useImagesApi()

const emptyStats = {
  activeJobs: 0,
  generatedImages: 0,
  credits: 0
}

const { data: stats, pending: statsPending, error: statsError, refresh: refreshStats } = await useAsyncData(
  'dashboard-stats',
  async () => {
    try {
      return await usersApi.stats()
    } catch (error) {
      if (getApiErrorResponse(error)?.status === 404) {
        return emptyStats
      }

      throw error
    }
  },
  {
    default: () => emptyStats
  }
)

const { data: jobs, pending: jobsPending, error: jobsError, refresh: refreshJobs } = await useAsyncData(
  'dashboard-jobs',
  async () => {
    try {
      return await jobsApi.listMine()
    } catch (error) {
      if (getApiErrorResponse(error)?.status === 404) {
        return []
      }

      throw error
    }
  },
  {
    default: () => []
  }
)

const { data: images, pending: imagesPending, error: imagesError, refresh: refreshImages } = await useAsyncData(
  'dashboard-images',
  () => imagesApi.listMine(),
  {
    default: () => []
  }
)

const recentJobs = computed(() => jobs.value.slice(0, 3))
const recentImages = computed(() => images.value.slice(0, 3))

function statDescription(value: number | undefined, singular: string, plural: string) {
  if (statsPending.value) {
    return 'Loading stats'
  }

  if (statsError.value) {
    return 'Stats unavailable'
  }

  const count = value ?? 0

  return `${count} ${count === 1 ? singular : plural}`
}
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Dashboard"
      :description="user ? `Welcome back, ${user.username}. ${stats ? `You have ${stats.credits} credits available for generation.` : 'Loading your account stats.'}` : 'Loading your PixGen account.'"
    >
      <template #links>
        <UButton
          to="/dashboard/generate"
          label="Generate"
          icon="i-lucide-wand-sparkles"
        />
      </template>
    </UPageHeader>

    <UPageSection>
      <UAlert
        v-if="statsError"
        color="warning"
        variant="subtle"
        icon="i-lucide-triangle-alert"
        title="Dashboard stats unavailable"
        :description="getApiErrorMessage(statsError, 'Your account stats could not be loaded.')"
        :actions="[{ label: 'Retry', color: 'neutral', variant: 'soft', onClick: () => refreshStats() }]"
        class="mb-4"
      />

      <div class="grid gap-4 md:grid-cols-3">
        <UPageCard
          title="Active Jobs"
          :description="statDescription(stats?.activeJobs, 'pending or running', 'pending or running')"
          icon="i-lucide-hourglass"
          to="/dashboard/jobs"
        />
        <UPageCard
          title="Generated Images"
          :description="statDescription(stats?.generatedImages, 'available in your gallery', 'available in your gallery')"
          icon="i-lucide-images"
          to="/dashboard/images"
        />
        <UPageCard
          title="Credits"
          :description="statDescription(stats?.credits, 'credit remaining', 'credits remaining')"
          icon="i-lucide-coins"
          to="/dashboard/generate"
        />
      </div>
    </UPageSection>

    <UPageSection
      title="Recent Jobs"
      description="Latest generation activity from your account."
    >
      <AppLoadingState
        v-if="jobsPending"
        title="Loading jobs"
        description="Fetching your recent generation jobs."
      />

      <AppErrorState
        v-else-if="jobsError"
        title="Unable to load jobs"
        :description="getApiErrorMessage(jobsError, 'Recent jobs could not be loaded.')"
        @retry="refreshJobs"
      />

      <AppEmptyState
        v-else-if="recentJobs.length === 0"
        icon="i-lucide-list-checks"
        title="No jobs launched yet"
        description="Create your first generation job from the generate page."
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
          v-for="job in recentJobs"
          :key="job.id"
          :job="job"
          :allow-cancel="false"
        />
      </div>
    </UPageSection>

    <UPageSection
      title="Recent Images"
      description="Newest generated images in your gallery."
    >
      <AppLoadingState
        v-if="imagesPending"
        title="Loading images"
        description="Fetching your generated images."
      />

      <AppErrorState
        v-else-if="imagesError"
        title="Unable to load images"
        :description="getApiErrorMessage(imagesError, 'Recent images could not be loaded.')"
        @retry="refreshImages"
      />

      <AppEmptyState
        v-else-if="recentImages.length === 0"
        icon="i-lucide-images"
        title="No images yet"
        description="Successful generation jobs will add images here."
      />

      <div
        v-else
        class="grid gap-6 md:grid-cols-3"
      >
        <ImageCard
          v-for="image in recentImages"
          :key="image.id"
          :image="image"
        />
      </div>
    </UPageSection>
  </UContainer>
</template>
