<script setup lang="ts">
import type { CreatePostRequest } from '~/types/api'

definePageMeta({
  requiresAuth: true,
  middleware: 'auth'
})

useSeoMeta({
  title: 'Create Post | PixGen',
  description: 'Publish generated PixGen images as a post.'
})

const route = useRoute()
const postsApi = usePostsApi()
const imagesApi = useImagesApi()

const { data: images, pending, error, refresh } = await useAsyncData(
  'create-post-images',
  () => imagesApi.listMine(),
  {
    default: () => []
  }
)

const submitPending = ref(false)
const submitError = ref('')
const fieldErrors = ref<Record<string, string>>({})

const initialImageIds = computed(() => {
  const imageId = Number(route.query.imageId)

  return Number.isFinite(imageId) && images.value.some(image => image.id === imageId)
    ? [imageId]
    : []
})

async function createPost(body: CreatePostRequest) {
  submitPending.value = true
  submitError.value = ''
  fieldErrors.value = {}

  try {
    const post = await postsApi.create(body)

    await navigateTo(`/posts/${post.id}`)
  } catch (err) {
    fieldErrors.value = getApiFieldErrors(err)
    submitError.value = getApiErrorMessage(err, 'Unable to create this post.')
  } finally {
    submitPending.value = false
  }
}
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Create Post"
      description="Choose one or more of your generated images, then publish them for the PixGen community."
    >
      <template #links>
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
      <AppLoadingState
        v-if="pending"
        title="Loading images"
        description="Fetching your generated images."
      />

      <AppErrorState
        v-else-if="error"
        title="Unable to load images"
        :description="getApiErrorMessage(error, 'Your images could not be loaded.')"
        @retry="refresh"
      />

      <UPageCard
        v-else
        title="Post details"
        description="Only images owned by your account are available here."
      >
        <UAlert
          v-if="submitError"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          title="Post creation failed"
          :description="submitError"
          class="mb-6"
        />

        <PostForm
          :images="images"
          :initial-image-ids="initialImageIds"
          :pending="submitPending"
          :field-errors="fieldErrors"
          submit-label="Create post"
          @submit="createPost"
        />
      </UPageCard>
    </UPageSection>
  </UContainer>
</template>
