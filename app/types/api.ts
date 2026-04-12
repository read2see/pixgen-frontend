export type UserRole = 'USER' | 'MODERATOR' | 'ADMIN'
export type JobStatus = 'PENDING' | 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED'
export type JobEventType = 'STATUS' | 'PROGRESS'
export type PostStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
export type PostVisibility = 'PUBLIC' | 'PRIVATE'
export type CommentStatus = 'VISIBLE' | 'HIDDEN' | 'DELETED'
export type FeedSort = 'createdAt,desc' | 'createdAt,asc' | 'commentCount,desc'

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
  newPassword: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export interface GenerationModel {
  modelId: string
  label: string
}

export interface CreateJobRequest {
  prompt: string
  negativePrompt: string | null
  width: number | null
  height: number | null
  numInferenceSteps: number | null
  guidanceScale: number | null
  seed: number | null
  sampler: string | null
  modelId: string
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
  fileUrlTemplate: '/api/images/{id}/file'
}

export interface CreatePostRequest {
  title: string
  body: string | null
  visibility: PostVisibility
  imageIds: number[]
}

export interface Post {
  id: number
  userId: number
  title: string
  body: string | null
  status: PostStatus
  visibility: PostVisibility
  images: Image[]
  createdAt: string
  updatedAt: string
}

export interface CreateCommentRequest {
  parentId: number | null
  body: string
}

export interface Comment {
  id: number
  postId: number
  userId: number
  parentId: number | null
  path: string
  depth: number
  body: string
  status: CommentStatus
  createdAt: string
  updatedAt: string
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
