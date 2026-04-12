import type { User, UserRole } from '~/types/api'

export function useCurrentUser() {
  const user = useState<User | null>('current-user', () => null)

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

  return {
    user,
    isAuthenticated,
    role,
    isModerator,
    isAdmin,
    canAccess
  }
}
