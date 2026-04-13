import type { UserRole } from '~/types/api'

export default defineNuxtRouteMiddleware(async (to) => {
  const { isAuthenticated, canAccess, loadCurrentUser } = useCurrentUser()

  await loadCurrentUser()

  const roles = to.meta.roles as UserRole[] | undefined
  const requiresAuth = Boolean(to.meta.requiresAuth || roles?.length)
  const guestOnly = Boolean(to.meta.guestOnly)

  if (guestOnly && isAuthenticated.value) {
    const redirect = typeof to.query.redirect === 'string' ? to.query.redirect : '/dashboard'

    return navigateTo(redirect)
  }

  if (requiresAuth && !isAuthenticated.value) {
    return navigateTo({
      path: '/login',
      query: { redirect: to.fullPath }
    })
  }

  if (roles?.length && !canAccess(roles)) {
    return abortNavigation(createError({
      statusCode: 403,
      statusMessage: 'You do not have permission to access this page.'
    }))
  }
})
