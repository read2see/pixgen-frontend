<script setup lang="ts">
import type { CreatePostRequest, Image, PostVisibility } from '~/types/api'
import type { FieldErrors } from '~/utils/validation'

const props = withDefaults(defineProps<{
  images: Image[]
  initialTitle?: string
  initialBody?: string | null
  initialVisibility?: PostVisibility
  initialImageIds?: number[]
  pending?: boolean
  submitLabel?: string
  fieldErrors?: FieldErrors
}>(), {
  initialTitle: '',
  initialBody: '',
  initialVisibility: 'PUBLIC',
  initialImageIds: () => [],
  pending: false,
  submitLabel: 'Save post',
  fieldErrors: () => ({})
})

const emit = defineEmits<{
  submit: [body: CreatePostRequest]
}>()

const localErrors = ref<FieldErrors>({})
const title = ref(props.initialTitle)
const body = ref(props.initialBody ?? '')
const visibility = ref<PostVisibility>(props.initialVisibility)
const selectedImageIds = ref<number[]>([...props.initialImageIds])

const displayErrors = computed(() => ({
  ...localErrors.value,
  ...props.fieldErrors
}))

function validate() {
  const nextErrors: FieldErrors = {
    title: validateRequiredText(title.value, 'Title'),
    image_ids: selectedImageIds.value.length > 0 ? '' : 'Choose at least one image.'
  }

  localErrors.value = Object.fromEntries(
    Object.entries(nextErrors).filter(([, message]) => message)
  )

  return Object.keys(localErrors.value).length === 0
}

function submit() {
  if (!validate()) {
    return
  }

  emit('submit', {
    title: title.value.trim(),
    body: body.value.trim() || null,
    visibility: visibility.value,
    image_ids: selectedImageIds.value
  })
}
</script>

<template>
  <form
    class="space-y-6"
    @submit.prevent="submit"
  >
    <UFormField
      label="Title"
      name="title"
      :error="displayErrors.title"
      required
    >
      <UInput
        v-model="title"
        placeholder="Give your image post a title"
        class="w-full"
        required
      />
    </UFormField>

    <UFormField
      label="Description"
      name="body"
      :error="displayErrors.body"
      description="Optional context for viewers."
    >
      <UTextarea
        v-model="body"
        :rows="4"
        placeholder="Describe the prompt, style, or story behind these images."
        class="w-full"
      />
    </UFormField>

    <UFormField
      label="Visibility"
      name="visibility"
      :error="displayErrors.visibility"
    >
      <select
        v-model="visibility"
        class="w-full rounded-md border border-default bg-default px-3 py-2 text-sm text-highlighted outline-none focus:ring-2 focus:ring-primary"
      >
        <option value="PUBLIC">
          Public
        </option>
        <option value="PRIVATE">
          Private
        </option>
      </select>
    </UFormField>

    <UFormField
      label="Images"
      name="image_ids"
      :error="displayErrors.image_ids"
      required
    >
      <div
        v-if="images.length > 0"
        class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        <label
          v-for="image in images"
          :key="image.id"
          class="cursor-pointer rounded-lg border border-default bg-default p-3 transition hover:border-primary"
          :class="{ 'ring-2 ring-primary': selectedImageIds.includes(image.id) }"
        >
          <input
            v-model="selectedImageIds"
            type="checkbox"
            :value="image.id"
            class="sr-only"
          >
          <AppImage
            :id="image.id"
            :alt="image.prompt"
            class="overflow-hidden rounded-md"
          />
          <div class="mt-3 flex items-center justify-between gap-3 text-sm">
            <span class="font-medium text-highlighted">Image #{{ image.id }}</span>
            <UBadge
              :label="selectedImageIds.includes(image.id) ? 'Selected' : 'Choose'"
              :color="selectedImageIds.includes(image.id) ? 'primary' : 'neutral'"
              variant="soft"
            />
          </div>
          <p class="mt-2 line-clamp-2 text-xs text-muted">
            {{ image.prompt }}
          </p>
        </label>
      </div>

      <AppEmptyState
        v-else
        icon="i-lucide-images"
        title="No generated images"
        description="Generate an image before creating a post."
      >
        <UButton
          to="/dashboard/generate"
          label="Generate an image"
          icon="i-lucide-wand-sparkles"
        />
      </AppEmptyState>
    </UFormField>

    <div class="flex flex-wrap justify-end gap-3">
      <UButton
        to="/dashboard/images"
        label="Cancel"
        color="neutral"
        variant="ghost"
      />
      <UButton
        type="submit"
        :label="submitLabel"
        icon="i-lucide-send"
        :loading="pending"
        :disabled="pending || images.length === 0"
      />
    </div>
  </form>
</template>
