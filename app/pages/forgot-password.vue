<script setup lang="ts">
definePageMeta({
  guestOnly: true,
  middleware: 'guest'
})

useSeoMeta({
  title: 'Forgot password | PixGen',
  description: 'Request a PixGen password reset email.'
})

const authApi = useAuthApi()

const email = ref('')
const pending = ref(false)
const error = ref('')
const sent = ref(false)
const fieldErrors = ref<Record<string, string>>({})

function validateForm() {
  const emailError = validateEmail(email.value)
  fieldErrors.value = emailError ? { email: emailError } : {}

  return !emailError
}

async function submit() {
  if (!validateForm()) {
    error.value = 'Enter a valid email address before requesting a reset link.'
    return
  }

  pending.value = true
  error.value = ''
  fieldErrors.value = {}

  try {
    await authApi.forgotPassword({ email: email.value.trim() })
    sent.value = true
  } catch (err) {
    fieldErrors.value = getApiFieldErrors(err)
    error.value = getApiErrorMessage(err, 'Unable to request a password reset.')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <UContainer class="py-12">
    <UPageCard
      class="mx-auto max-w-md"
      title="Reset your password"
      description="Enter your email and we will send reset instructions if the account exists."
    >
      <UAlert
        v-if="sent"
        color="success"
        variant="subtle"
        icon="i-lucide-mail-check"
        title="Check your email"
        description="If the address matches a PixGen account, reset instructions are on the way."
        class="mb-6"
      />

      <UAlert
        v-if="error"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        title="Request failed"
        :description="error"
        class="mb-6"
      />

      <form
        class="space-y-4"
        @submit.prevent="submit"
      >
        <UFormField
          label="Email"
          name="email"
          :error="fieldErrors.email"
          required
        >
          <UInput
            v-model="email"
            type="email"
            autocomplete="email"
            placeholder="you@example.com"
            class="w-full"
            required
          />
        </UFormField>

        <UButton
          type="submit"
          label="Send reset link"
          icon="i-lucide-mail"
          block
          :loading="pending"
          :disabled="pending"
        />
      </form>

      <template #footer>
        <UButton
          to="/login"
          label="Back to login"
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="link"
          class="px-0"
        />
      </template>
    </UPageCard>
  </UContainer>
</template>
