import { Check, ChevronRight, Lightbulb, Map as MapIcon, Utensils, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { cities, cityById } from '../data/cities'
import { DISH_KINDS, dishById, dishes, placesFor, type Dish } from '../data/dishes'
import { useAllPlaces } from '../lib/places'
import type { City, CityId } from '../data/types'
import { cx, CATEGORY } from '../components/meta'
import { Segmented } from '../components/Sheet'
import { Button, Card, Chip, LinkButton, ListTabs } from '../components/ui'
import { toggleEaten, useDishPhoto, useEaten } from '../lib/dishes'
import { href } from '../lib/router'

type Country = City['country']

function CityTags({ dish }: { dish: Dish }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {dish.where.map((id) => {
        const c = id === 'any' ? undefined : cityById[id]
        return (
          <span key={id} className="inline-flex h-[22px] items-center rounded-full px-2 text-[11px] font-bold" style={c ? { background: c.bg, color: c.fg } : { background: 'var(--color-sunken)', color: 'var(--color-ink-2)' }}>
            {c?.name ?? '어디서나'}
          </span>
        )
      })}
    </div>
  )
}

function Photo({ dish, width, className }: { dish: Dish; width: 330 | 500 | 960; className?: string }) {
  const src = useDishPhoto(dish, width)
  return (
    <div className={cx('grid place-items-center overflow-hidden bg-sunken text-muted', className)}>
      {src ? <img src={src} alt={dish.name} loading="lazy" className="size-full object-cover" /> : <Utensils className="size-6" />}
    </div>
  )
}

function DishCard({ dish, eaten }: { dish: Dish; eaten: boolean }) {
  return (
    <Card className="flex items-start gap-3 p-2.5">
      <a href={href('food', dish.id)} className="flex min-w-0 flex-1 items-start gap-3">
        <Photo dish={dish} width={330} className="size-[84px] shrink-0 rounded-[14px]" />
        <div className="min-w-0 flex-1 pt-0.5">
          <div className="text-base font-extrabold tracking-[-0.02em]">{dish.name}</div>
          <div className="text-xs text-muted">{dish.nameLocal}</div>
          <p className="mt-1.5 line-clamp-2 text-[13px] leading-[1.45] text-ink-2">{dish.what}</p>
          <div className="mt-2"><CityTags dish={dish} /></div>
        </div>
      </a>
      <button
        onClick={() => toggleEaten(dish.id, eaten)}
        aria-label={eaten ? '먹어 본 음식에서 빼기' : '먹어 봤어요'}
        className={cx('mt-0.5 grid size-[30px] shrink-0 place-items-center rounded-full transition', eaten ? 'bg-ok text-white' : 'text-transparent shadow-[inset_0_0_0_1.5px_var(--color-line-strong)]')}
      >
        <Check className="size-[17px]" strokeWidth={3} />
      </button>
    </Card>
  )
}

