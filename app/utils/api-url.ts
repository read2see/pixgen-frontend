export function joinApiPath(baseUrl: string, path: string) {
  const normalizedBase = baseUrl.replace(/\/$/, '')
  const normalizedPath = path.startsWith('/') ? path : `/${path}`

  return `${normalizedBase}${normalizedPath}`
}

export function imageFilePath(id: number) {
  return `/api/images/${id}/file`
}

export function profileImagePath() {
  return '/api/users/me/profile-image'
}
