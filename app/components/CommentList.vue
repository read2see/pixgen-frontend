<script setup lang="ts">
import type { Comment } from '~/types/api'

const props = defineProps<{
  comments: Comment[]
  postId: number
}>()

const emit = defineEmits<{
  refresh: []
}>()

const commentsApi = useCommentsApi()
const { user } = useCurrentUser()
const activeReplyId = ref<number | null>(null)
const activeEditId = ref<number | null>(null)
const editBody = ref('')
const editPending = ref(false)
const deletePendingId = ref<number | null>(null)
const deleteConfirmId = ref<number | null>(null)
const actionError = ref('')
const deleteConfirmOpen = computed({
  get: () => Boolean(deleteConfirmId.value),
  set: (open: boolean) => {
    if (!open) {
      deleteConfirmId.value = null
    }
  }
})

const visibleComments = computed(() => {
  return [...props.comments].sort((a, b) => a.path.localeCompare(b.path))
})

function indentStyle(depth: number) {
  return {
    marginLeft: `${Math.min(depth, 4) * 1.25}rem`
  }
}

function handleCreated() {
  activeReplyId.value = null
  emit('refresh')
}

function commentAuthorName(comment: Comment) {
  return comment.author?.username || comment.username || comment.authorUsername || `User #${comment.userId}`
}

function canManageComment(comment: Comment) {
  return comment.status === 'VISIBLE' && user.value?.id === comment.userId
}

function startEdit(comment: Comment) {
  activeReplyId.value = null
  activeEditId.value = comment.id
  editBody.value = comment.body
  actionError.value = ''
}

function cancelEdit() {
  activeEditId.value = null
  editBody.value = ''
}

async function updateComment(comment: Comment) {
  const trimmedBody = editBody.value.trim()

  if (!trimmedBody) {
    actionError.value = 'Write a comment before saving.'
    return
  }

  editPending.value = true
  actionError.value = ''

  try {
    await commentsApi.updateOwn(props.postId, comment.id, {
      body: trimmedBody
    })
    cancelEdit()
    emit('refresh')
  } catch (error) {
    actionError.value = getApiErrorMessage(error, 'Unable to update this comment.')
  } finally {
    editPending.value = false
  }
}

async function deleteComment() {
  if (!deleteConfirmId.value) {
    return
  }

  deletePendingId.value = deleteConfirmId.value
  actionError.value = ''

  try {
    await commentsApi.deleteOwn(props.postId, deleteConfirmId.value)
    deleteConfirmId.value = null
    emit('refresh')
  } catch (error) {
    actionError.value = getApiErrorMessage(error, 'Unable to delete this comment.')
  } finally {
    deletePendingId.value = null
  }
}
</script>

<template>
  <div class="space-y-4">
    <UAlert
      v-if="actionError"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      title="Comment action failed"
      :description="actionError"
    />

    <AppEmptyState
      v-if="!visibleComments.length"
      icon="i-lucide-message-circle"
      title="No comments yet"
      description="Start the conversation for this post."
    />

    <article
      v-for="comment in visibleComments"
      v-else
      :key="comment.id"
      class="rounded-2xl border border-default bg-default p-4"
      :style="indentStyle(comment.depth)"
    >
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2 text-sm">
          <span class="font-medium text-highlighted">{{ commentAuthorName(comment) }}</span>
          <span class="text-muted">{{ formatDateTime(comment.createdAt) }}</span>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <UBadge
            v-if="comment.status !== 'VISIBLE'"
            color="neutral"
            variant="subtle"
            :label="comment.status.toLowerCase()"
          />
          <template v-if="canManageComment(comment)">
            <UButton
              size="xs"
              color="neutral"
              variant="ghost"
              icon="i-lucide-pencil"
              label="Edit"
              @click="startEdit(comment)"
            />
            <UButton
              size="xs"
              color="error"
              variant="ghost"
              icon="i-lucide-trash-2"
              label="Delete"
              :loading="deletePendingId === comment.id"
              @click="deleteConfirmId = comment.id"
            />
          </template>
        </div>
      </div>

      <div
        v-if="activeEditId === comment.id"
        class="mt-3 space-y-3"
      >
        <UTextarea
          v-model="editBody"
          :rows="3"
          class="w-full"
        />
        <div class="flex flex-wrap gap-2">
          <UButton
            size="xs"
            label="Save"
            icon="i-lucide-check"
            :loading="editPending"
            :disabled="editPending"
            @click="updateComment(comment)"
          />
          <UButton
            size="xs"
            label="Cancel"
            color="neutral"
            variant="ghost"
            :disabled="editPending"
            @click="cancelEdit"
          />
        </div>
      </div>

      <p
        v-else
        class="mt-3 whitespace-pre-line text-sm"
        :class="comment.status === 'VISIBLE' ? 'text-default' : 'text-muted italic'"
      >
        {{ comment.status === 'VISIBLE' ? comment.body : 'This comment is not visible.' }}
      </p>

      <div
        v-if="comment.status === 'VISIBLE' && activeEditId !== comment.id"
        class="mt-3"
      >
        <UButton
          size="xs"
          color="neutral"
          variant="ghost"
          icon="i-lucide-reply"
          label="Reply"
          @click="activeReplyId = activeReplyId === comment.id ? null : comment.id"
        />
      </div>

      <CommentForm
        v-if="activeReplyId === comment.id"
        :post-id="postId"
        :parent-id="comment.id"
        button-label="Post reply"
        placeholder="Write a reply..."
        class="mt-4"
        @created="handleCreated"
        @cancel="activeReplyId = null"
      />
    </article>

    <AppConfirmModal
      v-model:open="deleteConfirmOpen"
      title="Delete comment?"
      description="This removes your comment from the thread. This action cannot be undone."
      confirm-label="Delete comment"
      color="error"
      @confirm="deleteComment"
    />
  </div>
</template>
