export type UserRole = 'USER' | 'MODERATOR' | 'ADMIN'
export type JobStatus = 'PENDING' | 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED'
export type JobEventType = 'STATUS' | 'PROGRESS'
export type PostStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
export type PostVisibility = 'PUBLIC' | 'PRIVATE'
export type CommentStatus = 'VISIBLE' | 'HIDDEN' | 'DELETED'
export type FeedSort = 'createdAt,desc' | 'createdAt,asc' | 'commentCount,desc'
export type ManagementUpdatedSort = 'updatedAt,desc' | 'updatedAt,asc'

export interface User {
  id: number
  email: string
  username: string
  verified: boolean
  enabled: boolean
  credits: number
  role: UserRole
  createdAt: string
  updatedAt: string
}

export interface UserProfile {
  name: string
}

export interface UserStats {
  activeJobs: number
  generatedImages: number
  credits: number
}

export interface IncreaseCreditsRequest {
  amount: number
}

export interface PublicUserProfile {
  id: number
  username: string
  profileImageUrl: string | null
  createdAt: string
}

export interface AdminPingResponse {
  pong: boolean
}

export interface AdminOverview {
  totalUsers: number
  totalPosts: number
  totalImages: number
  activeJobs: number
  failedJobs: number
  recentModerationActions: unknown[]
}

export interface UploadProfileImageResponse {
  profile_img: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  username: string
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ResetPasswordRequest {
  token: string
  new_password: string
}

export interface ChangePasswordRequest {
  current_password: string
  new_password: string
}

export interface GenerationModel {
  model_id: string
  label: string
}

export interface CreateJobRequest {
  prompt: string
  negative_prompt: string | null
  width: number | null
  height: number | null
  num_inference_steps: number | null
  guidance_scale: number | null
  seed: number | null
  sampler: string | null
  model_id: string
}

export interface Job {
  id: number
  userId: number
  status: JobStatus
  prompt: string
  negativePrompt: string | null
  width: number | null
  height: number | null
  numInferenceSteps: number | null
  guidanceScale: number | null
  seed: number | null
  sampler: string | null
  modelId: string
  creditsCost: number
  progress: number
  cancelRequested: boolean
  startedAt: string | null
  completedAt: string | null
  errorMessage: string | null
  queuePosition: number | null
  estimatedWaitMs: number | null
  createdAt: string
  updatedAt: string
}

export interface JobEvent {
  jobId: number
  userId: number
  type: JobEventType
  status: JobStatus | null
  progress: number | null
  message: string | null
  timestamp: string
}

export interface Image {
  id: number
  userId: number
  jobId: number | null
  prompt: string
  negativePrompt: string | null
  mimeType: string
  fileSizeBytes: number
  width: number
  height: number
  modelId: string
  sampler: string | null
  numInferenceSteps: number | null
  guidanceScale: number | null
  seed: number | null
  scheduler: string | null
  clipSkip: number | null
  lorasJson: string | null
  extrasJson: string | null
  createdAt: string
  updatedAt: string
  fileUrlTemplate: '/api/images/{id}/file'
}

export interface CreatePostRequest {
  title: string
  body: string | null
  visibility: PostVisibility
  image_ids: number[]
}

export interface UpdatePostRequest {
  title?: string | null
  body?: string | null
  visibility?: PostVisibility | null
  image_ids?: number[] | null
}

export interface Post {
  id: number
  userId: number
  author: PublicUserProfile | null
  username: string | null
  authorUsername: string | null
  title: string
  body: string | null
  status: PostStatus
  visibility: PostVisibility
  images: Image[]
  createdAt: string
  updatedAt: string
}

export interface CreateCommentRequest {
  parent_id: number | null
  body: string
}

export interface UpdateCommentRequest {
  body: string
}

export interface Comment {
  id: number
  postId: number
  userId: number
  author: PublicUserProfile | null
  username: string | null
  authorUsername: string | null
  parentId: number | null
  path: string
  depth: number
  body: string
  status: CommentStatus
  createdAt: string
  updatedAt: string
}

export interface UpdateProfileRequest {
  username: string | null
}

export interface AdminUsersQuery {
  q?: string | null
  role?: UserRole | null
  enabled?: boolean | null
  sort?: ManagementUpdatedSort
  page?: number
  size?: number
}

export interface AdminPostsQuery {
  status?: PostStatus | null
  visibility?: PostVisibility | null
  authorUsername?: string | null
  sort?: ManagementUpdatedSort
  page?: number
  size?: number
}

export interface AdminCommentsQuery {
  status?: CommentStatus | null
  authorUsername?: string | null
  postId?: number | null
  sort?: ManagementUpdatedSort
  page?: number
  size?: number
}

export interface AdminImagesQuery {
  userId?: number | null
  jobId?: number | null
  sort?: ManagementUpdatedSort
  page?: number
  size?: number
}

export interface AdminJobsQuery {
  status?: JobStatus | null
  userId?: number | null
  from?: string | null
  to?: string | null
  sort?: ManagementUpdatedSort
  page?: number
  size?: number
}

export interface ModeratorPostsQuery {
  status?: PostStatus | null
  sort?: ManagementUpdatedSort
  page?: number
  size?: number
}

export interface ModeratorCommentsQuery {
  status?: CommentStatus | null
  sort?: ManagementUpdatedSort
  page?: number
  size?: number
}

export interface ModeratorImagesQuery {
  sort?: ManagementUpdatedSort
  page?: number
  size?: number
}

export interface ModerationReasonRequest {
  reason: string
}

export interface PageResponse<T> {
  content: T[]
  pageable: Record<string, unknown>
  totalElements: number
  totalPages: number
  last: boolean
  first: boolean
  size: number
  number: number
  numberOfElements: number
  empty: boolean
}

export interface ApiErrorResponse {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
  fieldErrors: Record<string, string | string[]> | null
}
