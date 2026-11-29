import type { Place } from '../data/types'
import { usePlacePhoto } from '../lib/gphoto'
import { cx } from './meta'

export function PlaceHero({ place, className, placeholder }: { place?: Place; className?: string; placeholder?: boolean }) {
  const photo = usePlacePhoto(place)
  if (!photo) return placeholder ? <div className={cx('bg-sunken', className)} /> : null
  return (
    <div className={cx('relative overflow-hidden bg-sunken', className)}>
      <img src={photo.uri} alt={place?.name} className="size-full object-cover" />
      <span className="absolute right-2 bottom-1.5 text-[10px] font-medium text-white/90 drop-shadow">
        사진: Google{photo.author ? `, ${photo.author}` : ''}
      </span>
    </div>
  )
}
