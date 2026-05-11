import type { CreateJobRequest, Job, JobStatus } from '~/types/api'

export interface JobsMineQuery {
  status?: JobStatus | null
}

export function useJobsApi() {
  const api = useApiClient()

  return {
    create: async (body: CreateJobRequest): Promise<Job> => normalizeJob(await api.fetch('/api/jobs', {
      method: 'POST',
      body
    })),
    listMine: async (query: JobsMineQuery = {}): Promise<Job[]> => {
      const jobs = await api.fetch<unknown[]>('/api/jobs/me', {
        query
      })

      return jobs.map(normalizeJob)
    },
    get: async (id: number): Promise<Job> => normalizeJob(await api.fetch(`/api/jobs/${id}`)),
    cancel: (id: number) => api.fetch<null>(`/api/jobs/${id}/cancel`, {
      method: 'POST'
    }),
    streamMine: () => '/api/jobs/stream',
    streamOne: (id: number) => `/api/jobs/${id}/stream`
  }
}
