import type {
  Comment,
  Image,
  ModerationReasonRequest,
  ModeratorCommentsQuery,
  ModeratorImagesQuery,
  ModeratorPostsQuery,
  PageResponse,
  Post
} from '~/types/api'

export function useModeratorApi() {
  const api = useApiClient()

  return {
    posts: async (query: ModeratorPostsQuery = {}): Promise<PageResponse<Post>> => {
      const posts = await api.fetch<unknown>('/api/moderator/posts', {
        query
      })

      return normalizePageResponse(posts, normalizePost)
    },
    hidePost: async (id: number, body: ModerationReasonRequest): Promise<Post> => normalizePost(await api.fetch(`/api/moderator/posts/${id}/hide`, {
      method: 'POST',
      body
    })),
    comments: async (query: ModeratorCommentsQuery = {}): Promise<PageResponse<Comment>> => {
      const comments = await api.fetch<unknown>('/api/moderator/comments', {
        query
      })

      return normalizePageResponse(comments, normalizeComment)
    },
    hideComment: async (id: number, body: ModerationReasonRequest): Promise<Comment> => normalizeComment(await api.fetch(`/api/moderator/comments/${id}/hide`, {
      method: 'POST',
      body
    })),
    images: async (query: ModeratorImagesQuery = {}): Promise<PageResponse<Image>> => {
      const images = await api.fetch<unknown>('/api/moderator/images', {
        query
      })

      return normalizePageResponse(images, normalizeImage)
    }
  }
}
