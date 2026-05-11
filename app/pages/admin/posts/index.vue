<script setup lang="ts">
import type { ManagementUpdatedSort, PostStatus, PostVisibility } from '~/types/api'

definePageMeta({
  requiresAuth: true,
  roles: ['ADMIN']
})

useSeoMeta({
  title: 'Admin Posts | PixGen',
  description: 'Review PixGen posts across all users.'
})

const pageSize = 20
const route = useRoute()
const adminApi = useAdminApi()
const moderatorApi = useModeratorApi()

const statusOptions: { label: string, value: PostStatus | 'ALL' }[] = [
  { label: 'All statuses', value: 'ALL' },
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Published', value: 'PUBLISHED' },
  { label: 'Archived', value: 'ARCHIVED' }
]

const visibilityOptions: { label: string, value: PostVisibility | 'ALL' }[] = [
  { label: 'All visibility', value: 'ALL' },
  { label: 'Public', value: 'PUBLIC' },
  { label: 'Private', value: 'PRIVATE' }
]

const sortOptions: { label: string, value: ManagementUpdatedSort }[] = [
  { label: 'Recently updated', value: 'updatedAt,desc' },
  { label: 'Oldest updated', value: 'updatedAt,asc' }
]

const columns = [
  { key: 'id', label: 'ID', class: 'w-20' },
  { key: 'title', label: 'Title', class: 'min-w-72' },
  { key: 'username', label: 'Author' },
  { key: 'userId', label: 'User ID' },
  { key: 'status', label: 'Status' },
  { key: 'visibility', label: 'Visibility' },
  { key: 'images', label: 'Images' },
  { key: 'body', label: 'Body', class: 'min-w-96' },
  { key: 'createdAt', label: 'Created' },
  { key: 'updatedAt', label: 'Updated' },
  { key: 'actions', label: 'Actions', class: 'min-w-52' }
]

const hideTarget = ref<{ id: number, title: string } | null>(null)
const actionPendingId = ref<number | null>(null)
const actionError = ref('')

const hideConfirmOpen = computed({
  get: () => Boolean(hideTarget.value),
  set: (open: boolean) => {
    if (!open) {
      hideTarget.value = null
    }
  }
})

function normalizePage(value: unknown) {
  const parsed = Number(value)

  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 1
}

function normalizeStatus(value: unknown): PostStatus | 'ALL' {
  return statusOptions.some(option => option.value === value) ? value as PostStatus | 'ALL' : 'ALL'
}

function normalizeVisibility(value: unknown): PostVisibility | 'ALL' {
  return visibilityOptions.some(option => option.value === value) ? value as PostVisibility | 'ALL' : 'ALL'
}

