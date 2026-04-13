import type { ApiErrorResponse } from '~/types/api'

type ApiFetchOptions = NonNullable<Parameters<typeof $fetch>[1]>

export interface ApiClient {
  fetch: <T>(path: string, options?: ApiFetchOptions) => Promise<T>
  url: (path: string) => string
  imageUrl: (id: number) => string
  profileImageUrl: () => string
}

export function useApiClient(): ApiClient {
  const config = useRuntimeConfig()
  const baseUrl = config.public.apiBaseUrl || ''
  const requestHeaders = import.meta.server ? useRequestHeaders(['cookie']) : undefined

  const url = (path: string) => joinApiPath(baseUrl, path)

  return {
    fetch: <T>(path: string, options: ApiFetchOptions = {}) => {
      const { headers, ...fetchOptions } = options

      return $fetch<T>(path, {
        baseURL: baseUrl,
        credentials: 'include',
        ...fetchOptions,
        headers: {
          ...requestHeaders,
          ...headers
        }
      })
    },
    url,
    imageUrl: (id: number) => url(imageFilePath(id)),
    profileImageUrl: () => url(profileImagePath())
  }
}

export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.') {
  const apiError = getApiErrorResponse(error)

  return apiError?.message || fallback
}

export function getApiErrorResponse(error: unknown): ApiErrorResponse | null {
  if (!error || typeof error !== 'object') {
    return null
  }

  const maybeError = error as { data?: unknown }

  if (!maybeError.data || typeof maybeError.data !== 'object') {
    return null
  }

  const data = maybeError.data as Partial<ApiErrorResponse>

  if (typeof data.status !== 'number' || typeof data.message !== 'string') {
    return null
  }

  return {
    timestamp: data.timestamp || '',
    status: data.status,
    error: data.error || '',
    message: data.message,
    path: data.path || '',
    fieldErrors: data.fieldErrors || null
  }
}
