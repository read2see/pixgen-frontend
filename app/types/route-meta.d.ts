import type { UserRole } from './api'

declare module '#app' {
  interface PageMeta {
    guestOnly?: boolean
    requiresAuth?: boolean
    roles?: UserRole[]
  }
}

export {}