function normalizeSort(value: unknown): ManagementUpdatedSort {
  return sortOptions.some(option => option.value === value) ? value as ManagementUpdatedSort : 'updatedAt,desc'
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

const selectedStatus = computed({
  get: () => normalizeStatus(route.query.status),
  set: (status: PostStatus | 'ALL') => {
    void navigateTo({
      query: {
        ...route.query,
        status: status === 'ALL' ? undefined : status,
        page: undefined
      }
    })
  }
})

const selectedVisibility = computed({
  get: () => normalizeVisibility(route.query.visibility),
  set: (visibility: PostVisibility | 'ALL') => {
    void navigateTo({
      query: {
        ...route.query,
        visibility: visibility === 'ALL' ? undefined : visibility,
        page: undefined
      }
    })
  }
})

const selectedAuthorUsername = computed({
  get: () => typeof route.query.authorUsername === 'string' ? route.query.authorUsername : '',
  set: (authorUsername: string) => {
    void navigateTo({
      query: {
        ...route.query,
        authorUsername: authorUsername || undefined,
        page: undefined
      }
    })
  }
})

const selectedSort = computed({
  get: () => normalizeSort(route.query.sort),
  set: (sort: ManagementUpdatedSort) => {
    void navigateTo({
      query: {
        ...route.query,
        sort,
        page: undefined
      }
    })
  }
})

const { data: posts, pending, error, refresh } = await useAsyncData(
  'admin-posts-table',
  () => adminApi.posts({
    status: selectedStatus.value === 'ALL' ? null : selectedStatus.value,
    visibility: selectedVisibility.value === 'ALL' ? null : selectedVisibility.value,
    authorUsername: selectedAuthorUsername.value || null,
    sort: selectedSort.value,
    page: currentPage.value - 1,
    size: pageSize
  }),
  {
    watch: [currentPage, selectedStatus, selectedVisibility, selectedAuthorUsername, selectedSort]
  }
)

function statusColor(value: unknown) {
  switch (value) {
    case 'PUBLISHED':
      return 'success'
    case 'ARCHIVED':
      return 'neutral'
    default:
      return 'warning'
  }
}

function rowId(row: unknown) {
  return row && typeof row === 'object' && 'id' in row && typeof row.id === 'number' ? row.id : 0
}

function postTitle(row: unknown, value: unknown) {
  const id = rowId(row)

  return String(value || `Post #${id}`)
}

function imageCount(value: unknown) {
  return Array.isArray(value) ? value.length : 0
}

function isArchived(row: unknown) {
  return Boolean(row && typeof row === 'object' && 'status' in row && row.status === 'ARCHIVED')
}

function openHidePost(row: unknown) {
  const id = rowId(row)

  if (!id) {
    return
  }

  hideTarget.value = {
    id,
    title: postTitle(row, row && typeof row === 'object' && 'title' in row ? row.title : null)
  }
}

async function hidePost() {
  if (!hideTarget.value) {
    return
  }

  actionPendingId.value = hideTarget.value.id
  actionError.value = ''

  try {
    await moderatorApi.hidePost(hideTarget.value.id, { reason: 'Hidden from admin post management.' })
    hideTarget.value = null
    await refresh()
  } catch (error) {
    actionError.value = getApiErrorMessage(error, 'Post could not be hidden.')
  } finally {
    actionPendingId.value = null
  }
}
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Admin Post Management"
      description="Review post state and ownership across the platform."
    >
      <template #headline>
        <UBadge
          label="Admin only"
          color="neutral"
          variant="soft"
        />
      </template>
    </UPageHeader>

    <UPageSection class="pt-8">
      <div class="mb-6 grid gap-4 xl:grid-cols-[12rem_12rem_14rem_12rem_auto] xl:items-end">
        <UFormField
          label="Status"
          name="status"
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

        <UFormField
          label="Visibility"
          name="visibility"
        >
          <select
            v-model="selectedVisibility"
            class="w-full rounded-md border border-default bg-default px-3 py-2 text-sm text-highlighted outline-none focus:ring-2 focus:ring-primary"
          >
            <option
              v-for="option in visibilityOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
        </UFormField>

        <UFormField
          label="Author username"
          name="authorUsername"
        >
          <UInput
            v-model="selectedAuthorUsername"
            placeholder="Any"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Sort"
          name="sort"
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

        <UButton
          label="Refresh"
          icon="i-lucide-refresh-cw"
          color="neutral"
          variant="soft"
          @click="() => refresh()"
        />
      </div>

      <p class="mb-4 text-sm text-muted">
        {{ posts ? `${posts.totalElements} ${posts.totalElements === 1 ? 'post' : 'posts'}` : 'Loading posts' }}
      </p>

      <UAlert
        v-if="actionError"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        title="Action failed"
        :description="actionError"
        class="mb-4"
      />

      <ManagementDataTable
        v-model:page="currentPage"
        :columns="columns"
        :rows="posts?.content || []"
        :total="posts?.totalElements || 0"
        :page-size="pageSize"
        :pending="pending"
        :error-description="error ? getApiErrorMessage(error, 'Post management data could not be loaded.') : ''"
        empty-icon="i-lucide-panels-top-left"
        empty-title="No posts found"
        empty-description="No posts match the selected filters."
        @retry="refresh"
      >
        <template #cell-title="{ row, value }">
          <UButton
            :to="`/posts/${rowId(row)}`"
            :label="postTitle(row, value)"
            color="neutral"
            variant="link"
            class="px-0"
          />
        </template>

        <template #cell-username="{ value }">
          {{ value || 'Unknown' }}
        </template>

        <template #cell-images="{ value }">
          {{ imageCount(value) }}
        </template>

        <template #cell-body="{ value }">
          <p class="max-w-xl truncate">
            {{ value || 'None' }}
          </p>
        </template>

        <template #cell-status="{ value }">
          <UBadge
            :label="String(value)"
            :color="statusColor(value)"
            variant="soft"
          />
        </template>

        <template #cell-visibility="{ value }">
          <UBadge
            :label="String(value)"
            :color="value === 'PUBLIC' ? 'success' : 'neutral'"
            variant="soft"
          />
        </template>

        <template #cell-createdAt="{ value }">
          {{ formatDateTime(typeof value === 'string' ? value : null) }}
        </template>

        <template #cell-updatedAt="{ value }">
          {{ formatDateTime(typeof value === 'string' ? value : null) }}
        </template>

        <template #cell-actions="{ row }">
          <div class="flex flex-wrap gap-2">
            <UButton
              label="Hide"
              icon="i-lucide-eye-off"
              color="warning"
              variant="soft"
              size="xs"
              :disabled="isArchived(row)"
              :loading="actionPendingId === rowId(row)"
              @click="openHidePost(row)"
            />
            <UButton
              label="Delete"
              icon="i-lucide-trash-2"
              color="error"
              variant="soft"
              size="xs"
              disabled
              title="No admin post delete endpoint is available yet."
            />
          </div>
        </template>
      </ManagementDataTable>

      <AppConfirmModal
        v-model:open="hideConfirmOpen"
        title="Hide post"
        :description="hideTarget ? `Archive ${hideTarget.title}?` : ''"
        confirm-label="Hide post"
        color="warning"
        @confirm="hidePost"
      />
    </UPageSection>
  </UContainer>
</template>
