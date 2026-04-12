<script setup lang="ts">
const { primaryNavigation } = useAppNavigation()
</script>

<template>
  <UNavigationMenu
    :items="primaryNavigation"
    class="hidden lg:flex"
  />
</template>
