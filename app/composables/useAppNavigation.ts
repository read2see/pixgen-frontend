import type { UserRole } from '~/types/api'

export interface AppNavItem {
  label: string
  to: string
  icon?: string
  roles?: UserRole[]
  requiresAuth?: boolean
  disabled?: boolean
  description?: string
}

const primaryNav: AppNavItem[] = [
  { label: 'Explore', to: '/', icon: 'i-lucide-sparkles' },
  { label: 'Generate', to: '/dashboard/generate', icon: 'i-lucide-wand-sparkles', requiresAuth: true },
  { label: 'Images', to: '/dashboard/images', icon: 'i-lucide-images', requiresAuth: true },
  { label: 'Create Post', to: '/dashboard/posts/create', icon: 'i-lucide-send', requiresAuth: true },
  { label: 'Jobs', to: '/dashboard/jobs', icon: 'i-lucide-list-checks', requiresAuth: true },
  { label: 'Moderator', to: '/moderator', icon: 'i-lucide-shield', requiresAuth: true, roles: ['MODERATOR', 'ADMIN'] },
  { label: 'Admin', to: '/admin', icon: 'i-lucide-lock-keyhole', requiresAuth: true, roles: ['ADMIN'] }
]

const guestActions: AppNavItem[] = [
  { label: 'Log in', to: '/login', icon: 'i-lucide-log-in' },
  { label: 'Create account', to: '/register', icon: 'i-lucide-user-plus' }
]

const userActions: AppNavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: 'i-lucide-layout-dashboard' },
  { label: 'Settings', to: '/settings', icon: 'i-lucide-settings' }
]

export function useAppNavigation() {
  const { isAuthenticated, canAccess } = useCurrentUser()

  const visiblePrimaryNavigation = computed(() => {
    return primaryNav.filter((item) => {
      if (item.requiresAuth && !isAuthenticated.value) {
        return false
      }

      return canAccess(item.roles)
    })
  })

  const accountNavigation = computed(() => {
    return isAuthenticated.value ? userActions : guestActions
  })

  return {
    primaryNavigation: visiblePrimaryNavigation,
    accountNavigation
  }
}
