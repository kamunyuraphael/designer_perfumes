import { isAxiosError } from 'axios'
import { create } from 'zustand'
import { authApi, type User } from '../models/user'
import { setAuthToken, setUnauthorizedHandler } from '../services/api'
import { storage } from '../utils/storage'
import { toast } from './useToastStore'

const TOKEN_KEY = 'ms_token'

interface AuthState {
  token: string | null
  user: User | null
  // false until the stored session has been checked with the server
  ready: boolean
  init: () => Promise<void>
  login: (email: string, password: string) => Promise<void>
  register: (input: { name: string; email: string; password: string; phone?: string }) => Promise<void>
  setup: (input: { name: string; email: string; password: string; setupKey?: string }) => Promise<void>
  updateProfile: (input: { name?: string; email?: string; phone?: string }) => Promise<void>
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>
  deleteAccount: (password: string) => Promise<void>
  logout: () => void
}

const initialToken = storage.get<string | null>(TOKEN_KEY, null)
setAuthToken(initialToken)

export const useAuthStore = create<AuthState>((set, get) => {
  const startSession = (token: string, user: User) => {
    storage.set(TOKEN_KEY, token)
    setAuthToken(token)
    set({ token, user, ready: true })
  }

  return {
    token: initialToken,
    user: null,
    ready: !initialToken,

    init: async () => {
      if (!get().token) {
        set({ ready: true })
        return
      }
      try {
        set({ user: await authApi.me(), ready: true })
      } catch (error) {
        // A 401 already logged us out through the interceptor. Anything else (offline) keeps the session.
        if (!(isAxiosError(error) && error.response?.status === 401)) set({ ready: true })
      }
    },

    login: async (email, password) => {
      const { token, user } = await authApi.login(email, password)
      startSession(token, user)
    },

    register: async (input) => {
      const { token, user } = await authApi.register(input)
      startSession(token, user)
    },

    setup: async (input) => {
      const { token, user } = await authApi.setup(input)
      startSession(token, user)
    },

    updateProfile: async (input) => {
      set({ user: await authApi.updateMe(input) })
    },

    changePassword: async (currentPassword, newPassword) => {
      const { token, user } = await authApi.changePassword(currentPassword, newPassword)
      startSession(token, user)
    },

    deleteAccount: async (password) => {
      await authApi.deleteMe(password)
      get().logout()
    },

    logout: () => {
      storage.remove(TOKEN_KEY)
      setAuthToken(null)
      set({ token: null, user: null, ready: true })
    },
  }
})

setUnauthorizedHandler(() => {
  if (useAuthStore.getState().token) {
    useAuthStore.getState().logout()
    toast.info('Your session ended. Please log in again.')
  }
})
