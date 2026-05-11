<script setup lang="ts">
definePageMeta({
  requiresAuth: true,
  middleware: 'auth'
})

useSeoMeta({
  title: 'Security Settings | PixGen',
  description: 'Manage PixGen email verification and password security.'
})

const authApi = useAuthApi()
const { user, loadCurrentUser } = useCurrentUser()

const verificationPending = ref(false)
const verificationError = ref('')
const verificationSuccess = ref('')

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordPending = ref(false)
const passwordError = ref('')
const passwordSuccess = ref('')
const passwordFieldErrors = ref<Record<string, string>>({})

function validatePasswordForm() {
  const nextErrors: Record<string, string> = {
    current_password: validateRequiredText(passwordForm.currentPassword, 'Current password'),
    new_password: validatePassword(passwordForm.newPassword, 'New password'),
    confirm_password: validatePassword(passwordForm.confirmPassword, 'Confirm password')
  }

  if (!nextErrors.confirm_password && passwordForm.newPassword !== passwordForm.confirmPassword) {
    nextErrors.confirm_password = 'New password and confirmation must match.'
  }

  passwordFieldErrors.value = Object.fromEntries(
    Object.entries(nextErrors).filter(([, message]) => message)
  )

  return Object.keys(passwordFieldErrors.value).length === 0
}

async function sendVerification() {
  if (!user.value?.email) {
    verificationError.value = 'Your account email could not be loaded.'
    return
  }

  verificationPending.value = true
  verificationError.value = ''
  verificationSuccess.value = ''

  try {
    await authApi.sendVerification({ email: user.value.email })
    verificationSuccess.value = 'A new verification email has been sent.'
  } catch (err) {
    verificationError.value = getApiErrorMessage(err, 'Unable to send a verification email.')
  } finally {
    verificationPending.value = false
  }
}

async function changePassword() {
  passwordError.value = ''
  passwordSuccess.value = ''

  if (!validatePasswordForm()) {
    passwordError.value = 'Fix the highlighted fields before changing your password.'
    return
  }

  passwordPending.value = true
  passwordFieldErrors.value = {}

  try {
    await authApi.changePassword({
      current_password: passwordForm.currentPassword,
      new_password: passwordForm.newPassword
    })

    passwordForm.currentPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
    passwordFieldErrors.value = {}
    passwordSuccess.value = 'Your password has been changed.'
    await loadCurrentUser({ force: true })
  } catch (err) {
    passwordFieldErrors.value = getApiFieldErrors(err)
    passwordError.value = getApiErrorMessage(err, 'Unable to change your password.')
  } finally {
    passwordPending.value = false
  }
}
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Security Settings"
      description="Manage email verification and account password changes."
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
      <div class="grid gap-6 lg:grid-cols-2">
        <UPageCard
          title="Email Verification"
          :description="user?.verified ? 'Your email address is verified.' : 'Send another verification email to finish securing your account.'"
        >
          <div class="space-y-4">
            <div class="flex items-start justify-between gap-4 rounded-lg border border-default p-4">
              <div>
                <p class="font-medium text-highlighted">
                  {{ user?.email || 'Loading email' }}
                </p>
                <p class="mt-1 text-sm text-muted">
                  {{ user?.verified ? 'Verification is complete.' : 'Verification is still pending.' }}
                </p>
              </div>

              <UBadge
                v-if="user"
                :label="user.verified ? 'Verified' : 'Unverified'"
                :color="user.verified ? 'success' : 'warning'"
                variant="subtle"
              />
            </div>

            <UAlert
              v-if="verificationSuccess"
              color="success"
              variant="subtle"
              icon="i-lucide-mail-check"
              title="Verification sent"
              :description="verificationSuccess"
            />

            <UAlert
              v-if="verificationError"
              color="error"
              variant="subtle"
              icon="i-lucide-circle-alert"
              title="Request failed"
              :description="verificationError"
            />

            <UButton
              label="Send verification email"
              icon="i-lucide-send"
              :loading="verificationPending"
              :disabled="!user || user.verified"
              @click="sendVerification"
            />
          </div>
        </UPageCard>

        <UPageCard
          title="Change Password"
          description="Update your password using your current password for confirmation."
        >
          <UAlert
            v-if="passwordSuccess"
            color="success"
            variant="subtle"
            icon="i-lucide-circle-check"
            title="Password changed"
            :description="passwordSuccess"
            class="mb-6"
          />

          <UAlert
            v-if="passwordError"
            color="error"
            variant="subtle"
            icon="i-lucide-circle-alert"
            title="Password change failed"
            :description="passwordError"
            class="mb-6"
          />

          <form
            class="space-y-4"
            @submit.prevent="changePassword"
          >
            <UFormField
              label="Current password"
              name="current_password"
              :error="passwordFieldErrors.current_password"
              required
            >
              <UInput
                v-model="passwordForm.currentPassword"
                type="password"
                autocomplete="current-password"
                class="w-full"
                required
              />
            </UFormField>

            <UFormField
              label="New password"
              name="new_password"
              :error="passwordFieldErrors.new_password"
              required
            >
              <UInput
                v-model="passwordForm.newPassword"
                type="password"
                autocomplete="new-password"
                minlength="8"
                class="w-full"
                required
              />
            </UFormField>

            <UFormField
              label="Confirm new password"
              name="confirm_password"
              :error="passwordFieldErrors.confirm_password"
              required
            >
              <UInput
                v-model="passwordForm.confirmPassword"
                type="password"
                autocomplete="new-password"
                minlength="8"
                class="w-full"
                required
              />
            </UFormField>

            <UButton
              type="submit"
              label="Change password"
              icon="i-lucide-key-round"
              block
              :loading="passwordPending"
              :disabled="passwordPending"
            />
          </form>
        </UPageCard>
      </div>
    </UPageSection>
  </UContainer>
</template>
