<script setup lang="ts">
definePageMeta({
  guestOnly: true,
  middleware: 'guest'
})

useSeoMeta({
  title: 'Create account | PixGen',
  description: 'Create a PixGen account backed by secure cookie sessions.'
})

const route = useRoute()
const authApi = useAuthApi()
const { setUser } = useCurrentUser()

const form = reactive({
  username: '',
  email: '',
  password: ''
})

const pending = ref(false)
const error = ref('')
const fieldErrors = ref<Record<string, string>>({})

function validateForm() {
  const nextErrors: Record<string, string> = {
    username: validateUsername(form.username),
    email: validateEmail(form.email),
    password: validatePassword(form.password)
  }

  fieldErrors.value = Object.fromEntries(
    Object.entries(nextErrors).filter(([, message]) => message)
  )

  return Object.keys(fieldErrors.value).length === 0
}

async function submit() {
  if (!validateForm()) {
    error.value = 'Fix the highlighted fields before creating your account.'
    return
  }

  pending.value = true
  error.value = ''
  fieldErrors.value = {}
  form.username = form.username.trim()
  form.email = form.email.trim()

  try {
    const user = await authApi.register(form)
    setUser(user)

    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
    await navigateTo(redirect)
  } catch (err) {
    fieldErrors.value = getApiFieldErrors(err)
    error.value = getApiErrorMessage(err, 'Unable to create your account.')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <UContainer class="py-12">
    <UPageCard
      class="mx-auto max-w-md"
      title="Create your PixGen account"
      description="Start generating images and publishing posts from one secure account."
    >
      <UAlert
        v-if="error"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        title="Registration failed"
        :description="error"
        class="mb-6"
      />

      <form
        class="space-y-4"
        @submit.prevent="submit"
      >
        <UFormField
          label="Username"
          name="username"
          :error="fieldErrors.username"
          required
        >
          <UInput
            v-model="form.username"
            autocomplete="username"
            placeholder="pixelmaker"
            class="w-full"
            required
          />
        </UFormField>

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
            autocomplete="new-password"
            minlength="8"
            class="w-full"
            required
          />
        </UFormField>

        <UButton
          type="submit"
          label="Create account"
          icon="i-lucide-user-plus"
          block
          :loading="pending"
          :disabled="pending"
        />
      </form>

      <template #footer>
        <p class="text-sm text-muted">
          Already have an account?
          <UButton
            to="/login"
            label="Log in"
            color="primary"
            variant="link"
            class="px-1"
          />
        </p>
      </template>
    </UPageCard>
  </UContainer>
</template>
