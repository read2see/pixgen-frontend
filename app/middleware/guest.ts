export default defineNuxtRouteMiddleware(async (to) => {
  const { isAuthenticated, loadCurrentUser } = useCurrentUser()

  await loadCurrentUser()

  if (isAuthenticated.value) {
    const redirect = typeof to.query.redirect === 'string' ? to.query.redirect : '/dashboard'

    return navigateTo(redirect)
  }
})
