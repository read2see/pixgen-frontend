<script setup lang="ts">
definePageMeta({
  requiresAuth: true,
  roles: ['ADMIN']
})

useSeoMeta({
  title: 'Admin | PixGen',
  description: 'PixGen administration tools for platform management.'
})

const adminApi = useAdminApi()

const { data: ping, pending, error, refresh } = await useAsyncData(
  'admin-ping',
  () => adminApi.ping()
)

const adminCards = [
  {
    title: 'Platform Overview',
    description: 'Future totals for users, posts, images, active jobs, failures, and moderation activity.',
    icon: 'i-lucide-chart-no-axes-combined',
    endpointIds: ['admin.overview']
  },
  {
    title: 'User Management',
    description: 'Search users and review role, enabled-state, verification, and credit metadata.',
    icon: 'i-lucide-users',
    to: '/admin/users',
    endpointIds: ['admin.users'],
    actionLabel: 'Open users'
  },
  {
    title: 'Job Management',
    description: 'Review platform-wide generation jobs by status and owner.',
    icon: 'i-lucide-list-checks',
    to: '/admin/jobs',
    endpointIds: ['admin.jobs'],
    actionLabel: 'Open jobs'
  },
  {
    title: 'Post Management',
    description: 'Review post state, visibility, author usernames, and update timestamps.',
    icon: 'i-lucide-panels-top-left',
    to: '/admin/posts',
    endpointIds: ['admin.posts'],
    actionLabel: 'Open posts'
  },
  {
    title: 'Comment Management',
    description: 'Review comment status, author, and post associations.',
    icon: 'i-lucide-message-square-text',
    to: '/admin/comments',
    endpointIds: ['admin.comments'],
    actionLabel: 'Open comments'
  },
  {
    title: 'Image Management',
    description: 'Review generated images by user, job, prompt, model, and dimensions.',
    icon: 'i-lucide-images',
    to: '/admin/images',
    endpointIds: ['admin.images'],
    actionLabel: 'Open images'
  },
  {
    title: 'Platform Settings',
    description: 'Operational settings and audit controls are waiting on backend support.',
    icon: 'i-lucide-settings',
    to: '/admin/settings',
    endpointIds: ['admin.settings']
  }
]
</script>

<template>
  <RoleManagementShell
    title="Admin"
    description="Role-protected administration entry point for platform management."
    badge-label="Admin only"
    :cards="adminCards"
    planned-summary="The table screens are wired to the planned management endpoints. Backend implementations should follow the generated endpoint spec."
  >
    <AppLoadingState
      v-if="pending"
      title="Checking admin access"
      description="Calling the implemented admin ping endpoint."
    />

    <AppErrorState
      v-else-if="error"
      title="Admin ping failed"
      :description="getApiErrorMessage(error, 'The admin smoke check could not be completed.')"
      @retry="refresh"
    />

    <UAlert
      v-else
      color="success"
      variant="subtle"
      icon="i-lucide-shield-check"
      title="Admin access confirmed"
      :description="ping?.pong ? 'The implemented admin.ping endpoint responded successfully.' : 'The admin endpoint responded, but did not return the expected pong flag.'"
    />
  </RoleManagementShell>
</template>
