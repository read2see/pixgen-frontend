<script setup lang="ts">
interface RoleShellCard {
  title: string
  description: string
  icon: string
  to?: string
  endpointIds: string[]
  actionLabel?: string
}

withDefaults(defineProps<{
  title: string
  description: string
  badgeLabel: string
  cards: RoleShellCard[]
  plannedSummary?: string
}>(), {
  plannedSummary: 'These screens are placeholders until the backend endpoints are implemented.'
})
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      :title="title"
      :description="description"
    >
      <template #headline>
        <UBadge
          :label="badgeLabel"
          color="neutral"
          variant="soft"
        />
      </template>
    </UPageHeader>

    <div
      v-if="$slots.default"
      class="mt-8"
    >
      <slot />
    </div>

    <UAlert
      class="mt-8"
      color="warning"
      variant="subtle"
      icon="i-lucide-construction"
      title="Backend endpoints required"
      :description="plannedSummary"
    />

    <UPageSection class="pt-8">
      <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <UPageCard
          v-for="card in cards"
          :key="card.title"
          :title="card.title"
          :description="card.description"
          :icon="card.icon"
          variant="subtle"
        >
          <template #footer>
            <div class="flex flex-col gap-4">
              <div class="flex flex-wrap gap-2">
                <UBadge
                  v-for="endpointId in card.endpointIds"
                  :key="endpointId"
                  :label="`Deferred: ${endpointId}`"
                  color="neutral"
                  variant="soft"
                />
              </div>

              <div class="flex flex-wrap gap-2">
                <UButton
                  v-if="card.to"
                  :to="card.to"
                  :label="card.actionLabel || 'Open placeholder'"
                  color="neutral"
                  variant="soft"
                  trailing-icon="i-lucide-arrow-right"
                />
                <UButton
                  v-else
                  label="Actions disabled"
                  color="neutral"
                  variant="ghost"
                  icon="i-lucide-lock"
                  disabled
                />
              </div>
            </div>
          </template>
        </UPageCard>
      </div>
    </UPageSection>
  </UContainer>
</template>
