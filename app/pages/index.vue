<script setup lang="ts">
import type { FeedSort } from '~/types/api'

const sortOptions: { label: string, value: FeedSort }[] = [
  { label: 'Newest first', value: 'createdAt,desc' },
  { label: 'Oldest first', value: 'createdAt,asc' },
  { label: 'Most discussed', value: 'commentCount,desc' }
]

const pageSize = 12
const route = useRoute()
const postsApi = usePostsApi()

function normalizePage(value: unknown) {
  const parsed = Number(value)

  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 1
}

function normalizeSort(value: unknown): FeedSort {
  return sortOptions.some(option => option.value === value) ? value as FeedSort : 'createdAt,desc'
}

const currentPage = computed({
  get: () => normalizePage(route.query.page),
  set: (page: number) => {
    void navigateTo({
      query: {
        ...route.query,
        page: page > 1 ? String(page) : undefined
      }
    })
  }
})

const selectedSort = computed({
  get: () => normalizeSort(route.query.sort),
  set: (sort: FeedSort) => {
    void navigateTo({
      query: {
        ...route.query,
        sort,
        page: undefined
      }
    })
  }
})

const { data: feed, pending, error, refresh } = await useAsyncData(
  'public-post-feed',
  () => postsApi.feed({
    page: currentPage.value - 1,
    size: pageSize,
    sort: selectedSort.value
  }),
  {
    watch: [currentPage, selectedSort]
  }
)

useSeoMeta({
  title: 'Explore PixGen',
  description: 'Browse public AI image posts from the PixGen community.',
  ogTitle: 'Explore PixGen',
  ogDescription: 'Browse public AI image posts from the PixGen community.'
})
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Explore PixGen"
      description="Browse public generations, open posts, and join the conversation."
    >
      <template #links>
        <UButton
          to="/dashboard/generate"
          label="Start generating"
          icon="i-lucide-wand-sparkles"
        />
      </template>
    </UPageHeader>

    <UPageSection class="pt-8">
      <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-sm text-muted">
          {{ feed ? `${feed.totalElements} public ${feed.totalElements === 1 ? 'post' : 'posts'}` : 'Loading public posts' }}
        </p>

        <UFormField
          label="Sort posts"
          name="sort"
          class="sm:w-56"
        >
          <select
            v-model="selectedSort"
            class="w-full rounded-md border border-default bg-default px-3 py-2 text-sm text-highlighted outline-none focus:ring-2 focus:ring-primary"
          >
            <option
              v-for="option in sortOptions"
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
        title="Loading feed"
        description="Fetching public PixGen posts."
      />

      <AppErrorState
        v-else-if="error"
        title="Unable to load feed"
        :description="getApiErrorMessage(error, 'The public feed could not be loaded.')"
        @retry="refresh"
      />

      <AppEmptyState
        v-else-if="!feed || feed.empty"
        icon="i-lucide-images"
        title="No public posts yet"
        description="Published PixGen posts will appear here once creators share them."
      >
        <UButton
          to="/dashboard/generate"
          label="Create the first post"
          icon="i-lucide-wand-sparkles"
        />
      </AppEmptyState>

      <template v-else>
        <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <PostCard
            v-for="post in feed.content"
            :key="post.id"
            :post="post"
          />
        </div>

        <AppPagination
          v-if="feed.totalPages > 1"
          v-model="currentPage"
          :total="feed.totalElements"
          :page-size="pageSize"
        />
      </template>
    </UPageSection>
  </UContainer>
</template>
