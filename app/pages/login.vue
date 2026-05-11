<script setup lang="ts">
definePageMeta({
  guestOnly: true,
  middleware: 'guest'
})

useSeoMeta({
  title: 'Log in | PixGen',
  description: 'Log in to PixGen with a secure cookie session.'
})

const route = useRoute()
const authApi = useAuthApi()
const { setUser } = useCurrentUser()

const form = reactive({
  email: '',
  password: ''
})

const pending = ref(false)
const error = ref('')
const fieldErrors = ref<Record<string, string>>({})

function validateForm() {
  const nextErrors: Record<string, string> = {
    email: validateEmail(form.email),
    password: validateRequiredText(form.password, 'Password')
  }

  fieldErrors.value = Object.fromEntries(
    Object.entries(nextErrors).filter(([, message]) => message)
  )

  return Object.keys(fieldErrors.value).length === 0
}

async function submit() {
  if (!validateForm()) {
    error.value = 'Fix the highlighted fields before logging in.'
    return
  }

  pending.value = true
  error.value = ''
  fieldErrors.value = {}
  form.email = form.email.trim()

  try {
    const user = await authApi.login(form)
    setUser(user)

    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
    await navigateTo(redirect)
  } catch (err) {
    fieldErrors.value = getApiFieldErrors(err)
    error.value = getApiErrorMessage(err, 'Unable to log in with those credentials.')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <UContainer class="py-12">
    <UPageCard
      class="mx-auto max-w-md"
      title="Welcome back"
      description="Log in to generate images, manage jobs, and publish your work."
    >
      <UAlert
        v-if="error"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        title="Login failed"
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
            v-model="form.email"
            type="email"
            autocomplete="email"
            placeholder="you@example.com"
            class="w-full"
            required
          />
        </UFormField>

        <UFormField
          label="Password"
          name="password"
          :error="fieldErrors.password"
          required
        >
          <UInput
            v-model="form.password"
            type="password"
            autocomplete="current-password"
            class="w-full"
            required
          />
        </UFormField>

        <div class="flex items-center justify-between gap-4">
          <UButton
            to="/forgot-password"
            label="Forgot password?"
            color="neutral"
            variant="link"
            class="px-0"
          />
        </div>

        <UButton
          type="submit"
          label="Log in"
          icon="i-lucide-log-in"
          block
          :loading="pending"
          :disabled="pending"
        />
      </form>

      <template #footer>
        <p class="text-sm text-muted">
          New to PixGen?
          <UButton
            to="/register"
            label="Create an account"
            color="primary"
            variant="link"
            class="px-1"
          />
        </p>
      </template>
    </UPageCard>
  </UContainer>
</template>
