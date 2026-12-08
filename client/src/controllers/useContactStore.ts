import { create } from 'zustand'
import { contactApi } from '../models/chat'

const FALLBACK_INSTAGRAM = 'https://instagram.com/ra_hvic'

interface ContactState {
  instagramUrl: string
  // null until the server has answered, so the chat button does not flicker away
  whatsappAvailable: boolean | null
  load: () => Promise<void>
}

export const useContactStore = create<ContactState>((set) => ({
  instagramUrl: FALLBACK_INSTAGRAM,
  whatsappAvailable: null,
  load: async () => {
    try {
      const contact = await contactApi.get()
      set({
        instagramUrl: contact.instagram?.url ?? FALLBACK_INSTAGRAM,
        whatsappAvailable: contact.whatsapp.available,
      })
    } catch {
      /* keep the defaults */
    }
  },
}))
