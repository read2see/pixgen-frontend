<script setup lang="ts">
const route = useRoute()
const postId = computed(() => Number(route.params.id))

if (!Number.isFinite(postId.value) || postId.value <= 0) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Post not found'
  })
}

const postsApi = usePostsApi()
const commentsApi = useCommentsApi()
const { user, isAuthenticated } = useCurrentUser()

const { data: post, pending: postPending, error: postError, refresh: refreshPost } = await useAsyncData(
  `post-${postId.value}`,
  () => postsApi.get(postId.value)
)

const { data: comments, pending: commentsPending, error: commentsError, refresh: refreshComments } = await useAsyncData(
  `post-${postId.value}-comments`,
  () => commentsApi.list(postId.value),
  {
    default: () => []
  }
)

const pageTitle = computed(() => post.value ? `${post.value.title} | PixGen` : 'Post | PixGen')
const pageDescription = computed(() => {
  if (!post.value) {
    return 'View a public PixGen post.'
  }

  return post.value.body || `View ${post.value.images.length} generated image${post.value.images.length === 1 ? '' : 's'} on PixGen.`
})
const canManagePost = computed(() => Boolean(post.value && user.value?.id === post.value.userId))
const creatorName = computed(() => {
  if (!post.value) {
    return 'Unknown creator'
  }

  return post.value.author?.username || post.value.username || post.value.authorUsername || `User #${post.value.userId}`
})
const deleteConfirmOpen = ref(false)
const deletePending = ref(false)
const deleteError = ref('')

async function deletePost() {
  if (!post.value || !canManagePost.value) {
    return
  }

  deletePending.value = true
  deleteError.value = ''

  try {
    await postsApi.deleteOwn(post.value.id)
    deleteConfirmOpen.value = false
    await navigateTo('/')
  } catch (error) {
    deleteError.value = getApiErrorMessage(error, 'Unable to delete this post.')
  } finally {
    deletePending.value = false
  }
}

useSeoMeta({
  title: () => pageTitle.value,
  description: () => pageDescription.value,
  ogTitle: () => pageTitle.value,
  ogDescription: () => pageDescription.value,
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <UContainer class="py-10">
    <AppLoadingState
      v-if="postPending"
      title="Loading post"
      description="Fetching this public PixGen post."
    />

    <AppErrorState
      v-else-if="postError"
      title="Unable to load post"
      :description="getApiErrorMessage(postError, 'This post could not be loaded.')"
      @retry="refreshPost"
    />

    <template v-else-if="post">
      <UPageHeader
        :title="post.title"
        :description="post.body || 'A public PixGen image post.'"
      >
        <template #headline>
          <UBreadcrumb
            :items="[{
              label: 'Explore',
              to: '/'
            }, {
              label: `Post #${post.id}`
            }]"
          />
        </template>

        <template #links>
          <UButton
            v-if="canManagePost"
            :to="`/dashboard/posts/${post.id}/edit`"
            label="Edit post"
            icon="i-lucide-pencil"
            color="neutral"
            variant="soft"
          />
          <UButton
            v-if="canManagePost"
            label="Delete post"
            icon="i-lucide-trash-2"
            color="error"
            variant="soft"
            :loading="deletePending"
            @click="deleteConfirmOpen = true"
          />
          <UButton
            to="/"
            label="Back to feed"
            icon="i-lucide-arrow-left"
            color="neutral"
            variant="soft"
          />
        </template>
      </UPageHeader>

      <UPageSection class="pt-8">
        <UAlert
          v-if="deleteError"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          title="Post deletion failed"
          :description="deleteError"
          class="mb-6"
        />

        <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div class="space-y-6">
            <PostImageGallery
              :images="post.images"
              :title="post.title"
            />

            <UCard v-if="post.body">
              <p class="whitespace-pre-line text-default">
                {{ post.body }}
              </p>
            </UCard>
          </div>

          <aside class="space-y-4">
            <UCard>
              <dl class="space-y-4 text-sm">
                <div>
                  <dt class="text-muted">
                    Creator
                  </dt>
                  <dd class="font-medium text-highlighted">
                    {{ creatorName }}
                  </dd>
                </div>
                <div>
                  <dt class="text-muted">
                    Published
                  </dt>
                  <dd class="font-medium text-highlighted">
                    {{ formatDateTime(post.createdAt) }}
                  </dd>
                </div>
                <div>
                  <dt class="text-muted">
                    Images
                  </dt>
                  <dd class="font-medium text-highlighted">
                    {{ post.images.length }}
                  </dd>
                </div>
              </dl>
            </UCard>
          </aside>
        </div>
      </UPageSection>

      <UPageSection
        title="Comments"
        description="Read the thread or add your own comment."
      >
        <UCard class="mb-6">
          <CommentForm
            v-if="isAuthenticated"
            :post-id="post.id"
            @created="refreshComments"
          />

          <div
            v-else
            class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h2 class="font-semibold text-highlighted">
                Join the conversation
              </h2>
              <p class="mt-1 text-sm text-muted">
                Guests can read comments. Log in to create one.
              </p>
            </div>
            <UButton
              :to="{ path: '/login', query: { redirect: route.fullPath } }"
              label="Log in to comment"
              icon="i-lucide-log-in"
            />
          </div>
        </UCard>

        <AppLoadingState
          v-if="commentsPending"
          title="Loading comments"
          description="Fetching the comment thread."
        />

        <AppErrorState
          v-else-if="commentsError"
          title="Unable to load comments"
          :description="getApiErrorMessage(commentsError, 'Comments could not be loaded.')"
          @retry="refreshComments"
        />

        <CommentList
          v-else
          :post-id="post.id"
          :comments="comments"
          @refresh="refreshComments"
        />
      </UPageSection>

      <AppConfirmModal
        v-model:open="deleteConfirmOpen"
        title="Delete post?"
        description="This removes your post from the PixGen feed. This action cannot be undone."
        confirm-label="Delete post"
        color="error"
        @confirm="deletePost"
      />
    </template>
  </UContainer>
</template>
