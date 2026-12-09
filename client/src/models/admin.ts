import { api } from '../services/api'
import type { Gender, Occasion, Perfume, PerfumeImage, PerfumeLine, PerfumeNotes, ScentFamily } from './perfume'
import type { User } from './user'

export interface Paged<T> {
  total: number
  page: number
  count: number
  data: T[]
}

// ---- Catalog -------------------------------------------------------------
export interface PerfumeInput {
  code?: string
  spectraName: string
  line: PerfumeLine
  inspiredBy: string
  gender: Gender
  family: ScentFamily
  occasion: Occasion[]
  notes: PerfumeNotes
  description: string
  images: PerfumeImage[]
  inStock: boolean
  featured: boolean
}

export const perfumeAdminApi = {
  async create(input: PerfumeInput): Promise<Perfume> {
    const { data } = await api.post<{ data: Perfume }>('/perfumes', input)
    return data.data
  },
  async update(code: string, input: Partial<PerfumeInput>): Promise<Perfume> {
    const { data } = await api.put<{ data: Perfume }>(`/perfumes/${code}`, input)
    return data.data
  },
  async remove(code: string): Promise<void> {
    await api.delete(`/perfumes/${code}`)
  },
}

// ---- Leads ---------------------------------------------------------------
export const LEAD_STATUSES = ['new', 'contacted', 'closed'] as const
export type LeadStatus = (typeof LEAD_STATUSES)[number]

export interface Lead {
  _id: string
  // null when the customer deleted their account (their leads are removed with it)
  customer: { _id: string; name: string; email: string; phone?: string } | null
  perfumes: { _id: string; code: string; spectraName: string; inspiredBy: string }[]
  note?: string
  status: LeadStatus
  message: string
  createdAt: string
}

export const leadApi = {
  async list(params: { page: number; limit: number; status?: LeadStatus }): Promise<Paged<Lead>> {
    const { data } = await api.get<Paged<Lead>>('/leads', { params })
    return data
  },
  async setStatus(id: string, status: LeadStatus): Promise<Lead> {
    const { data } = await api.patch<{ data: Lead }>(`/leads/${id}`, { status })
    return data.data
  },
}

// ---- Customers and team --------------------------------------------------
export const customerApi = {
  async list(params: { page: number; limit: number }): Promise<Paged<User>> {
    const { data } = await api.get<Paged<User>>('/customers', { params })
    return data
  },
}

export const teamApi = {
  async list(): Promise<User[]> {
    const { data } = await api.get<{ data: User[] }>('/users')
    return data.data
  },
  async createAdmin(input: { name: string; email: string; password: string }): Promise<User> {
    const { data } = await api.post<{ data: User }>('/users', input)
    return data.data
  },
  // Works for admins and customers: the owner sets a new password for someone who forgot theirs
  async resetPassword(id: string, newPassword: string): Promise<void> {
    await api.put(`/users/${id}/password`, { newPassword })
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/users/${id}`)
  },
}

// ---- Quiz insights -------------------------------------------------------
export interface Consultation {
  _id: string
  answers: { family: ScentFamily; gender: Gender; occasion: Occasion }
  matchedPerfumes: { _id: string; code: string; spectraName: string; inspiredBy: string }[]
  createdAt: string
}

interface Count {
  value: string
  count: number
}

export interface Popular {
  total: number
  byFamily: Count[]
  byOccasion: Count[]
  byGender: Count[]
  topRecommended: { count: number; code: string; spectraName: string }[]
}

export const insightsApi = {
  async recent(): Promise<Consultation[]> {
    const { data } = await api.get<{ data: Consultation[] }>('/consultations')
    return data.data
  },
  async popular(): Promise<Popular> {
    const { data } = await api.get<{ data: Popular }>('/consultations/popular')
    return data.data
  },
}

// ---- Photo uploads ---------------------------------------------------------
export interface UploadSignature {
  cloudName: string
  apiKey: string
  folder: string
  allowedFormats: string
  timestamp: number
  signature: string
}

export const uploadsApi = {
  // A short-lived signature that lets the browser upload one photo straight to Cloudinary
  async sign(): Promise<UploadSignature> {
    const { data } = await api.post<UploadSignature>('/uploads/sign')
    return data
  },
}
