import type { PlaceCategory } from '../../data/types'
import { CATEGORY, cx } from '../meta'

export function Pin({ category, selected }: { category: PlaceCategory; selected: boolean }) {
  const { icon: Icon, color } = CATEGORY[category]
  const big = selected || category === 'stay'
  return (
    <div
      className={cx('pin', big && 'big')}
      style={{ background: color, ...(selected && { boxShadow: `0 0 0 6px ${color}40, 0 4px 10px rgba(0,0,0,.25)` }) }}
    >
      <Icon />
    </div>
  )
}
