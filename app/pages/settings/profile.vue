<script setup lang="ts">
definePageMeta({
  requiresAuth: true,
  middleware: 'auth'
})

useSeoMeta({
  title: 'Profile Settings | PixGen',
  description: 'Manage your PixGen profile image and account profile details.'
})

const usersApi = useUsersApi()
const { profileImageUrl } = useApiClient()
const { user } = useCurrentUser()
const profileImageVersion = useState('profile-image-version', () => 0)

const { data: profile, pending: profilePending, error: profileError, refresh: refreshProfile } = await useAsyncData(
  'settings-user-profile',
  () => usersApi.me(),
  {
    default: () => ({ name: '' })
  }
)

const selectedFile = ref<File | null>(null)
const selectedPreview = ref('')
const uploadPending = ref(false)
const uploadError = ref('')
const uploadSuccess = ref('')
const uploadFieldErrors = ref<Record<string, string>>({})
const profileImageError = computed(() => uploadFieldErrors.value.file || uploadFieldErrors.value.profileImage || '')

const profileImageSrc = computed(() => {
  const separator = profileImageUrl().includes('?') ? '&' : '?'

  return `${profileImageUrl()}${separator}v=${profileImageVersion.value}`
})

const previewSrc = computed(() => selectedPreview.value || profileImageSrc.value)

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0] || null

  if (selectedPreview.value) {
    URL.revokeObjectURL(selectedPreview.value)
  }

  const fileError = validateImageFile(file)
  selectedFile.value = fileError ? null : file
  selectedPreview.value = file && !fileError ? URL.createObjectURL(file) : ''
  uploadError.value = fileError
  uploadSuccess.value = ''
  uploadFieldErrors.value = fileError ? { file: fileError } : {}
}

async function uploadProfileImage() {
  const file = selectedFile.value
  const fileError = validateImageFile(file)

  if (fileError || !file) {
    uploadFieldErrors.value = { file: fileError }
    uploadError.value = fileError
    return
  }

  uploadPending.value = true
  uploadError.value = ''
  uploadSuccess.value = ''
  uploadFieldErrors.value = {}

  try {
    await usersApi.uploadProfileImage(file)
    profileImageVersion.value = Date.now()
    uploadSuccess.value = 'Your profile image has been updated.'
    selectedFile.value = null

    if (selectedPreview.value) {
      URL.revokeObjectURL(selectedPreview.value)
      selectedPreview.value = ''
    }
  } catch (err) {
    uploadFieldErrors.value = getApiFieldErrors(err)
    uploadError.value = getApiErrorMessage(err, 'Unable to upload your profile image.')
  } finally {
    uploadPending.value = false
  }
}

onBeforeUnmount(() => {
  if (selectedPreview.value) {
    URL.revokeObjectURL(selectedPreview.value)
  }
})
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Profile Settings"
      description="Update your profile image and review profile details from your account."
    >
      <template #links>
        <UButton
          to="/settings"
          label="Settings"
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="soft"
        />
      </template>
    </UPageHeader>

    <UPageSection class="pt-8">
      <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
        <UPageCard
          title="Profile Image"
          description="Upload a profile image using the authenticated profile image endpoint."
        >
          <div class="space-y-6">
            <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
              <UAvatar
                :src="previewSrc"
                :alt="user?.username || 'Profile image'"
                size="3xl"
                icon="i-lucide-user-round"
              />

              <div class="space-y-2">
                <p class="text-sm font-medium text-highlighted">
                  {{ selectedFile ? selectedFile.name : 'Current profile image' }}
                </p>
                <p class="text-sm text-muted">
                  Choose a new image to preview it before uploading.
                </p>
              </div>
            </div>

            <UAlert
              v-if="uploadSuccess"
              color="success"
              variant="subtle"
              icon="i-lucide-circle-check"
              title="Profile image updated"
              :description="uploadSuccess"
            />

            <UAlert
              v-if="uploadError"
              color="error"
              variant="subtle"
              icon="i-lucide-circle-alert"
              title="Upload failed"
              :description="uploadError"
            />

            <form
              class="space-y-4"
              @submit.prevent="uploadProfileImage"
            >
              <UFormField
                label="Image file"
                name="profileImage"
                help="Supported image types depend on the backend upload validator."
                :error="profileImageError"
              >
                <input
                  type="file"
                  accept="image/*"
                  class="block w-full rounded-md border border-default bg-default px-3 py-2 text-sm text-highlighted file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-inverted"
                  @change="onFileChange"
                >
              </UFormField>

              <UButton
                type="submit"
                label="Upload image"
                icon="i-lucide-upload"
                :loading="uploadPending"
                :disabled="!selectedFile"
              />
            </form>
          </div>
        </UPageCard>

        <UPageCard
          title="Account Details"
          description="Profile text edits are disabled until users.updateProfile is implemented."
        >
          <AppLoadingState
            v-if="profilePending"
            title="Loading profile"
            description="Fetching the lightweight user profile."
          />

          <AppErrorState
            v-else-if="profileError"
            title="Unable to load profile"
            :description="getApiErrorMessage(profileError, 'Profile details could not be loaded.')"
            @retry="refreshProfile"
          />

          <div
            v-else
            class="space-y-4"
          >
            <UFormField
              label="Display name"
              name="name"
              help="Read-only until users.updateProfile ships."
            >
              <UInput
                :model-value="profile.name || user?.username || ''"
                class="w-full"
                readonly
                disabled
              />
            </UFormField>

            <UFormField
              label="Username"
              name="username"
              help="Deferred backend contract: users.updateProfile."
            >
              <UInput
                :model-value="user?.username || ''"
                class="w-full"
                readonly
                disabled
              />
            </UFormField>

            <UFormField
              label="Email"
              name="email"
            >
              <UInput
                :model-value="user?.email || ''"
                class="w-full"
                readonly
                disabled
              />
            </UFormField>

            <UAlert
              color="neutral"
              variant="subtle"
              icon="i-lucide-construction"
              title="Profile editing is deferred"
              description="Username and profile text editing will stay disabled until the planned users.updateProfile endpoint is implemented."
            />
          </div>
        </UPageCard>
      </div>
    </UPageSection>
  </UContainer>
</template>
