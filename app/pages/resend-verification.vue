<script setup lang="ts">
definePageMeta({
  guestOnly: true,
  middleware: 'guest'
})

useSeoMeta({
  title: 'Resend verification | PixGen',
  description: 'Request a new PixGen email verification link.'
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
    error.value = 'Enter a valid email address before requesting verification.'
    return
  }

  pending.value = true
  error.value = ''
  fieldErrors.value = {}

  try {
    await authApi.sendVerification({ email: email.value.trim() })
    sent.value = true
  } catch (err) {
    fieldErrors.value = getApiFieldErrors(err)
    error.value = getApiErrorMessage(err, 'Unable to send a verification email.')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <UContainer class="py-12">
    <UPageCard
      class="mx-auto max-w-md"
      title="Resend verification"
      description="Enter your email and PixGen will send another verification link."
    >
      <UAlert
        v-if="sent"
        color="success"
        variant="subtle"
        icon="i-lucide-mail-check"
        title="Verification email sent"
        description="Check your inbox for a fresh verification link."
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
          label="Send verification"
          icon="i-lucide-send"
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
