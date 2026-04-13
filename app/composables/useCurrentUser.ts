import type { User, UserRole } from '~/types/api'

interface LoadCurrentUserOptions {
  force?: boolean
}

export function useCurrentUser() {
  const user = useState<User | null>('current-user', () => null)
  const pending = useState('current-user-pending', () => false)
  const initialized = useState('current-user-initialized', () => false)
  const error = useState<string | null>('current-user-error', () => null)
  const authApi = useAuthApi()

  const isAuthenticated = computed(() => Boolean(user.value))
  const role = computed<UserRole | null>(() => user.value?.role || null)
  const isModerator = computed(() => role.value === 'MODERATOR' || role.value === 'ADMIN')
  const isAdmin = computed(() => role.value === 'ADMIN')

  function canAccess(roles?: UserRole[]) {
    if (!roles?.length) {
      return true
    }

    return Boolean(role.value && roles.includes(role.value))
  }

  function setUser(nextUser: User | null) {
    user.value = nextUser
    initialized.value = true
    error.value = null
  }

  async function loadCurrentUser(options: LoadCurrentUserOptions = {}) {
    if (pending.value || (initialized.value && !options.force)) {
      return user.value
    }

    pending.value = true
    error.value = null

    try {
      user.value = await authApi.me()
      return user.value
    } catch (err) {
      const apiError = getApiErrorResponse(err)

      user.value = null

      if (apiError?.status && apiError.status !== 401) {
        error.value = apiError.message
      }

      return null
    } finally {
      initialized.value = true
      pending.value = false
    }
  }

  async function logout() {
    try {
      await authApi.logout()
    } finally {
      setUser(null)
      await navigateTo('/login')
    }
  }

  return {
    user,
    pending,
    initialized,
    error,
    isAuthenticated,
    role,
    isModerator,
    isAdmin,
    canAccess,
    setUser,
    loadCurrentUser,
    logout
  }
}
