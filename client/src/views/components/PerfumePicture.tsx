import type { Perfume } from '../../models/perfume'
import { imageUrl } from '../../utils/image'
import { FAMILY_TINT } from '../../utils/scent'
import PerfumeBottle from './PerfumeBottle'

interface Props {
  perfume: Perfume
  // Which photo to show (the detail page gallery changes it)
  index?: number
  className?: string
  priority?: boolean
}

// The product picture: the real photo when there is one, otherwise the drawn bottle
export default function PerfumePicture({ perfume, index = 0, className = '', priority = false }: Props) {
  const photo = perfume.images?.[index]
  if (!photo) return <PerfumeBottle tint={FAMILY_TINT[perfume.family]} code={perfume.code} className={className} />

  return (
    <div className={`relative overflow-hidden bg-sand ${className || 'h-[440px] max-sm:h-[380px]'}`}>
      <img
        src={imageUrl(photo.url, { w: 900, portrait: true })}
        srcSet={`${imageUrl(photo.url, { w: 600, portrait: true })} 600w, ${imageUrl(photo.url, { w: 900, portrait: true })} 900w, ${imageUrl(photo.url, { w: 1400, portrait: true })} 1400w`}
        sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
        alt={`${perfume.spectraName}, SpectraGuide ${perfume.code} perfume`}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
      />
    </div>
  )
}
