import type { CreatePostRequest, FeedSort, PageResponse, Post, UpdatePostRequest } from '~/types/api'

export interface FeedPostsQuery {
  page?: number
  size?: number
  sort?: FeedSort
}

export function usePostsApi() {
  const api = useApiClient()

  return {
    feed: async (query: FeedPostsQuery = {}): Promise<PageResponse<Post>> => {
      const feed = await api.fetch<unknown>('/api/posts', {
        query
      })

      return normalizePageResponse(feed, normalizePost)
    },
    get: async (id: number): Promise<Post> => normalizePost(await api.fetch(`/api/posts/${id}`)),
    create: async (body: CreatePostRequest): Promise<Post> => normalizePost(await api.fetch('/api/posts', {
      method: 'POST',
      body
    })),
    updateOwn: async (id: number, body: UpdatePostRequest): Promise<Post> => normalizePost(await api.fetch(`/api/posts/${id}`, {
      method: 'PATCH',
      body
    })),
    deleteOwn: (id: number) => api.fetch<null>(`/api/posts/${id}`, {
      method: 'DELETE'
    })
  }
}