function DishSheet({ dish, eaten, onClose }: { dish: Dish; eaten: boolean; onClose: () => void }) {
  const spots = placesFor(dish, useAllPlaces())
  const food = CATEGORY.food

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return createPortal(
    <div className="fixed inset-0 z-[2000] flex items-end justify-center bg-ink/40 lg:items-center" onClick={onClose}>
      <div role="dialog" aria-label={dish.name} onClick={(e) => e.stopPropagation()} className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[28px] bg-paper shadow-2 lg:max-w-[460px] lg:rounded-[28px]">
        <div className="soft-scroll overflow-y-auto">
          <div className="relative">
            <Photo dish={dish} width={960} className="h-[210px] w-full" />
            {dish.wiki && <span className="absolute right-2.5 bottom-2 text-[10px] font-medium text-white/90 drop-shadow">사진: 위키백과</span>}
            <button onClick={onClose} aria-label="닫기" className="absolute top-3.5 right-3.5 grid size-9 place-items-center rounded-full bg-white/92"><X className="size-[19px]" /></button>
          </div>
          <div className="px-5 pt-[18px] pb-2">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[22px] font-extrabold tracking-[-0.03em]">{dish.name}</h2>
                <div className="mt-0.5 text-xs font-medium text-muted">{dish.nameLocal}</div>
              </div>
              <div className="mt-1"><CityTags dish={dish} /></div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">{dish.what}</p>
            {dish.tip && (
              <div className="mt-3.5 flex gap-2.5 rounded-md bg-warn-bg px-3.5 py-3 text-[13px] leading-normal text-ink-2">
                <Lightbulb className="mt-px size-[18px] shrink-0 text-warn" />
                <div><b className="mb-0.5 block text-xs text-warn">알아 두면 좋아요</b>{dish.tip}</div>
              </div>
            )}
            {spots.length > 0 && (
              <>
                <div className="mx-1 mt-5 mb-2.5 text-[13px] font-bold text-ink-2">여기서 먹어 볼 수 있어요<span className="ml-1 font-semibold text-muted">{spots.length}</span></div>
                <Card className="overflow-hidden">
                  {spots.map((p, i) => (
                    <a key={p.id} href={href('map', p.id)} className={cx('flex items-center gap-3 px-3.5 py-3', i > 0 && 'border-t border-line')}>
                      <div className="grid size-9 shrink-0 place-items-center rounded-[12px]" style={{ background: food.tint, color: food.color }}><food.icon className="size-[18px]" /></div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-bold">{p.name}</div>
                        <div className="truncate text-xs text-muted">{[cityById[p.cityId].name, p.price].filter(Boolean).join(', ')}</div>
                      </div>
                      <ChevronRight className="size-[18px] text-muted" />
                    </a>
                  ))}
                </Card>
              </>
            )}
          </div>
        </div>
        <div className={cx('grid gap-2 px-5 pt-3 pb-[max(20px,env(safe-area-inset-bottom))]', spots.length ? 'grid-cols-2' : 'grid-cols-1')}>
          {spots.length > 0 && <LinkButton href={href('map', spots[0].id)} external={false}><MapIcon />지도에서 보기</LinkButton>}
          <Button variant={eaten ? 'soft' : 'dark'} onClick={() => toggleEaten(dish.id, eaten)}><Check />{eaten ? '먹어 봤어요, 취소' : '먹어 봤어요'}</Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export function Food({ param }: { param?: string }) {
  const open = param ? dishById[param] : undefined
  const [country, setCountry] = useState<Country>(open?.country ?? '스페인')
  const [cityId, setCityId] = useState<CityId | 'all'>('all')
  const eaten = useEaten()

  const inCountry = dishes.filter((d) => d.country === country)
  const list = inCountry.filter((d) => cityId === 'all' || d.where.includes(cityId))
  const done = inCountry.filter((d) => eaten.has(d.id)).length
  const count = (c: Country) => dishes.filter((d) => d.country === c).length

  const pick = (c: Country) => {
    setCountry(c)
    setCityId('all')
  }

  return (
    <div className="mx-auto max-w-[1100px]">
      <ListTabs current="food" />
      <div className="lg:flex lg:items-center lg:gap-4">
        <div className="lg:w-[320px]">
          <Segmented value={country} onChange={pick} options={(['스페인', '포르투갈'] as Country[]).map((c) => ({ value: c, label: `${c} ${count(c)}` }))} />
        </div>
        <div className="no-scrollbar mt-3.5 flex gap-2 overflow-x-auto lg:mt-0">
          <Chip active={cityId === 'all'} onClick={() => setCityId('all')}>전체</Chip>
          {cities.filter((c) => c.country === country).map((c) => (
            <Chip key={c.id} active={cityId === c.id} activeText={c.on} onClick={() => setCityId(c.id)}>{c.name}</Chip>
          ))}
        </div>
      </div>

      <Card className="mt-3.5 flex items-center gap-3 px-4 py-3.5">
        <div>
          <div className="text-xs font-medium text-muted">먹어 본 음식</div>
          <div className="tnum text-[22px] font-extrabold">{done}<span className="text-[15px] font-semibold text-muted"> / {inCountry.length}</span></div>
        </div>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-sunken">
          <div className="h-full rounded-full bg-ok transition-[width]" style={{ width: `${(done / inCountry.length) * 100}%` }} />
        </div>
      </Card>

      {DISH_KINDS.map((kind) => {
        const items = list.filter((d) => d.kind === kind)
        if (!items.length) return null
        return (
          <section key={kind}>
            <div className="mx-1 mt-[22px] mb-2.5 text-[13px] font-bold text-ink-2">{kind}<span className="ml-1 font-semibold text-muted">{items.length}</span></div>
            <div className="grid gap-2.5 lg:grid-cols-2 xl:grid-cols-3">
              {items.map((d) => <DishCard key={d.id} dish={d} eaten={eaten.has(d.id)} />)}
            </div>
          </section>
        )
      })}

      {open && <DishSheet dish={open} eaten={eaten.has(open.id)} onClose={() => (location.hash = href('food'))} />}
    </div>
  )
}

