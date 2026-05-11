<script setup lang="ts">
definePageMeta({
  requiresAuth: true,
  middleware: 'auth'
})

useSeoMeta({
  title: 'Settings | PixGen',
  description: 'Manage your PixGen account settings.'
})

const { user } = useCurrentUser()

const verificationDescription = computed(() => {
  if (!user.value) {
    return 'Loading your verification status.'
  }

  return user.value.verified
    ? 'Your email is verified and account recovery is enabled.'
    : 'Verify your email to keep account recovery and notices available.'
})
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Settings"
      description="Manage the account options currently supported by the PixGen API."
    />

    <UPageSection class="pt-8">
      <div class="grid gap-6 lg:grid-cols-3">
        <UPageCard
          title="Profile"
          description="Update your profile image and review account identity fields."
          icon="i-lucide-user-round"
          to="/settings/profile"
        />

        <UPageCard
          title="Security"
          :description="verificationDescription"
          icon="i-lucide-shield-check"
          to="/settings/security"
        >
          <template #footer>
            <UBadge
              v-if="user"
              :label="user.verified ? 'Verified' : 'Needs verification'"
              :color="user.verified ? 'success' : 'warning'"
              variant="subtle"
            />
          </template>
        </UPageCard>

        <UPageCard
          title="Profile Editing"
          description="Username editing is planned, but the backend endpoint is not implemented yet."
          icon="i-lucide-construction"
          variant="subtle"
        >
          <template #footer>
            <UBadge
              label="Deferred: users.updateProfile"
              color="neutral"
              variant="soft"
            />
          </template>
        </UPageCard>
      </div>
    </UPageSection>
  </UContainer>
</template>
