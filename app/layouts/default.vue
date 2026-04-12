<script setup lang="ts">
const { primaryNavigation, accountNavigation } = useAppNavigation()
</script>

<template>
  <div>
    <UHeader>
      <template #left>
        <NuxtLink
          to="/"
          aria-label="PixGen home"
        >
          <AppLogo />
        </NuxtLink>

        <AppNavigation />
      </template>

      <template #right>
        <UColorModeButton />
        <AppUserMenu />
      </template>

      <template #body>
        <UNavigationMenu
          :items="[primaryNavigation, accountNavigation]"
          orientation="vertical"
          class="lg:hidden"
        />
      </template>
    </UHeader>

    <UMain>
      <slot />
    </UMain>

    <USeparator icon="i-lucide-sparkles" />

    <UFooter>
      <template #left>
        <p class="text-sm text-muted">
          PixGen © {{ new Date().getFullYear() }}. AI image generation and publishing for creative workflows.
        </p>
      </template>

      <template #right>
        <UButton
          to="/dashboard/generate"
          icon="i-lucide-wand-sparkles"
          label="Start creating"
          color="neutral"
          variant="ghost"
        />
      </template>
    </UFooter>
  </div>
</template>
