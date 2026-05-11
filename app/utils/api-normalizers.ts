import type {
  Comment,
  CommentStatus,
  GenerationModel,
  Image,
  Job,
  JobEvent,
  JobEventType,
  JobStatus,
  PageResponse,
  Post,
  PostStatus,
  PostVisibility,
  PublicUserProfile,
  User,
  UserStats,
  UserRole
} from '~/types/api'

type ApiRecord = Record<string, unknown>

const jobStatuses: JobStatus[] = ['PENDING', 'RUNNING', 'SUCCEEDED', 'FAILED', 'CANCELLED']
const jobEventTypes: JobEventType[] = ['STATUS', 'PROGRESS']
const postStatuses: PostStatus[] = ['DRAFT', 'PUBLISHED', 'ARCHIVED']
const postVisibilities: PostVisibility[] = ['PUBLIC', 'PRIVATE']
const commentStatuses: CommentStatus[] = ['VISIBLE', 'HIDDEN', 'DELETED']
const userRoles: UserRole[] = ['USER', 'MODERATOR', 'ADMIN']

function isRecord(value: unknown): value is ApiRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function readField(record: ApiRecord, camelName: string, snakeName: string = camelName) {
  return record[camelName] ?? record[snakeName]
}

function stringField(record: ApiRecord, camelName: string, snakeName = camelName, fallback = '') {
  const value = readField(record, camelName, snakeName)

  return typeof value === 'string' ? value : fallback
}

function nullableStringField(record: ApiRecord, camelName: string, snakeName = camelName) {
  const value = readField(record, camelName, snakeName)

  return typeof value === 'string' && value ? value : null
}

function numberField(record: ApiRecord, camelName: string, snakeName = camelName, fallback = 0) {
  const value = readField(record, camelName, snakeName)
  const numberValue = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN

  return Number.isFinite(numberValue) ? numberValue : fallback
}

function nullableNumberField(record: ApiRecord, camelName: string, snakeName = camelName) {
  const value = readField(record, camelName, snakeName)

  if (value === null || value === undefined || value === '') {
    return null
  }

  const numberValue = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN

  return Number.isFinite(numberValue) ? numberValue : null
}

function booleanField(record: ApiRecord, camelName: string, snakeName = camelName, fallback = false) {
  const value = readField(record, camelName, snakeName)

  return typeof value === 'boolean' ? value : fallback
}

function enumField<T extends string>(record: ApiRecord, allowedValues: T[], camelName: string, snakeName = camelName, fallback: T) {
  const value = stringField(record, camelName, snakeName).toUpperCase()

  return allowedValues.includes(value as T) ? value as T : fallback
}

function jobStatusField(record: ApiRecord, camelName: string, snakeName = camelName, fallback: JobStatus = 'PENDING') {
  const value = stringField(record, camelName, snakeName).toUpperCase()

  return jobStatuses.includes(value as JobStatus) ? value as JobStatus : fallback
}

function nullableJobStatusField(record: ApiRecord, camelName: string, snakeName = camelName) {
  const value = readField(record, camelName, snakeName)

  if (value === null || value === undefined || value === '') {
    return null
  }

  const normalized = String(value).toUpperCase()

  return jobStatuses.includes(normalized as JobStatus) ? normalized as JobStatus : null
}

function nullableJobEventTypeField(record: ApiRecord, camelName: string, snakeName = camelName) {
  const value = readField(record, camelName, snakeName)

  if (value === null || value === undefined || value === '') {
    return null
  }

  const normalized = String(value).toUpperCase()

  return jobEventTypes.includes(normalized as JobEventType) ? normalized as JobEventType : null
}

export function normalizeGenerationModel(input: unknown): GenerationModel {
  const record = isRecord(input) ? input : {}
  const modelId = stringField(record, 'modelId', 'model_id')

  return {
    model_id: modelId,
    label: stringField(record, 'label', 'label', modelId)
  }
}

