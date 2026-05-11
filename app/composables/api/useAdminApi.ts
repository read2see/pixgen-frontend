import type {
  AdminCommentsQuery,
  AdminImagesQuery,
  AdminJobsQuery,
  AdminOverview,
  AdminPingResponse,
  AdminPostsQuery,
  AdminUsersQuery,
  Comment,
  Image,
  Job,
  PageResponse,
  Post,
  User
} from '~/types/api'

function adminJobsQuery(query: AdminJobsQuery) {
  return {
    status: query.status,
    user_id: query.userId,
    from: query.from,
    to: query.to,
    sort: query.sort,
    page: query.page,
    size: query.size
  }
}

function adminPostsQuery(query: AdminPostsQuery) {
  return {
    status: query.status,
    visibility: query.visibility,
    author_username: query.authorUsername,
    sort: query.sort,
    page: query.page,
    size: query.size
  }
}

function adminCommentsQuery(query: AdminCommentsQuery) {
  return {
    status: query.status,
    author_username: query.authorUsername,
    post_id: query.postId,
    sort: query.sort,
    page: query.page,
    size: query.size
  }
}

function adminImagesQuery(query: AdminImagesQuery) {
  return {
    user_id: query.userId,
    job_id: query.jobId,
    sort: query.sort,
    page: query.page,
    size: query.size
  }
}

export function useAdminApi() {
  const api = useApiClient()

  return {
    ping: () => api.fetch<AdminPingResponse>('/api/admin/ping'),
    overview: () => api.fetch<AdminOverview>('/api/admin/overview'),
    users: async (query: AdminUsersQuery = {}): Promise<PageResponse<User>> => {
      const users = await api.fetch<unknown>('/api/admin/users', {
        query
      })

      return normalizePageResponse(users, normalizeUser)
    },
    jobs: async (query: AdminJobsQuery = {}): Promise<PageResponse<Job>> => {
      const jobs = await api.fetch<unknown>('/api/admin/jobs', {
        query: adminJobsQuery(query)
      })

      return normalizePageResponse(jobs, normalizeJob)
    },
    posts: async (query: AdminPostsQuery = {}): Promise<PageResponse<Post>> => {
      const posts = await api.fetch<unknown>('/api/admin/posts', {
        query: adminPostsQuery(query)
      })

      return normalizePageResponse(posts, normalizePost)
    },
    comments: async (query: AdminCommentsQuery = {}): Promise<PageResponse<Comment>> => {
      const comments = await api.fetch<unknown>('/api/admin/comments', {
        query: adminCommentsQuery(query)
      })

      return normalizePageResponse(comments, normalizeComment)
    },
    images: async (query: AdminImagesQuery = {}): Promise<PageResponse<Image>> => {
      const images = await api.fetch<unknown>('/api/admin/images', {
        query: adminImagesQuery(query)
      })

      return normalizePageResponse(images, normalizeImage)
    }
  }
}
