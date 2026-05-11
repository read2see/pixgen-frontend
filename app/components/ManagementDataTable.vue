<script setup lang="ts">
interface ManagementTableColumn {
  key: string
  label: string
  class?: string
}

const page = defineModel<number>('page', { required: true })

const props = withDefaults(defineProps<{
  columns: ManagementTableColumn[]
  rows: unknown[]
  total: number
  pageSize: number
  pending?: boolean
  errorDescription?: string
  rowKey?: string | ((row: unknown, index: number) => string | number)
  loadingTitle?: string
  loadingDescription?: string
  emptyIcon?: string
  emptyTitle?: string
  emptyDescription?: string
}>(), {
  pending: false,
  errorDescription: '',
  rowKey: 'id',
  loadingTitle: 'Loading management data',
  loadingDescription: 'Fetching the latest records.',
  emptyIcon: 'i-lucide-table',
  emptyTitle: 'No records found',
  emptyDescription: 'Try changing the filters or refreshing the page.'
})

const emit = defineEmits<{
  retry: []
}>()

const totalPages = computed(() => Math.ceil(props.total / props.pageSize))

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function cellValue(row: unknown, key: string) {
  return isRecord(row) ? row[key] : undefined
}

function rowIdentity(row: unknown, index: number) {
  if (typeof props.rowKey === 'function') {
    return props.rowKey(row, index)
  }

  const value = cellValue(row, props.rowKey)

  return typeof value === 'string' || typeof value === 'number' ? value : index
}

function formatCell(value: unknown) {
  if (value === null || value === undefined || value === '') {
    return 'None'
  }

  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No'
  }

  if (typeof value === 'number' || typeof value === 'string') {
    return String(value)
  }

  return JSON.stringify(value)
}
</script>

<template>
  <AppLoadingState
    v-if="pending"
    :title="loadingTitle"
    :description="loadingDescription"
  />

  <AppErrorState
    v-else-if="errorDescription"
    title="Unable to load records"
    :description="errorDescription"
    @retry="emit('retry')"
  />

  <AppEmptyState
    v-else-if="rows.length === 0"
    :icon="emptyIcon"
    :title="emptyTitle"
    :description="emptyDescription"
  />

  <template v-else>
    <UCard>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-default text-sm">
          <thead>
            <tr>
              <th
                v-for="column in columns"
                :key="column.key"
                scope="col"
                class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted"
                :class="column.class"
              >
                {{ column.label }}
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            <tr
              v-for="(row, rowIndex) in rows"
              :key="rowIdentity(row, rowIndex)"
              class="align-top"
            >
              <td
                v-for="column in columns"
                :key="column.key"
                class="px-4 py-4 text-highlighted"
                :class="column.class"
              >
                <slot
                  :name="`cell-${column.key}`"
                  :row="row"
                  :value="cellValue(row, column.key)"
                >
                  {{ formatCell(cellValue(row, column.key)) }}
                </slot>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </UCard>

    <AppPagination
      v-if="totalPages > 1"
      v-model="page"
      :total="total"
      :page-size="pageSize"
    />
  </template>
</template>
