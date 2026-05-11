<script setup lang="ts">
import type { Image } from '~/types/api'

const props = defineProps<{
  image: Image
}>()

const dimensions = computed(() => `${props.image.width} x ${props.image.height}`)
</script>

<template>
  <UPageCard class="overflow-hidden">
    <template #header>
      <AppImage
        :id="image.id"
        :alt="image.prompt"
      />
    </template>

    <div class="space-y-4">
      <div>
        <h2 class="line-clamp-2 font-semibold text-highlighted">
          Image #{{ image.id }}
        </h2>
        <p class="mt-2 line-clamp-3 text-sm text-muted">
          {{ image.prompt }}
        </p>
      </div>

      <dl class="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt class="text-muted">
            Size
          </dt>
          <dd class="font-medium text-highlighted">
            {{ dimensions }}
          </dd>
        </div>
        <div>
          <dt class="text-muted">
            Model
          </dt>
          <dd class="truncate font-medium text-highlighted">
            {{ image.modelId }}
          </dd>
        </div>
        <div>
          <dt class="text-muted">
            Created
          </dt>
          <dd class="font-medium text-highlighted">
            {{ formatDateTime(image.createdAt) }}
          </dd>
        </div>
        <div>
          <dt class="text-muted">
            Job
          </dt>
          <dd class="font-medium text-highlighted">
            <UButton
              v-if="image.jobId"
              :to="`/dashboard/jobs/${image.jobId}`"
              :label="`#${image.jobId}`"
              color="primary"
              variant="link"
              class="h-auto p-0"
            />
            <span v-else>None</span>
          </dd>
        </div>
      </dl>

      <UButton
        :to="{ path: '/dashboard/posts/create', query: { imageId: image.id } }"
        label="Create post"
        icon="i-lucide-send"
        color="neutral"
        variant="soft"
        block
      />
    </div>
  </UPageCard>
</template>
