import { ChevronRight } from 'lucide-react'
import { dishById, dishes, type Dish } from '../data/dishes'
import { useDishPhoto, useEaten } from '../lib/dishes'
import { href } from '../lib/router'

function Thumb({ dish }: { dish: Dish }) {
  const src = useDishPhoto(dish, 330)
  return <i className="-ml-2.5 block size-10 rounded-full bg-sunken bg-cover bg-center shadow-[0_0_0_3px_var(--color-surface)] first:ml-0" style={src ? { backgroundImage: `url(${src})` } : undefined} />
}

export function FoodLink() {
  const eaten = useEaten()
  const done = dishes.filter((d) => eaten.has(d.id)).length
  return (
    <a href={href('food')} className="flex items-center gap-3.5 rounded-lg bg-surface px-4 py-3.5 shadow-1">
      <div className="flex shrink-0">{['es-paella', 'pt-pastel-de-nata', 'pt-francesinha', 'es-jamon-iberico'].map((id) => <Thumb key={id} dish={dishById[id]} />)}</div>
      <div className="min-w-0 flex-1">
        <div className="text-base font-bold">꼭 먹어 볼 음식</div>
        <div className="mt-0.5 text-[13px] text-muted">{dishes.length}가지 중 {done}가지 먹어 봤어요</div>
      </div>
      <ChevronRight className="size-5 shrink-0 text-muted" />
    </a>
  )
}
