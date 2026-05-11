import type { CreateJobRequest, GenerationModel, Job } from '~/types/api'

export function useGenerationApi() {
  const api = useApiClient()

  const create = async (body: CreateJobRequest): Promise<Job> => normalizeJob(await api.fetch('/api/jobs', {
    method: 'POST',
    body
  }))

  return {
    listModels: async (): Promise<GenerationModel[]> => {
      const models = await api.fetch<unknown[]>('/api/generation/models')

      return models.map(normalizeGenerationModel)
    },
    create,
    createJob: create
  }
}
