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
const pending = ref(false)
const error = ref('')
const reset = ref(false)

async function submit() {
  if (!token.value) {
    error.value = 'The reset link is missing a token.'
    return
  }

  pending.value = true
  error.value = ''

  try {
    await authApi.resetPassword({
      token: token.value,
      newPassword: newPassword.value
    })
    reset.value = true
  } catch (err) {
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
          name="newPassword"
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

        <UButton
          type="submit"
          label="Reset password"
          icon="i-lucide-key-round"
          block
          :loading="pending"
          :disabled="!token"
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
