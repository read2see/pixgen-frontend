import type { IncreaseCreditsRequest, PublicUserProfile, UpdateProfileRequest, UploadProfileImageResponse, User, UserProfile } from '~/types/api'

export function useUsersApi() {
  const api = useApiClient()

  return {
    me: () => api.fetch<UserProfile>('/api/users/me'),
    stats: async () => normalizeUserStats(await api.fetch<unknown>('/api/users/me/stats')),
    uploadProfileImage: (file: File) => {
      const body = new FormData()
      body.append('file', file)

      return api.fetch<UploadProfileImageResponse>('/api/users/me/profile-image', {
        method: 'POST',
        body
      })
    },
    profileImage: () => api.profileImageUrl(),
    increaseCredits: (id: number, body: IncreaseCreditsRequest) => api.fetch<User>(`/api/users/${id}/credits/increase`, {
      method: 'POST',
      body
    }),
    publicProfile: (id: number) => api.fetch<PublicUserProfile>(`/api/users/${id}`),
    updateProfile: (body: UpdateProfileRequest) => api.fetch<User>('/api/users/me', {
      method: 'PATCH',
      body
    })
  }
}
