<script setup lang="ts">
import type { JobStatus, ManagementUpdatedSort } from '~/types/api'

definePageMeta({
  requiresAuth: true,
  roles: ['ADMIN']
})

useSeoMeta({
  title: 'Admin Jobs | PixGen',
  description: 'Review platform-wide PixGen generation jobs.'
})

const pageSize = 20
const route = useRoute()
const adminApi = useAdminApi()
const jobsApi = useJobsApi()

const statusOptions: { label: string, value: JobStatus | 'ALL' }[] = [
  { label: 'All jobs', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Running', value: 'RUNNING' },
  { label: 'Succeeded', value: 'SUCCEEDED' },
  { label: 'Failed', value: 'FAILED' },
  { label: 'Cancelled', value: 'CANCELLED' }
]

const sortOptions: { label: string, value: ManagementUpdatedSort }[] = [
  { label: 'Recently updated', value: 'updatedAt,desc' },
  { label: 'Oldest updated', value: 'updatedAt,asc' }
]

const columns = [
  { key: 'id', label: 'ID', class: 'w-20' },
  { key: 'userId', label: 'User' },
  { key: 'status', label: 'Status' },
  { key: 'prompt', label: 'Prompt', class: 'min-w-80' },
  { key: 'progress', label: 'Progress' },
  { key: 'modelId', label: 'Model' },
  { key: 'size', label: 'Size' },
  { key: 'queuePosition', label: 'Queue' },
  { key: 'estimatedWaitMs', label: 'Wait' },
  { key: 'creditsCost', label: 'Credits' },
  { key: 'startedAt', label: 'Started' },
  { key: 'completedAt', label: 'Completed' },
  { key: 'errorMessage', label: 'Error', class: 'min-w-72' },
  { key: 'createdAt', label: 'Created' },
  { key: 'updatedAt', label: 'Updated' },
  { key: 'actions', label: 'Actions', class: 'min-w-40' }
]

const cancelTarget = ref<{ id: number } | null>(null)
const actionPendingId = ref<number | null>(null)
const actionError = ref('')

const cancelConfirmOpen = computed({
  get: () => Boolean(cancelTarget.value),
  set: (open: boolean) => {
    if (!open) {
      cancelTarget.value = null
    }
  }
})

function normalizePage(value: unknown) {
  const parsed = Number(value)

  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 1
}

function normalizeStatus(value: unknown): JobStatus | 'ALL' {
  return statusOptions.some(option => option.value === value) ? value as JobStatus | 'ALL' : 'ALL'
}

function normalizeNumberFilter(value: unknown) {
  const parsed = Number(value)

  return Number.isFinite(parsed) && parsed > 0 ? String(Math.floor(parsed)) : ''
}

function normalizeDateFilter(value: unknown) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ''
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
  set: (status: JobStatus | 'ALL') => {
    void navigateTo({
      query: {
        ...route.query,
        status: status === 'ALL' ? undefined : status,
        page: undefined
      }
    })
  }
})

const selectedUserId = computed({
  get: () => normalizeNumberFilter(route.query.userId),
  set: (userId: string) => {
    void navigateTo({
      query: {
        ...route.query,
        userId: normalizeNumberFilter(userId) || undefined,
        page: undefined
      }
    })
  }
})

const selectedFrom = computed({
  get: () => normalizeDateFilter(route.query.from),
  set: (from: string) => {
    void navigateTo({
      query: {
        ...route.query,
        from: normalizeDateFilter(from) || undefined,
        page: undefined
      }
    })
  }
})

