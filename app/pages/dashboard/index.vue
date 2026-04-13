<script setup lang="ts">
definePageMeta({
  requiresAuth: true,
  middleware: 'auth'
})

useSeoMeta({
  title: 'Dashboard | PixGen',
  description: 'Your PixGen account overview.'
})

const { user } = useCurrentUser()
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Dashboard"
      :description="user ? `Welcome back, ${user.username}. Generation and image tools will appear here as the next slices are wired.` : 'Loading your PixGen account.'"
    />

    <UPageSection>
      <AppEmptyState
        icon="i-lucide-layout-dashboard"
        title="Dashboard foundation is ready"
        description="Generation jobs, images, and post creation will build on this authenticated area."
      >
        <UButton
          to="/"
          label="Explore PixGen"
          icon="i-lucide-sparkles"
          color="neutral"
          variant="soft"
        />
      </AppEmptyState>
    </UPageSection>
  </UContainer>
</template>