export function normalizeUser(input: unknown): User {
  const record = isRecord(input) ? input : {}

  return {
    id: numberField(record, 'id'),
    email: stringField(record, 'email'),
    username: stringField(record, 'username'),
    verified: booleanField(record, 'verified'),
    enabled: booleanField(record, 'enabled'),
    credits: numberField(record, 'credits'),
    role: enumField(record, userRoles, 'role', 'role', 'USER'),
    createdAt: stringField(record, 'createdAt', 'created_at'),
    updatedAt: stringField(record, 'updatedAt', 'updated_at')
  }
}

export function normalizeUserStats(input: unknown): UserStats {
  const record = isRecord(input) ? input : {}

  return {
    activeJobs: numberField(record, 'activeJobs', 'active_jobs'),
    generatedImages: numberField(record, 'generatedImages', 'generated_images'),
    credits: numberField(record, 'credits')
  }
}

export function normalizeJob(input: unknown): Job {
  const record = isRecord(input) ? input : {}

  return {
    id: numberField(record, 'id'),
    userId: numberField(record, 'userId', 'user_id'),
    status: jobStatusField(record, 'status'),
    prompt: stringField(record, 'prompt'),
    negativePrompt: nullableStringField(record, 'negativePrompt', 'negative_prompt'),
    width: nullableNumberField(record, 'width'),
    height: nullableNumberField(record, 'height'),
    numInferenceSteps: nullableNumberField(record, 'numInferenceSteps', 'num_inference_steps'),
    guidanceScale: nullableNumberField(record, 'guidanceScale', 'guidance_scale'),
    seed: nullableNumberField(record, 'seed'),
    sampler: nullableStringField(record, 'sampler'),
    modelId: stringField(record, 'modelId', 'model_id'),
    creditsCost: numberField(record, 'creditsCost', 'credits_cost'),
    progress: numberField(record, 'progress'),
    cancelRequested: booleanField(record, 'cancelRequested', 'cancel_requested'),
    startedAt: nullableStringField(record, 'startedAt', 'started_at'),
    completedAt: nullableStringField(record, 'completedAt', 'completed_at'),
    errorMessage: nullableStringField(record, 'errorMessage', 'error_message'),
    queuePosition: nullableNumberField(record, 'queuePosition', 'queue_position'),
    estimatedWaitMs: nullableNumberField(record, 'estimatedWaitMs', 'estimated_wait_ms'),
    createdAt: stringField(record, 'createdAt', 'created_at'),
    updatedAt: stringField(record, 'updatedAt', 'updated_at')
  }
}

export function normalizeJobEvent(input: unknown): JobEvent {
  const record = isRecord(input) ? input : {}

  return {
    jobId: numberField(record, 'jobId', 'job_id'),
    userId: numberField(record, 'userId', 'user_id'),
    type: nullableJobEventTypeField(record, 'type') ?? 'PROGRESS',
    status: nullableJobStatusField(record, 'status'),
    progress: nullableNumberField(record, 'progress'),
    message: nullableStringField(record, 'message'),
    timestamp: stringField(record, 'timestamp')
  }
}

export function normalizeImage(input: unknown): Image {
  const record = isRecord(input) ? input : {}

  return {
    id: numberField(record, 'id'),
    userId: numberField(record, 'userId', 'user_id'),
    jobId: nullableNumberField(record, 'jobId', 'job_id'),
    prompt: stringField(record, 'prompt'),
    negativePrompt: nullableStringField(record, 'negativePrompt', 'negative_prompt'),
    mimeType: stringField(record, 'mimeType', 'mime_type'),
    fileSizeBytes: numberField(record, 'fileSizeBytes', 'file_size_bytes'),
    width: numberField(record, 'width'),
    height: numberField(record, 'height'),
    modelId: stringField(record, 'modelId', 'model_id'),
    sampler: nullableStringField(record, 'sampler'),
    numInferenceSteps: nullableNumberField(record, 'numInferenceSteps', 'num_inference_steps'),
    guidanceScale: nullableNumberField(record, 'guidanceScale', 'guidance_scale'),
    seed: nullableNumberField(record, 'seed'),
    scheduler: nullableStringField(record, 'scheduler'),
    clipSkip: nullableNumberField(record, 'clipSkip', 'clip_skip'),
    lorasJson: nullableStringField(record, 'lorasJson', 'loras_json'),
    extrasJson: nullableStringField(record, 'extrasJson', 'extras_json'),
    createdAt: stringField(record, 'createdAt', 'created_at'),
    updatedAt: stringField(record, 'updatedAt', 'updated_at', stringField(record, 'createdAt', 'created_at')),
    fileUrlTemplate: '/api/images/{id}/file'
  }
}

