<script setup lang="ts">
const { user, isAuthenticated, logout } = useCurrentUser()
const { accountNavigation } = useAppNavigation()
const { profileImageUrl } = useApiClient()
const profileImageVersion = useState('profile-image-version', () => 0)

const profileImageSrc = computed(() => {
  const separator = profileImageUrl().includes('?') ? '&' : '?'

  return `${profileImageUrl()}${separator}v=${profileImageVersion.value}`
})

const userMenuItems = computed(() => [
  accountNavigation.value,
  [{
    label: 'Log out',
    icon: 'i-lucide-log-out',
    onSelect: logout
  }]
])
</script>

<template>
  <div class="flex items-center gap-2">
    <template v-if="isAuthenticated && user">
      <UButton
        to="/dashboard/generate"
        icon="i-lucide-wand-sparkles"
        label="Generate"
        class="hidden sm:inline-flex"
      />

      <UDropdownMenu
        :items="userMenuItems"
        :content="{ align: 'end' }"
      >
        <UButton
          color="neutral"
          variant="ghost"
          trailing-icon="i-lucide-chevron-down"
        >
          <UAvatar
            :src="profileImageSrc"
            :alt="user.username"
            size="xs"
            icon="i-lucide-user-round"
          />
          <span>{{ user.username }}</span>
        </UButton>
      </UDropdownMenu>
    </template>

    <template v-else>
      <UButton
        to="/login"
        color="neutral"
        variant="ghost"
        label="Log in"
      />
      <UButton
        to="/register"
        label="Create account"
        class="hidden sm:inline-flex"
      />
    </template>
  </div>
</template>
