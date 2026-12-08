import { useToastStore } from '../../controllers/useToastStore'

export default function Toaster() {
  const message = useToastStore((s) => s.message)
  const kind = useToastStore((s) => s.kind)

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex justify-center px-5 md:bottom-8">
      {message && (
        <p
          role={kind === 'error' ? 'alert' : 'status'}
          className={`pointer-events-auto max-w-md px-5 py-3 text-sm shadow-xl ${
            kind === 'error' ? 'bg-burgundy text-white' : 'bg-ink text-cream'
          }`}
        >
          {message}
        </p>
      )}
    </div>
  )
}
