import { MAX_SHORTLIST, useShortlistStore } from '../../controllers/useShortlistStore'
import Icon from './Icon'

interface Props {
  code: string
  name: string
  className?: string
}

export default function SaveButton({ code, name, className = '' }: Props) {
  const saved = useShortlistStore((s) => s.codes.includes(code))
  const toggle = useShortlistStore((s) => s.toggle)

  return (
    <button
      type="button"
      onClick={() => toggle(code)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from shortlist` : `Save ${name} to shortlist (up to ${MAX_SHORTLIST})`}
      className={`grid h-10 w-10 place-items-center rounded-full border transition ${
        saved ? 'border-burgundy bg-burgundy text-white' : 'border-white/70 bg-white/70 hover:bg-white'
      } ${className}`}
    >
      <Icon name="bookmark" className="h-4 w-4" />
    </button>
  )
}
