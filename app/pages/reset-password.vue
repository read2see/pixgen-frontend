<script setup lang="ts">
definePageMeta({
  guestOnly: true,
  middleware: 'guest'
})

useSeoMeta({
  title: 'Reset password | PixGen',
  description: 'Set a new PixGen password using a reset token.'
})

const route = useRoute()
const authApi = useAuthApi()

const token = computed(() => typeof route.query.token === 'string' ? route.query.token : '')
const newPassword = ref('')
const confirmPassword = ref('')
const pending = ref(false)
const error = ref('')
const reset = ref(false)
const fieldErrors = ref<Record<string, string>>({})

function validateForm() {
  const nextErrors: Record<string, string> = {
    new_password: validatePassword(newPassword.value, 'New password'),
    confirm_password: validatePassword(confirmPassword.value, 'Confirm password')
  }

  if (!nextErrors.confirm_password && newPassword.value !== confirmPassword.value) {
    nextErrors.confirm_password = 'New password and confirmation must match.'
  }

  fieldErrors.value = Object.fromEntries(
    Object.entries(nextErrors).filter(([, message]) => message)
  )

  return Object.keys(fieldErrors.value).length === 0
}

async function submit() {
  if (!token.value) {
    error.value = 'The reset link is missing a token.'
    return
  }

  if (!validateForm()) {
    error.value = 'Fix the highlighted fields before resetting your password.'
    return
  }

  pending.value = true
  error.value = ''
  fieldErrors.value = {}

  try {
    await authApi.resetPassword({
      token: token.value,
      new_password: newPassword.value
    })
    reset.value = true
  } catch (err) {
    fieldErrors.value = getApiFieldErrors(err)
    error.value = getApiErrorMessage(err, 'Unable to reset your password.')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <UContainer class="py-12">
    <UPageCard
      class="mx-auto max-w-md"
      title="Choose a new password"
      description="Use the reset link from your email to set a new password."
    >
      <UAlert
        v-if="reset"
        color="success"
        variant="subtle"
        icon="i-lucide-circle-check"
        title="Password reset"
        description="Your password has been updated. You can now log in."
        class="mb-6"
      />

      <UAlert
        v-else-if="!token"
        color="warning"
        variant="subtle"
        icon="i-lucide-link-2-off"
        title="Missing token"
        description="Open the password reset link from your email, or request a new one."
        class="mb-6"
      />

      <UAlert
        v-if="error"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        title="Reset failed"
        :description="error"
        class="mb-6"
      />

      <form
        v-if="!reset"
        class="space-y-4"
        @submit.prevent="submit"
      >
        <UFormField
          label="New password"
          name="new_password"
          :error="fieldErrors.new_password"
          required
        >
          <UInput
            v-model="newPassword"
            type="password"
            autocomplete="new-password"
            minlength="8"
            class="w-full"
            :disabled="!token"
            required
          />
        </UFormField>

        <UFormField
          label="Confirm new password"
          name="confirm_password"
          :error="fieldErrors.confirm_password"
          required
        >
          <UInput
            v-model="confirmPassword"
            type="password"
            autocomplete="new-password"
            minlength="8"
            class="w-full"
            :disabled="!token"
            required
          />
        </UFormField>

        <UButton
          type="submit"
          label="Reset password"
          icon="i-lucide-key-round"
          block
          :loading="pending"
          :disabled="!token || pending"
        />
      </form>

      <template #footer>
        <div class="flex flex-wrap gap-3">
          <UButton
            to="/login"
            label="Log in"
            color="primary"
            variant="link"
            class="px-0"
          />
          <UButton
            to="/forgot-password"
            label="Request another link"
            color="neutral"
            variant="link"
            class="px-0"
          />
        </div>
      </template>
    </UPageCard>
  </UContainer>
</template>
