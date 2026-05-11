<script setup lang="ts">
import type { Post } from '~/types/api'

const props = defineProps<{
  post: Post
}>()

const createdAt = computed(() => formatDateTime(props.post.createdAt))
const imageLabel = computed(() => `${props.post.images.length} ${props.post.images.length === 1 ? 'image' : 'images'}`)
const creatorName = computed(() => props.post.author?.username || props.post.username || props.post.authorUsername || `User #${props.post.userId}`)
</script>

<template>
  <UPageCard
    :to="`/posts/${post.id}`"
    class="overflow-hidden"
  >
    <template #header>
      <PostImageGallery
        :images="post.images.slice(0, 4)"
        :title="post.title"
        compact
      />
    </template>

    <div class="space-y-4">
      <div class="flex flex-wrap items-center gap-2 text-xs text-muted">
        <UBadge
          color="neutral"
          variant="soft"
          :label="imageLabel"
        />
        <span>Posted {{ createdAt }}</span>
      </div>

      <div>
        <h2 class="line-clamp-2 text-xl font-semibold text-highlighted">
          {{ post.title }}
        </h2>
        <p
          v-if="post.body"
          class="mt-2 line-clamp-3 text-sm text-muted"
        >
          {{ post.body }}
        </p>
      </div>

      <div class="flex items-center justify-between gap-3 text-sm text-muted">
        <span>{{ creatorName }}</span>
        <span class="inline-flex items-center gap-1 text-primary">
          View post
          <UIcon
            name="i-lucide-arrow-right"
            class="size-4"
          />
        </span>
      </div>
    </div>
  </UPageCard>
</template>
