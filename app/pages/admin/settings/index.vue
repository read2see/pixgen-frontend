<script setup lang="ts">
definePageMeta({
  requiresAuth: true,
  roles: ['ADMIN']
})

useSeoMeta({
  title: 'Admin Settings | PixGen',
  description: 'Placeholder for future PixGen platform settings.'
})

const cards = [
  {
    title: 'Platform Configuration',
    description: 'Generation limits, feature flags, and operational controls will stay disabled until a settings API exists.',
    icon: 'i-lucide-sliders-horizontal',
    endpointIds: ['admin.settings']
  },
  {
    title: 'Audit Trail',
    description: 'Administrative audit events are deferred with the rest of the platform settings contract.',
    icon: 'i-lucide-scroll-text',
    endpointIds: ['admin.settings']
  }
]
</script>

<template>
  <RoleManagementShell
    title="Admin Settings"
    description="Admin-only placeholder for future platform configuration and audit controls."
    badge-label="Admin placeholder"
    :cards="cards"
    planned-summary="admin.settings is referenced as a future target but is not defined as an implemented endpoint. No settings mutations are available."
  />
</template>
