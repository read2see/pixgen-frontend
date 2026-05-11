import type { Comment, CreateCommentRequest, UpdateCommentRequest } from '~/types/api'

export function useCommentsApi() {
  const api = useApiClient()

  return {
    list: async (postId: number): Promise<Comment[]> => {
      const comments = await api.fetch<unknown[]>(`/api/posts/${postId}/comments`)

      return comments.map(normalizeComment)
    },
    create: async (postId: number, body: CreateCommentRequest): Promise<Comment> => normalizeComment(await api.fetch(`/api/posts/${postId}/comments`, {
      method: 'POST',
      body
    })),
    updateOwn: async (postId: number, commentId: number, body: UpdateCommentRequest): Promise<Comment> => normalizeComment(await api.fetch(`/api/posts/${postId}/comments/${commentId}`, {
      method: 'PATCH',
      body
    })),
    deleteOwn: (postId: number, commentId: number) => api.fetch<null>(`/api/posts/${postId}/comments/${commentId}`, {
      method: 'DELETE'
    })
  }
}
