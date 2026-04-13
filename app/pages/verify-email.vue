<script setup lang="ts">
definePageMeta({
  guestOnly: true,
  middleware: 'guest'
})

useSeoMeta({
  title: 'Verify email | PixGen',
  description: 'Verify your PixGen email address.'
})

const route = useRoute()
const authApi = useAuthApi()

const token = computed(() => typeof route.query.token === 'string' ? route.query.token : '')
const pending = ref(false)
const error = ref('')
const verified = ref(false)

async function verify() {
  if (!token.value) {
    error.value = 'The verification link is missing a token.'
    return
  }

  pending.value = true
  error.value = ''

  try {
    const result = await authApi.verifyEmail(token.value)
    verified.value = result.verified
  } catch (err) {
    error.value = getApiErrorMessage(err, 'Unable to verify this email address.')
  } finally {
    pending.value = false
  }
}

onMounted(verify)
</script>

<template>
  <UContainer class="py-12">
    <UPageCard
      class="mx-auto max-w-md"
      title="Email verification"
      description="PixGen checks the token from your verification email."
    >
      <AppLoadingState
        v-if="pending"
        title="Verifying email"
        description="This should only take a moment."
      />

      <UAlert
        v-else-if="verified"
        color="success"
        variant="subtle"
        icon="i-lucide-badge-check"
        title="Email verified"
        description="Your email address is verified. You can log in and continue."
      />

      <UAlert
        v-else-if="error"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        title="Verification failed"
        :description="error"
      />

      <UAlert
        v-else
        color="warning"
        variant="subtle"
        icon="i-lucide-link-2-off"
        title="Missing token"
        description="Open the verification link from your email, or request a new one."
      />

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
            to="/resend-verification"
            label="Resend verification"
            color="neutral"
            variant="link"
            class="px-0"
          />
        </div>
      </template>
    </UPageCard>
  </UContainer>
</template>
