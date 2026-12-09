import { useEffect, useId, useRef } from 'react'
import Icon from '../../components/Icon'

interface Props {
  title: string
  onClose: () => void
  children: React.ReactNode
  wide?: boolean
}

export default function Modal({ title, onClose, children, wide = false }: Props) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    dialogRef.current?.focus()
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previous?.focus()
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto p-4 sm:items-center">
      <div className="fixed inset-0 bg-wine/50" onClick={onClose} aria-hidden="true" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative my-6 w-full bg-cream p-6 shadow-2xl outline-none sm:p-8 ${wide ? 'max-w-3xl' : 'max-w-md'}`}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="font-display text-3xl leading-tight">
            {title}
          </h2>
          <button type="button" onClick={onClose} className="icon-button grid shrink-0" aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  )
}
