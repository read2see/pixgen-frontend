<script setup lang="ts">
definePageMeta({
  requiresAuth: true,
  roles: ['MODERATOR', 'ADMIN']
})

useSeoMeta({
  title: 'Moderator | PixGen',
  description: 'PixGen moderation queues for content review.'
})

const moderatorCards = [
  {
    title: 'Post Queue',
    description: 'Review posts by moderation and publication status.',
    icon: 'i-lucide-panels-top-left',
    to: '/moderator/posts',
    endpointIds: ['moderator.posts', 'moderator.hidePost'],
    actionLabel: 'Open posts'
  },
  {
    title: 'Comment Queue',
    description: 'Review comments by visibility status.',
    icon: 'i-lucide-message-square-text',
    to: '/moderator/comments',
    endpointIds: ['moderator.comments', 'moderator.hideComment'],
    actionLabel: 'Open comments'
  },
  {
    title: 'Image Queue',
    description: 'Review generated images in a paginated queue.',
    icon: 'i-lucide-images',
    to: '/moderator/images',
    endpointIds: ['moderator.images'],
    actionLabel: 'Open images'
  }
]
</script>

<template>
  <RoleManagementShell
    title="Moderator"
    description="Role-protected moderation entry point for content review queues."
    badge-label="Moderator or admin"
    :cards="moderatorCards"
    planned-summary="The queue screens are wired to the planned moderation endpoints. Backend implementations should follow the generated endpoint spec."
  />
</template>
