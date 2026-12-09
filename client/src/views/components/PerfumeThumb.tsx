import type { Perfume } from '../../models/perfume'
import { imageSrcSet, imageUrl } from '../../utils/image'
import { FAMILY_TINT } from '../../utils/scent'

// Small square picture for lists (shortlist, quiz results, admin table): photo, or a tinted tile with the number
export default function PerfumeThumb({ perfume, size = 64, className = '' }: { perfume: Perfume; size?: 48 | 56 | 64; className?: string }) {
  const photo = perfume.images?.[0]
  const box = size === 48 ? 'h-12 w-12' : size === 56 ? 'h-14 w-14' : 'h-16 w-16'
  if (!photo) {
    return (
      <span className={`grid shrink-0 place-items-center font-display text-lg ${box} ${className}`} style={{ backgroundColor: FAMILY_TINT[perfume.family] }}>
        {perfume.code}
      </span>
    )
  }
  return (
    <img
      src={imageUrl(photo.url, { w: size, h: size })}
      srcSet={imageSrcSet(photo.url, size, size)}
      alt={`${perfume.spectraName} photo`}
      width={size}
      height={size}
      loading="lazy"
      className={`shrink-0 object-cover ${box} ${className}`}
    />
  )
}
