import axios, { isAxiosError } from 'axios'

const baseURL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'

// The auth store owns the token and registers it here, which keeps this file free of store imports
let authToken: string | null = null
let onUnauthorized: (() => void) | null = null

export const setAuthToken = (token: string | null): void => {
  authToken = token
}
export const setUnauthorizedHandler = (handler: (() => void) | null): void => {
  onUnauthorized = handler
}

export const api = axios.create({ baseURL, timeout: 15000 })

api.interceptors.request.use((config) => {
  if (authToken) config.headers.Authorization = `Bearer ${authToken}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    // An expired or revoked session. A wrong password on the login form is also a 401, so skip that one.
    if (
      isAxiosError(error) &&
      error.response?.status === 401 &&
      authToken &&
      !error.config?.url?.startsWith('/auth/login')
    ) {
      onUnauthorized?.()
    }
    return Promise.reject(error)
  },
)

interface ErrorBody {
  message?: string
  details?: Record<string, string>
}

// Turns any thrown value into a sentence that is safe to show to a visitor
export const getErrorMessage = (
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string => {
  if (isAxiosError<ErrorBody>(error)) {
    if (!error.response) return 'Cannot reach the server. Check your connection and try again.'
    const firstDetail = error.response.data?.details
      ? Object.values(error.response.data.details)[0]
      : undefined
    return firstDetail ?? error.response.data?.message ?? fallback
  }
  return fallback
}
