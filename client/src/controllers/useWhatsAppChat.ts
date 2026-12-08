import { useCallback, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { chatApi, type ChatOptions } from '../models/chat'
import { getErrorMessage } from '../services/api'
import { useAuthStore } from './useAuthStore'
import { toast } from './useToastStore'

// Starts a WhatsApp chat. The number lives on the server and is only released to logged-in customers,
// so anonymous visitors are sent to the login screen and brought back afterwards.
export function useWhatsAppChat() {
  const token = useAuthStore((s) => s.token)
  const navigate = useNavigate()
  const location = useLocation()
  const [busy, setBusy] = useState(false)

  const start = useCallback(
    async (options: ChatOptions = {}) => {
      if (busy) return
      if (!token) {
        const next = encodeURIComponent(location.pathname + location.search)
        navigate(`/login?next=${next}`, { state: { reason: 'chat' } })
        return
      }

      // Open the tab now, inside the click, so the browser does not block it as a pop-up
      const tab = window.open('', '_blank')
      if (tab) tab.opener = null
      setBusy(true)
      try {
        const { url } = await chatApi.createWhatsAppLink(options)
        if (tab) tab.location.href = url
        else window.location.assign(url)
      } catch (error) {
        tab?.close()
        toast.error(getErrorMessage(error, 'We could not open WhatsApp. Please try again.'))
      } finally {
        setBusy(false)
      }
    },
    [busy, token, navigate, location.pathname, location.search],
  )

  return { start, busy }
}
