<script setup lang="ts">
import type { ManagementUpdatedSort } from '~/types/api'

definePageMeta({
  requiresAuth: true,
  roles: ['ADMIN']
})

useSeoMeta({
  title: 'Admin Images | PixGen',
  description: 'Review generated PixGen images across all users.'
})

const pageSize = 20
const route = useRoute()
const adminApi = useAdminApi()

const sortOptions: { label: string, value: ManagementUpdatedSort }[] = [
  { label: 'Recently updated', value: 'updatedAt,desc' },
  { label: 'Oldest updated', value: 'updatedAt,asc' }
]

const columns = [
  { key: 'id', label: 'ID', class: 'w-20' },
  { key: 'preview', label: 'Preview' },
  { key: 'userId', label: 'User' },
  { key: 'jobId', label: 'Job' },
  { key: 'prompt', label: 'Prompt', class: 'min-w-96' },
  { key: 'negativePrompt', label: 'Negative prompt', class: 'min-w-72' },
  { key: 'modelId', label: 'Model' },
  { key: 'size', label: 'Size' },
  { key: 'mimeType', label: 'MIME' },
  { key: 'fileSizeBytes', label: 'File size' },
  { key: 'sampler', label: 'Sampler' },
  { key: 'numInferenceSteps', label: 'Steps' },
  { key: 'guidanceScale', label: 'Guidance' },
  { key: 'seed', label: 'Seed' },
  { key: 'createdAt', label: 'Created' },
  { key: 'updatedAt', label: 'Updated' },
  { key: 'actions', label: 'Actions', class: 'min-w-32' }
]

function normalizePage(value: unknown) {
  const parsed = Number(value)

  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 1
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

const selectedJobId = computed({
  get: () => normalizeNumberFilter(route.query.jobId),
  set: (jobId: string) => {
    void navigateTo({
      query: {
        ...route.query,
        jobId: normalizeNumberFilter(jobId) || undefined,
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

const { data: images, pending, error, refresh } = await useAsyncData(
  'admin-images-table',
  () => adminApi.images({
    userId: selectedUserId.value ? Number(selectedUserId.value) : null,
    jobId: selectedJobId.value ? Number(selectedJobId.value) : null,
    sort: selectedSort.value,
    page: currentPage.value - 1,
    size: pageSize
  }),
  {
    watch: [currentPage, selectedUserId, selectedJobId, selectedSort]
  }
)

function imageId(row: unknown) {
  return row && typeof row === 'object' && 'id' in row && typeof row.id === 'number' ? row.id : 0
}

function imagePrompt(row: unknown) {
  return row && typeof row === 'object' && 'prompt' in row && typeof row.prompt === 'string' ? row.prompt : ''
}

function imageDimensions(row: unknown) {
  if (!row || typeof row !== 'object' || !('width' in row) || !('height' in row)) {
    return 'Unknown'
  }

  return typeof row.width === 'number' && typeof row.height === 'number' ? `${row.width}x${row.height}` : 'Unknown'
}

function formatFileSize(value: unknown) {
  if (typeof value !== 'number' || value <= 0) {
    return 'None'
  }

  if (value < 1024) {
    return `${value} B`
  }

  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(1)} KB`
  }

  return `${(value / (1024 * 1024)).toFixed(1)} MB`
}
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Admin Image Management"
      description="Review generated images by user or generation job."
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
      <div class="mb-6 grid gap-4 xl:grid-cols-[12rem_12rem_12rem_auto] xl:items-end">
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
          label="Job ID"
          name="jobId"
        >
          <UInput
            v-model="selectedJobId"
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
        {{ images ? `${images.totalElements} ${images.totalElements === 1 ? 'image' : 'images'}` : 'Loading images' }}
      </p>

      <ManagementDataTable
        v-model:page="currentPage"
        :columns="columns"
        :rows="images?.content || []"
        :total="images?.totalElements || 0"
        :page-size="pageSize"
        :pending="pending"
        :error-description="error ? getApiErrorMessage(error, 'Image management data could not be loaded.') : ''"
        empty-icon="i-lucide-images"
        empty-title="No images found"
        empty-description="No images match the selected filters."
        @retry="refresh"
      >
        <template #cell-preview="{ row }">
          <AppImage
            :id="imageId(row)"
            :alt="imagePrompt(row) || `Image #${imageId(row)}`"
            aspect-class="size-16"
            class="size-16 rounded-lg object-cover"
          />
        </template>

        <template #cell-jobId="{ value }">
          {{ value || 'None' }}
        </template>

        <template #cell-prompt="{ value }">
          <p class="max-w-xl truncate">
            {{ value }}
          </p>
        </template>

        <template #cell-negativePrompt="{ value }">
          <p class="max-w-md truncate">
            {{ value || 'None' }}
          </p>
        </template>

        <template #cell-size="{ row }">
          {{ imageDimensions(row) }}
        </template>

        <template #cell-fileSizeBytes="{ value }">
          {{ formatFileSize(value) }}
        </template>

        <template #cell-createdAt="{ value }">
          {{ formatDateTime(typeof value === 'string' ? value : null) }}
        </template>

        <template #cell-updatedAt="{ value }">
          {{ formatDateTime(typeof value === 'string' ? value : null) }}
        </template>

        <template #cell-actions>
          <UButton
            label="Delete"
            icon="i-lucide-trash-2"
            color="error"
            variant="soft"
            size="xs"
            disabled
            title="No admin image delete endpoint is available yet."
          />
        </template>
      </ManagementDataTable>
    </UPageSection>
  </UContainer>
</template>
