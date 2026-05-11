<script setup lang="ts">
const props = withDefaults(defineProps<{
  postId: number
  parentId?: number | null
  placeholder?: string
  buttonLabel?: string
}>(), {
  parentId: null,
  placeholder: 'Add a thoughtful comment...',
  buttonLabel: 'Post comment'
})

const emit = defineEmits<{
  created: []
  cancel: []
}>()

const route = useRoute()
const commentsApi = useCommentsApi()
const { isAuthenticated } = useCurrentUser()

const body = ref('')
const pending = ref(false)
const error = ref('')
const fieldErrors = ref<Record<string, string>>({})

async function submit() {
  if (!isAuthenticated.value) {
    await navigateTo({
      path: '/login',
      query: { redirect: route.fullPath }
    })
    return
  }

  const trimmedBody = body.value.trim()

  if (!trimmedBody) {
    fieldErrors.value = { body: 'Write a comment before posting.' }
    error.value = 'Write a comment before posting.'
    return
  }

  pending.value = true
  error.value = ''
  fieldErrors.value = {}

  try {
    await commentsApi.create(props.postId, {
      parent_id: props.parentId,
      body: trimmedBody
    })
    body.value = ''
    emit('created')
  } catch (err) {
    fieldErrors.value = getApiFieldErrors(err)
    error.value = getApiErrorMessage(err, 'Unable to post your comment.')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <form
    class="space-y-3"
    @submit.prevent="submit"
  >
    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      title="Comment failed"
      :description="error"
    />

    <UFormField
      name="body"
      :error="fieldErrors.body"
    >
      <UTextarea
        v-model="body"
        :placeholder="placeholder"
        :rows="parentId ? 3 : 4"
        class="w-full"
      />
    </UFormField>

    <div class="flex flex-wrap items-center gap-3">
      <UButton
        type="submit"
        :label="isAuthenticated ? buttonLabel : 'Log in to comment'"
        icon="i-lucide-message-circle"
        :loading="pending"
        :disabled="pending"
      />
      <UButton
        v-if="parentId"
        type="button"
        label="Cancel"
        color="neutral"
        variant="ghost"
        @click="emit('cancel')"
      />
    </div>
  </form>
</template>
