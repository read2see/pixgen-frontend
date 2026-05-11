import type { Image } from '~/types/api'

export function useImagesApi() {
  const api = useApiClient()

  return {
    listMine: async (): Promise<Image[]> => {
      const images = await api.fetch<unknown[]>('/api/images/me')

      return images.map(normalizeImage)
    },
    get: async (id: number): Promise<Image> => normalizeImage(await api.fetch(`/api/images/${id}`)),
    file: (id: number) => api.imageUrl(id)
  }
}
