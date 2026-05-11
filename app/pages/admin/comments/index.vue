<script setup lang="ts">
import type { CommentStatus, ManagementUpdatedSort } from '~/types/api'

definePageMeta({
  requiresAuth: true,
  roles: ['ADMIN']
})

useSeoMeta({
  title: 'Admin Comments | PixGen',
  description: 'Review PixGen comments across all users.'
})

const pageSize = 20
const route = useRoute()
const adminApi = useAdminApi()
const moderatorApi = useModeratorApi()

const statusOptions: { label: string, value: CommentStatus | 'ALL' }[] = [
  { label: 'All statuses', value: 'ALL' },
  { label: 'Visible', value: 'VISIBLE' },
  { label: 'Hidden', value: 'HIDDEN' },
  { label: 'Deleted', value: 'DELETED' }
]

const sortOptions: { label: string, value: ManagementUpdatedSort }[] = [
  { label: 'Recently updated', value: 'updatedAt,desc' },
  { label: 'Oldest updated', value: 'updatedAt,asc' }
]

const columns = [
  { key: 'id', label: 'ID', class: 'w-20' },
  { key: 'body', label: 'Comment', class: 'min-w-96' },
  { key: 'authorUsername', label: 'Author' },
  { key: 'userId', label: 'User ID' },
  { key: 'postId', label: 'Post' },
  { key: 'parentId', label: 'Parent' },
  { key: 'depth', label: 'Depth' },
  { key: 'path', label: 'Path' },
  { key: 'status', label: 'Status' },
  { key: 'createdAt', label: 'Created' },
  { key: 'updatedAt', label: 'Updated' },
  { key: 'actions', label: 'Actions', class: 'min-w-52' }
]

const hideTarget = ref<{ id: number, label: string } | null>(null)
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

function normalizeStatus(value: unknown): CommentStatus | 'ALL' {
  return statusOptions.some(option => option.value === value) ? value as CommentStatus | 'ALL' : 'ALL'
}

function normalizeNumberFilter(value: unknown) {
  const parsed = Number(value)

  return Number.isFinite(parsed) && parsed > 0 ? String(Math.floor(parsed)) : ''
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
  set: (status: CommentStatus | 'ALL') => {
    void navigateTo({
      query: {
        ...route.query,
        status: status === 'ALL' ? undefined : status,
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

const selectedPostId = computed({
  get: () => normalizeNumberFilter(route.query.postId),
  set: (postId: string) => {
    void navigateTo({
      query: {
        ...route.query,
        postId: normalizeNumberFilter(postId) || undefined,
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

const { data: comments, pending, error, refresh } = await useAsyncData(
  'admin-comments-table',
  () => adminApi.comments({
    status: selectedStatus.value === 'ALL' ? null : selectedStatus.value,
    authorUsername: selectedAuthorUsername.value || null,
    postId: selectedPostId.value ? Number(selectedPostId.value) : null,
    sort: selectedSort.value,
    page: currentPage.value - 1,
    size: pageSize
  }),
  {
    watch: [currentPage, selectedStatus, selectedAuthorUsername, selectedPostId, selectedSort]
  }
)

function statusColor(value: unknown) {
  switch (value) {
    case 'VISIBLE':
      return 'success'
    case 'HIDDEN':
      return 'warning'
    default:
      return 'neutral'
  }
}

function commentId(row: unknown) {
  return row && typeof row === 'object' && 'id' in row && typeof row.id === 'number' ? row.id : 0
}

function commentLabel(row: unknown) {
  const id = commentId(row)

  return `Comment #${id}`
}

function commentAuthor(row: unknown) {
  if (!row || typeof row !== 'object') {
    return 'Unknown'
  }

  if ('author' in row && row.author && typeof row.author === 'object' && 'username' in row.author && typeof row.author.username === 'string') {
    return row.author.username
  }

  if ('authorUsername' in row && typeof row.authorUsername === 'string' && row.authorUsername) {
    return row.authorUsername
  }

  if ('username' in row && typeof row.username === 'string' && row.username) {
    return row.username
  }

  return 'userId' in row && typeof row.userId === 'number' ? `User #${row.userId}` : 'Unknown'
}

function isHidden(row: unknown) {
  return Boolean(row && typeof row === 'object' && 'status' in row && row.status === 'HIDDEN')
}

function openHideComment(row: unknown) {
  const id = commentId(row)

  if (!id) {
    return
  }

  hideTarget.value = {
    id,
    label: commentLabel(row)
  }
}

async function hideComment() {
  if (!hideTarget.value) {
    return
  }

  actionPendingId.value = hideTarget.value.id
  actionError.value = ''

  try {
    await moderatorApi.hideComment(hideTarget.value.id, { reason: 'Hidden from admin comment management.' })
    hideTarget.value = null
    await refresh()
  } catch (error) {
    actionError.value = getApiErrorMessage(error, 'Comment could not be hidden.')
  } finally {
    actionPendingId.value = null
  }
}
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Admin Comment Management"
      description="Review comments by status, author, or post."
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
      <div class="mb-6 grid gap-4 xl:grid-cols-[12rem_14rem_12rem_12rem_auto] xl:items-end">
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
          label="Post ID"
          name="postId"
        >
          <UInput
            v-model="selectedPostId"
            type="number"
            min="1"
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
        {{ comments ? `${comments.totalElements} ${comments.totalElements === 1 ? 'comment' : 'comments'}` : 'Loading comments' }}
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
        :rows="comments?.content || []"
        :total="comments?.totalElements || 0"
        :page-size="pageSize"
        :pending="pending"
        :error-description="error ? getApiErrorMessage(error, 'Comment management data could not be loaded.') : ''"
        empty-icon="i-lucide-message-square-text"
        empty-title="No comments found"
        empty-description="No comments match the selected filters."
        @retry="refresh"
      >
        <template #cell-body="{ value }">
          <p class="max-w-xl truncate">
            {{ value }}
          </p>
        </template>

        <template #cell-authorUsername="{ row }">
          {{ commentAuthor(row) }}
        </template>

        <template #cell-postId="{ value }">
          <UButton
            :to="`/posts/${value}`"
            :label="`#${value}`"
            color="neutral"
            variant="link"
            class="px-0"
          />
        </template>

        <template #cell-parentId="{ value }">
          {{ value || 'Root' }}
        </template>

        <template #cell-path="{ value }">
          <code class="text-xs text-muted">
            {{ value || 'None' }}
          </code>
        </template>

        <template #cell-status="{ value }">
          <UBadge
            :label="String(value)"
            :color="statusColor(value)"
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
              :disabled="isHidden(row)"
              :loading="actionPendingId === commentId(row)"
              @click="openHideComment(row)"
            />
            <UButton
              label="Delete"
              icon="i-lucide-trash-2"
              color="error"
              variant="soft"
              size="xs"
              disabled
              title="No admin comment delete endpoint is available yet."
            />
          </div>
        </template>
      </ManagementDataTable>

      <AppConfirmModal
        v-model:open="hideConfirmOpen"
        title="Hide comment"
        :description="hideTarget ? `Hide ${hideTarget.label}?` : ''"
        confirm-label="Hide comment"
        color="warning"
        @confirm="hideComment"
      />
    </UPageSection>
  </UContainer>
</template>
