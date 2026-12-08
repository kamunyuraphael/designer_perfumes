import { api } from '../services/api'
import type { Gender, Occasion, Perfume, ScentFamily } from './perfume'

export interface QuizAnswers {
  family: ScentFamily
  gender: Gender
  occasion: Occasion
}

export interface QuizResult {
  inquiryId: string
  answers: QuizAnswers
  recommendations: Perfume[]
}

export const consultationApi = {
  async create(answers: QuizAnswers): Promise<QuizResult> {
    const { data } = await api.post<QuizResult>('/consultations', answers)
    return data
  },
}
