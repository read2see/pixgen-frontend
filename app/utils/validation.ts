import type { ApiErrorResponse } from '~/types/api'
import { getApiErrorResponse } from '~/composables/useApiClient'

export type FieldErrors = Record<string, string>

export const MIN_PASSWORD_LENGTH = 8
export const MAX_PROFILE_IMAGE_SIZE_BYTES = 5 * 1024 * 1024

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_PATTERN = /^[a-zA-Z0-9_-]+$/

export function isValidEmail(value: string) {
  return EMAIL_PATTERN.test(value.trim())
}

export function isValidUsername(value: string) {
  return USERNAME_PATTERN.test(value.trim())
}

export function toFieldErrorMessage(value: string | string[] | undefined) {
  return Array.isArray(value) ? value.join(' ') : value || ''
}

export function getApiFieldErrors(error: unknown): FieldErrors {
  const apiError = getApiErrorResponse(error)

  return apiError ? normalizeApiFieldErrors(apiError) : {}
}

export function normalizeApiFieldErrors(error: ApiErrorResponse): FieldErrors {
  if (!error.fieldErrors) {
    return {}
  }

  return Object.fromEntries(
    Object.entries(error.fieldErrors)
      .map(([field, message]) => [field, toFieldErrorMessage(message)])
      .filter(([, message]) => Boolean(message))
  )
}

export function validateEmail(value: string, label = 'Email') {
  const trimmed = value.trim()

  if (!trimmed) {
    return `${label} is required.`
  }

  if (!isValidEmail(trimmed)) {
    return `Enter a valid ${label.toLowerCase()} address.`
  }

  return ''
}

export function validatePassword(value: string, label = 'Password') {
  if (!value) {
    return `${label} is required.`
  }

  if (value.length < MIN_PASSWORD_LENGTH) {
    return `${label} must be at least ${MIN_PASSWORD_LENGTH} characters.`
  }

  return ''
}

export function validateUsername(value: string) {
  const trimmed = value.trim()

  if (!trimmed) {
    return 'Username is required.'
  }

  if (!isValidUsername(trimmed)) {
    return 'Username can only use letters, numbers, underscores, and hyphens.'
  }

  return ''
}

export function validateRequiredText(value: string, label: string) {
  return value.trim() ? '' : `${label} is required.`
}

export function validateOptionalNumber(value: number | null, label: string, options: {
  min?: number
  integer?: boolean
  step?: number
} = {}) {
  if (value === null) {
    return ''
  }

  if (!Number.isFinite(value)) {
    return `${label} must be a valid number.`
  }

  if (options.integer && !Number.isInteger(value)) {
    return `${label} must be a whole number.`
  }

  if (options.min !== undefined && value < options.min) {
    return `${label} must be at least ${options.min}.`
  }

  if (options.step !== undefined && value % options.step !== 0) {
    return `${label} must use increments of ${options.step}.`
  }

  return ''
}

export function validateImageFile(file: File | null) {
  if (!file) {
    return 'Choose an image file before uploading.'
  }

  if (!file.type.startsWith('image/')) {
    return 'Choose a valid image file.'
  }

  if (file.size > MAX_PROFILE_IMAGE_SIZE_BYTES) {
    return 'Profile image must be 5 MB or smaller.'
  }

  return ''
}