export function normalizePublicUserProfile(input: unknown): PublicUserProfile | null {
  if (!isRecord(input)) {
    return null
  }

  return {
    id: numberField(input, 'id'),
    username: stringField(input, 'username'),
    profileImageUrl: nullableStringField(input, 'profileImageUrl', 'profile_image_url'),
    createdAt: stringField(input, 'createdAt', 'created_at')
  }
}

function authorProfile(record: ApiRecord) {
  const author = readField(record, 'author')
    ?? readField(record, 'user')
    ?? readField(record, 'creator')

  return normalizePublicUserProfile(author)
}

function authorUsername(record: ApiRecord, author: PublicUserProfile | null) {
  return author?.username
    ?? nullableStringField(record, 'authorUsername', 'author_username')
    ?? nullableStringField(record, 'username')
    ?? nullableStringField(record, 'creatorUsername', 'creator_username')
}

export function normalizePost(input: unknown): Post {
  const record = isRecord(input) ? input : {}
  const author = authorProfile(record)
  const username = authorUsername(record, author)

  return {
    id: numberField(record, 'id'),
    userId: numberField(record, 'userId', 'user_id', author?.id ?? 0),
    author,
    username,
    authorUsername: username,
    title: stringField(record, 'title'),
    body: nullableStringField(record, 'body'),
    status: enumField(record, postStatuses, 'status', 'status', 'PUBLISHED'),
    visibility: enumField(record, postVisibilities, 'visibility', 'visibility', 'PUBLIC'),
    images: Array.isArray(record.images) ? record.images.map(normalizeImage) : [],
    createdAt: stringField(record, 'createdAt', 'created_at'),
    updatedAt: stringField(record, 'updatedAt', 'updated_at')
  }
}

export function normalizeComment(input: unknown): Comment {
  const record = isRecord(input) ? input : {}
  const author = authorProfile(record)
  const username = authorUsername(record, author)

  return {
    id: numberField(record, 'id'),
    postId: numberField(record, 'postId', 'post_id'),
    userId: numberField(record, 'userId', 'user_id', author?.id ?? 0),
    author,
    username,
    authorUsername: username,
    parentId: nullableNumberField(record, 'parentId', 'parent_id'),
    path: stringField(record, 'path'),
    depth: numberField(record, 'depth'),
    body: stringField(record, 'body'),
    status: enumField(record, commentStatuses, 'status', 'status', 'VISIBLE'),
    createdAt: stringField(record, 'createdAt', 'created_at'),
    updatedAt: stringField(record, 'updatedAt', 'updated_at')
  }
}

export function normalizePageResponse<T>(input: unknown, normalizeItem: (item: unknown) => T): PageResponse<T> {
  const record = isRecord(input) ? input : {}
  const content = Array.isArray(record.content) ? record.content.map(normalizeItem) : []

  return {
    content,
    pageable: isRecord(record.pageable) ? record.pageable : {},
    totalElements: numberField(record, 'totalElements', 'total_elements', content.length),
    totalPages: numberField(record, 'totalPages', 'total_pages', 1),
    last: booleanField(record, 'last', 'last', true),
    first: booleanField(record, 'first', 'first', true),
    size: numberField(record, 'size', 'size', content.length),
    number: numberField(record, 'number'),
    numberOfElements: numberField(record, 'numberOfElements', 'number_of_elements', content.length),
    empty: booleanField(record, 'empty', 'empty', content.length === 0)
  }
}
