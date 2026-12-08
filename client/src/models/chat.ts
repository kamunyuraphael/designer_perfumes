import { api } from '../services/api'

export interface ChatOptions {
  perfumeCodes?: string[]
  consultationId?: string
  note?: string
}

export interface Contact {
  instagram: { handle: string; url: string } | null
  whatsapp: { available: boolean; requiresLogin: boolean }
}

export const chatApi = {
  // Logged-in customers only. The server records the lead and returns the pre-filled wa.me link.
  async createWhatsAppLink(options: ChatOptions): Promise<{ url: string; inquiryId: string }> {
    const { data } = await api.post<{ url: string; inquiryId: string }>('/chat/whatsapp', options)
    return data
  },
}

export const contactApi = {
  async get(): Promise<Contact> {
    const { data } = await api.get<Contact>('/contact')
    return data
  },
}
