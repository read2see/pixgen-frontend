import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  User
} from '~/types/api'

export interface VerifyEmailResponse {
  verified: boolean
}

export interface ResetPasswordResponse {
  reset: boolean
}

export interface SendVerificationRequest {
  email: string
}

export function useAuthApi() {
  const api = useApiClient()

  return {
    me: () => api.fetch<User>('/api/auth/me'),
    login: (body: LoginRequest) => api.fetch<User>('/api/auth/login', {
      method: 'POST',
      body
    }),
    register: (body: RegisterRequest) => api.fetch<User>('/api/auth/register', {
      method: 'POST',
      body
    }),
    logout: () => api.fetch<null>('/api/auth/logout', {
      method: 'POST'
    }),
    forgotPassword: (body: ForgotPasswordRequest) => api.fetch<null>('/api/auth/forgot-password', {
      method: 'POST',
      body
    }),
    resetPassword: (body: ResetPasswordRequest) => api.fetch<ResetPasswordResponse>('/api/auth/reset-password', {
      method: 'POST',
      body
    }),
    verifyEmail: (token: string) => api.fetch<VerifyEmailResponse>('/api/auth/verify-email', {
      query: { token }
    }),
    sendVerification: (body: SendVerificationRequest) => api.fetch<null>('/api/auth/send-verification', {
      method: 'POST',
      body
    }),
    changePassword: (body: ChangePasswordRequest) => api.fetch<null>('/api/auth/change-password', {
      method: 'POST',
      body
    })
  }
}
