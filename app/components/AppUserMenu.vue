<script setup lang="ts">
const { user, isAuthenticated } = useCurrentUser()
const { accountNavigation } = useAppNavigation()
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
        :items="[accountNavigation]"
        :content="{ align: 'end' }"
      >
        <UButton
          color="neutral"
          variant="ghost"
          :label="user.username"
          trailing-icon="i-lucide-chevron-down"
        />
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
