export default defineNuxtRouteMiddleware(async (to) => {
  const { isAuthenticated, loadCurrentUser } = useCurrentUser()

  await loadCurrentUser()

  if (!isAuthenticated.value) {
    return navigateTo({
      path: '/login',
      query: { redirect: to.fullPath }
    })
  }
})
