<script setup lang="ts">
import type { CreatePostRequest, Image } from '~/types/api'

definePageMeta({
  requiresAuth: true,
  middleware: 'auth'
})

const route = useRoute()
const postId = computed(() => Number(route.params.id))

if (!Number.isFinite(postId.value) || postId.value <= 0) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Post not found'
  })
}

const postsApi = usePostsApi()
const imagesApi = useImagesApi()
const { user } = useCurrentUser()

const { data: post, pending: postPending, error: postError, refresh: refreshPost } = await useAsyncData(
  `edit-post-${postId.value}`,
  () => postsApi.get(postId.value)
)

const { data: images, pending: imagesPending, error: imagesError, refresh: refreshImages } = await useAsyncData(
  `edit-post-${postId.value}-images`,
  () => imagesApi.listMine(),
  {
    default: () => []
  }
)

const canEditPost = computed(() => Boolean(post.value && user.value?.id === post.value.userId))
const submitPending = ref(false)
const submitError = ref('')
const fieldErrors = ref<Record<string, string>>({})

const availableImages = computed(() => {
  const byId = new Map<number, Image>()

  for (const image of images.value) {
    byId.set(image.id, image)
  }

  for (const image of post.value?.images || []) {
    byId.set(image.id, image)
  }

  return Array.from(byId.values())
})

useSeoMeta({
  title: () => post.value ? `Edit ${post.value.title} | PixGen` : 'Edit Post | PixGen',
  description: 'Update a PixGen post you authored.'
})

async function updatePost(body: CreatePostRequest) {
  if (!post.value || !canEditPost.value) {
    return
  }

  submitPending.value = true
  submitError.value = ''
  fieldErrors.value = {}

  try {
    const updatedPost = await postsApi.updateOwn(post.value.id, body)

    await navigateTo(`/posts/${updatedPost.id}`)
  } catch (err) {
    fieldErrors.value = getApiFieldErrors(err)
    submitError.value = getApiErrorMessage(err, 'Unable to update this post.')
  } finally {
    submitPending.value = false
  }
}
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Edit Post"
      :description="post ? `Update ${post.title}.` : 'Update one of your PixGen posts.'"
    >
      <template #links>
        <UButton
          :to="post ? `/posts/${post.id}` : '/'"
          label="Back to post"
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="soft"
        />
      </template>
    </UPageHeader>

    <UPageSection class="pt-8">
      <AppLoadingState
        v-if="postPending || imagesPending"
        title="Loading post"
        description="Fetching post details and your available images."
      />

      <AppErrorState
        v-else-if="postError"
        title="Unable to load post"
        :description="getApiErrorMessage(postError, 'This post could not be loaded.')"
        @retry="refreshPost"
      />

      <AppErrorState
        v-else-if="imagesError"
        title="Unable to load images"
        :description="getApiErrorMessage(imagesError, 'Your images could not be loaded.')"
        @retry="refreshImages"
      />

      <AppForbiddenState
        v-else-if="!canEditPost"
        title="Post owner required"
        description="Only the user who authored this post can edit it."
      />

      <UPageCard
        v-else-if="post"
        title="Post details"
        description="You can update the text, visibility, and selected images for this post."
      >
        <UAlert
          v-if="submitError"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          title="Post update failed"
          :description="submitError"
          class="mb-6"
        />

        <PostForm
          :key="post.id"
          :images="availableImages"
          :initial-title="post.title"
          :initial-body="post.body"
          :initial-visibility="post.visibility"
          :initial-image-ids="post.images.map(image => image.id)"
          :pending="submitPending"
          :field-errors="fieldErrors"
          submit-label="Save changes"
          @submit="updatePost"
        />
      </UPageCard>
    </UPageSection>
  </UContainer>
</template>