const selectedTo = computed({
  get: () => normalizeDateFilter(route.query.to),
  set: (to: string) => {
    void navigateTo({
      query: {
        ...route.query,
        to: normalizeDateFilter(to) || undefined,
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

const { data: jobs, pending, error, refresh } = await useAsyncData(
  'admin-jobs-table',
  () => adminApi.jobs({
    status: selectedStatus.value === 'ALL' ? null : selectedStatus.value,
    userId: selectedUserId.value ? Number(selectedUserId.value) : null,
    from: selectedFrom.value || null,
    to: selectedTo.value || null,
    sort: selectedSort.value,
    page: currentPage.value - 1,
    size: pageSize
  }),
  {
    watch: [currentPage, selectedStatus, selectedUserId, selectedFrom, selectedTo, selectedSort]
  }
)

function jobDimensions(row: unknown) {
  if (!row || typeof row !== 'object' || !('width' in row) || !('height' in row)) {
    return 'Unknown'
  }

  return typeof row.width === 'number' && typeof row.height === 'number' ? `${row.width}x${row.height}` : 'Unknown'
}

function formatWait(value: unknown) {
  if (typeof value !== 'number') {
    return 'None'
  }

  return value >= 1000 ? `${Math.round(value / 1000)}s` : `${value}ms`
}

function jobId(row: unknown) {
  return row && typeof row === 'object' && 'id' in row && typeof row.id === 'number' ? row.id : 0
}

function jobStatus(row: unknown): JobStatus | null {
  return row && typeof row === 'object' && 'status' in row && typeof row.status === 'string' ? row.status as JobStatus : null
}

function canCancel(row: unknown) {
  const status = jobStatus(row)

  return Boolean(status && !isTerminalJobStatus(status))
}

function openCancelJob(row: unknown) {
  const id = jobId(row)

  if (!id || !canCancel(row)) {
    return
  }

  cancelTarget.value = { id }
}

async function cancelJob() {
  if (!cancelTarget.value) {
    return
  }

  actionPendingId.value = cancelTarget.value.id
  actionError.value = ''

  try {
    await jobsApi.cancel(cancelTarget.value.id)
    cancelTarget.value = null
    await refresh()
  } catch (error) {
    actionError.value = getApiErrorMessage(error, 'Job cancellation could not be requested.')
  } finally {
    actionPendingId.value = null
  }
}
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Job Management"
      description="Review jobs across all users by status and owner."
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
      <div class="mb-6 grid gap-4 xl:grid-cols-[12rem_12rem_12rem_12rem_12rem_auto] xl:items-end">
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
          label="User ID"
          name="userId"
        >
          <UInput
            v-model="selectedUserId"
            type="number"
            min="1"
            placeholder="Any"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="From"
          name="from"
        >
          <UInput
            v-model="selectedFrom"
            type="date"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="To"
          name="to"
        >
          <UInput
            v-model="selectedTo"
            type="date"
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
        {{ jobs ? `${jobs.totalElements} ${jobs.totalElements === 1 ? 'job' : 'jobs'}` : 'Loading jobs' }}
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
        :rows="jobs?.content || []"
        :total="jobs?.totalElements || 0"
        :page-size="pageSize"
        :pending="pending"
        :error-description="error ? getApiErrorMessage(error, 'Job management data could not be loaded.') : ''"
        empty-icon="i-lucide-list-checks"
        empty-title="No jobs found"
        empty-description="No generation jobs match the selected filters."
        @retry="refresh"
      >
        <template #cell-status="{ value }">
          <JobStatusBadge
            v-if="typeof value === 'string'"
            :status="value as JobStatus"
          />
        </template>

        <template #cell-prompt="{ value }">
          <p class="max-w-xl truncate">
            {{ value }}
          </p>
        </template>

        <template #cell-progress="{ value }">
          {{ typeof value === 'number' ? `${value}%` : 'None' }}
        </template>

        <template #cell-size="{ row }">
          {{ jobDimensions(row) }}
        </template>

        <template #cell-estimatedWaitMs="{ value }">
          {{ formatWait(value) }}
        </template>

        <template #cell-startedAt="{ value }">
          {{ formatDateTime(typeof value === 'string' ? value : null) }}
        </template>

        <template #cell-completedAt="{ value }">
          {{ formatDateTime(typeof value === 'string' ? value : null) }}
        </template>

        <template #cell-errorMessage="{ value }">
          <p class="max-w-sm truncate text-error">
            {{ value || 'None' }}
          </p>
        </template>

        <template #cell-createdAt="{ value }">
          {{ formatDateTime(typeof value === 'string' ? value : null) }}
        </template>

        <template #cell-updatedAt="{ value }">
          {{ formatDateTime(typeof value === 'string' ? value : null) }}
        </template>

        <template #cell-actions="{ row }">
          <UButton
            label="Cancel"
            icon="i-lucide-ban"
            color="warning"
            variant="soft"
            size="xs"
            :disabled="!canCancel(row)"
            :loading="actionPendingId === jobId(row)"
            @click="openCancelJob(row)"
          />
        </template>
      </ManagementDataTable>

      <AppConfirmModal
        v-model:open="cancelConfirmOpen"
        title="Cancel job"
        :description="cancelTarget ? `Request cancellation for job #${cancelTarget.id}?` : ''"
        confirm-label="Cancel job"
        color="warning"
        @confirm="cancelJob"
      />
    </UPageSection>
  </UContainer>
</template>
