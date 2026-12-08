import { create } from 'zustand'
import { consultationApi, type QuizAnswers, type QuizResult } from '../models/consultation'
import { getErrorMessage } from '../services/api'

export const QUIZ_STEPS = 3

interface QuizState {
  step: number
  answers: Partial<QuizAnswers>
  result: QuizResult | null
  submitting: boolean
  error: string | null
  answer: <K extends keyof QuizAnswers>(key: K, value: QuizAnswers[K]) => void
  back: () => void
  next: () => Promise<void>
  reset: () => void
}

const KEYS: (keyof QuizAnswers)[] = ['family', 'gender', 'occasion']

export const useQuizStore = create<QuizState>((set, get) => ({
  step: 0,
  answers: {},
  result: null,
  submitting: false,
  error: null,

  answer: (key, value) => set((s) => ({ answers: { ...s.answers, [key]: value }, error: null })),

  back: () => set((s) => ({ step: Math.max(0, s.step - 1), error: null })),

  next: async () => {
    const { step, answers } = get()
    if (!answers[KEYS[step]]) return
    if (step < QUIZ_STEPS - 1) {
      set({ step: step + 1 })
      return
    }
    const { family, gender, occasion } = answers
    if (!family || !gender || !occasion) return
    set({ submitting: true, error: null })
    try {
      const result = await consultationApi.create({ family, gender, occasion })
      set({ result, submitting: false })
    } catch (error) {
      set({ submitting: false, error: getErrorMessage(error, 'We could not match your scents. Please try again.') })
    }
  },

  reset: () => set({ step: 0, answers: {}, result: null, error: null, submitting: false }),
}))
