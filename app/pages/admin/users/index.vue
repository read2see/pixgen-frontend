<script setup lang="ts">
import type { ManagementUpdatedSort, UserRole } from '~/types/api'

definePageMeta({
  requiresAuth: true,
  roles: ['ADMIN']
})

useSeoMeta({
  title: 'Admin Users | PixGen',
  description: 'Search and review PixGen user accounts.'
})

const pageSize = 20
const creditGrantAmount = 10
const route = useRoute()
const adminApi = useAdminApi()
const usersApi = useUsersApi()

const roleOptions: { label: string, value: UserRole | 'ALL' }[] = [
  { label: 'All roles', value: 'ALL' },
  { label: 'Users', value: 'USER' },
  { label: 'Moderators', value: 'MODERATOR' },
  { label: 'Admins', value: 'ADMIN' }
]

const enabledOptions = [
  { label: 'All accounts', value: 'ALL' },
  { label: 'Enabled', value: 'true' },
  { label: 'Disabled', value: 'false' }
]

const sortOptions: { label: string, value: ManagementUpdatedSort }[] = [
  { label: 'Recently updated', value: 'updatedAt,desc' },
  { label: 'Oldest updated', value: 'updatedAt,asc' }
]

const columns = [
  { key: 'id', label: 'ID', class: 'w-20' },
  { key: 'username', label: 'Username' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role' },
  { key: 'enabled', label: 'Enabled' },
  { key: 'verified', label: 'Verified' },
  { key: 'credits', label: 'Credits' },
  { key: 'createdAt', label: 'Created' },
  { key: 'updatedAt', label: 'Updated' },
  { key: 'actions', label: 'Actions', class: 'min-w-80' }
]

const grantTarget = ref<{ id: number, username: string } | null>(null)
const actionPendingId = ref<number | null>(null)
const actionError = ref('')

const grantConfirmOpen = computed({
  get: () => Boolean(grantTarget.value),
  set: (open: boolean) => {
    if (!open) {
      grantTarget.value = null
    }
  }
})

function normalizePage(value: unknown) {
  const parsed = Number(value)

  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 1
}

function normalizeRole(value: unknown): UserRole | 'ALL' {
  return roleOptions.some(option => option.value === value) ? value as UserRole | 'ALL' : 'ALL'
}

function normalizeEnabled(value: unknown) {
  return enabledOptions.some(option => option.value === value) ? String(value) : 'ALL'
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

const searchQuery = computed({
  get: () => typeof route.query.q === 'string' ? route.query.q : '',
  set: (q: string) => {
    void navigateTo({
      query: {
        ...route.query,
        q: q || undefined,
        page: undefined
      }
    })
  }
})

const selectedRole = computed({
  get: () => normalizeRole(route.query.role),
  set: (role: UserRole | 'ALL') => {
    void navigateTo({
      query: {
        ...route.query,
        role: role === 'ALL' ? undefined : role,
        page: undefined
      }
    })
  }
})

const selectedEnabled = computed({
  get: () => normalizeEnabled(route.query.enabled),
  set: (enabled: string) => {
    void navigateTo({
      query: {
        ...route.query,
        enabled: enabled === 'ALL' ? undefined : enabled,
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

const { data: users, pending, error, refresh } = await useAsyncData(
  'admin-users-table',
  () => adminApi.users({
    q: searchQuery.value || null,
    role: selectedRole.value === 'ALL' ? null : selectedRole.value,
    enabled: selectedEnabled.value === 'ALL' ? null : selectedEnabled.value === 'true',
    sort: selectedSort.value,
    page: currentPage.value - 1,
    size: pageSize
  }),
  {
    watch: [currentPage, searchQuery, selectedRole, selectedEnabled, selectedSort]
  }
)

function roleColor(value: unknown) {
  switch (value) {
    case 'ADMIN':
      return 'error'
    case 'MODERATOR':
      return 'primary'
    default:
      return 'neutral'
  }
}

function userId(row: unknown) {
  return row && typeof row === 'object' && 'id' in row && typeof row.id === 'number' ? row.id : 0
}

function username(row: unknown) {
  return row && typeof row === 'object' && 'username' in row && typeof row.username === 'string' ? row.username : `User #${userId(row)}`
}

function openGrantCredits(row: unknown) {
  const id = userId(row)

  if (!id) {
    return
  }

  grantTarget.value = {
    id,
    username: username(row)
  }
}

async function grantCredits() {
  if (!grantTarget.value) {
    return
  }

  actionPendingId.value = grantTarget.value.id
  actionError.value = ''

  try {
    await usersApi.increaseCredits(grantTarget.value.id, { amount: creditGrantAmount })
    grantTarget.value = null
    await refresh()
  } catch (error) {
    actionError.value = getApiErrorMessage(error, 'Credits could not be granted.')
  } finally {
    actionPendingId.value = null
  }
}
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="User Management"
      description="Search accounts, filter by role or enabled state, and review account metadata."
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
      <div class="mb-6 grid gap-4 xl:grid-cols-[1fr_12rem_12rem_12rem_auto] xl:items-end">
        <UFormField
          label="Search users"
          name="q"
        >
          <UInput
            v-model="searchQuery"
            placeholder="Email or username"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Role"
          name="role"
        >
          <select
            v-model="selectedRole"
            class="w-full rounded-md border border-default bg-default px-3 py-2 text-sm text-highlighted outline-none focus:ring-2 focus:ring-primary"
          >
            <option
              v-for="option in roleOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
        </UFormField>

        <UFormField
          label="Account state"
          name="enabled"
        >
          <select
            v-model="selectedEnabled"
            class="w-full rounded-md border border-default bg-default px-3 py-2 text-sm text-highlighted outline-none focus:ring-2 focus:ring-primary"
          >
            <option
              v-for="option in enabledOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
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
        {{ users ? `${users.totalElements} ${users.totalElements === 1 ? 'user' : 'users'}` : 'Loading users' }}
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
        :rows="users?.content || []"
        :total="users?.totalElements || 0"
        :page-size="pageSize"
        :pending="pending"
        :error-description="error ? getApiErrorMessage(error, 'User management data could not be loaded.') : ''"
        empty-icon="i-lucide-users"
        empty-title="No users found"
        empty-description="No accounts match the selected filters."
        @retry="refresh"
      >
        <template #cell-role="{ value }">
          <UBadge
            :label="String(value)"
            :color="roleColor(value)"
            variant="soft"
          />
        </template>

        <template #cell-enabled="{ value }">
          <UBadge
            :label="value ? 'Enabled' : 'Disabled'"
            :color="value ? 'success' : 'error'"
            variant="soft"
          />
        </template>

        <template #cell-verified="{ value }">
          <UBadge
            :label="value ? 'Verified' : 'Unverified'"
            :color="value ? 'success' : 'warning'"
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
              label="Grant 10 credits"
              icon="i-lucide-coins"
              color="neutral"
              variant="soft"
              size="xs"
              :loading="actionPendingId === userId(row)"
              @click="openGrantCredits(row)"
            />
            <UButton
              label="Promote"
              icon="i-lucide-arrow-up"
              color="neutral"
              variant="soft"
              size="xs"
              disabled
              title="No admin role-change endpoint is available yet."
            />
            <UButton
              label="Demote"
              icon="i-lucide-arrow-down"
              color="neutral"
              variant="soft"
              size="xs"
              disabled
              title="No admin role-change endpoint is available yet."
            />
          </div>
        </template>
      </ManagementDataTable>

      <AppConfirmModal
        v-model:open="grantConfirmOpen"
        title="Grant credits"
        :description="grantTarget ? `Grant ${creditGrantAmount} credits to ${grantTarget.username}?` : ''"
        confirm-label="Grant credits"
        @confirm="grantCredits"
      />
    </UPageSection>
  </UContainer>
</template>
