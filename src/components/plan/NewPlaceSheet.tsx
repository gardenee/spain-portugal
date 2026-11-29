import { CalendarX, ImageIcon, Loader2, MapPin, Search, Star, Wallet } from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { usePlacePhoto } from '../../lib/gphoto'
import { cityById } from '../../data/cities'
import type { CityId, LatLng, Place, PlaceCategory } from '../../data/types'
import { autocomplete, findLocation, hasPlacesApi, newSessionToken, placeDetails, type GooglePlace, type Suggestion } from '../../lib/google'
import { deletePlace, distanceKm, savePlace } from '../../lib/places'
import { showToast } from '../../lib/toast'
import { CATEGORY, cx } from '../meta'
import { Field, inputClass, Segmented, Sheet } from '../Sheet'
import { Button, Chip } from '../ui'

const LocationPicker = lazy(() => import('./LocationPicker'))
const CATEGORIES: PlaceCategory[] = ['sight', 'food', 'daytrip', 'etc']

interface Draft {
  name: string
  nameLocal?: string
  category: PlaceCategory
  latlng?: LatLng
  address?: string
  closed?: string
  price?: string
  note?: string
  mustTry?: string
}

function CategoryChips({ value, onChange }: { value: PlaceCategory; onChange: (c: PlaceCategory) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {CATEGORIES.map((c) => <Chip key={c} active={value === c} onClick={() => onChange(c)} className="h-8 px-3 text-[12.5px]">{CATEGORY[c].label}</Chip>)}
    </div>
  )
}

const Label = ({ children }: { children: string }) => <div className="mx-0.5 -mb-1 text-xs font-bold text-muted">{children}</div>

function GoogleSearch({ cityId, onPick }: { cityId: CityId; onPick: (g: GooglePlace) => void }) {
  const city = cityById[cityId]
  const [query, setQuery] = useState('')
  const [list, setList] = useState<Suggestion[]>([])
  const [loading, setLoading] = useState(false)
  const token = useRef(newSessionToken())

  useEffect(() => {
    if (query.trim().length < 2) return
    const t = setTimeout(() => {
      setLoading(true)
      autocomplete(query, city.center, token.current).then(setList).catch(() => setList([])).finally(() => setLoading(false))
    }, 300)
    return () => clearTimeout(t)
  }, [query, city.center])

  const pick = async (s: Suggestion) => {
    setLoading(true)
    try {
      onPick(await placeDetails(s.placeId, token.current))
      token.current = newSessionToken()
      setList([])
    } catch {
      showToast('장소 정보를 못 불러왔어요')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <label className="flex h-[46px] items-center gap-2.5 rounded-[14px] bg-surface px-3.5 shadow-[inset_0_0_0_1.5px_var(--stroke)]">
        <Search className="size-[19px] shrink-0 text-ink-2" />
        <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`${city.name}에서 구글 검색`} className="min-w-0 flex-1 bg-transparent text-[15px] font-semibold outline-none placeholder:font-normal placeholder:text-muted" />
        {loading && <Loader2 className="size-4 animate-spin text-muted" />}
      </label>
      {query.trim().length >= 2 && list.length > 0 && (
        <div className="-mt-1">
          {list.map((s) => (
            <button key={s.placeId} onClick={() => pick(s)} className="flex w-full items-center gap-3 border-b border-line py-2.5 text-left last:border-0">
              <div className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-sunken text-ink-2"><MapPin className="size-[18px]" /></div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold">{s.main}</div>
                <div className="truncate text-xs text-muted">{s.secondary}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </>
  )
}

function Picked({ draft, cityId, rating }: { draft: Draft; cityId: CityId; rating?: number }) {
  const stay = cityById[cityId]
  const photo = usePlacePhoto(useMemo(() => ({ id: `g:`, cityId, category: draft.category, name: draft.name, nameLocal: draft.nameLocal, address: draft.address, latlng: draft.latlng! }) as Place, [cityId, draft.nameLocal, draft.address, draft.latlng, draft.name, draft.category]))
  const km = draft.latlng ? distanceKm(stay.center, draft.latlng) : undefined
  const facts = [
    { icon: CalendarX, label: '휴무', value: draft.closed },
    { icon: Wallet, label: '가격', value: draft.price },
    { icon: Star, label: '평점', value: rating ? `구글 ${rating}` : undefined },
  ].filter((f) => f.value)
  return (
    <div className="rounded-lg bg-surface p-3 shadow-1">
      <div className="flex gap-3">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-sunken text-muted">{photo ? <img src={photo.uri} alt="" className="size-full object-cover" /> : <ImageIcon className="size-5" />}</div>
        <div className="min-w-0">
          <div className="text-base font-extrabold">{draft.nameLocal}</div>
          <div className="mt-0.5 text-xs text-muted">{draft.address}</div>
          {km !== undefined && <div className="mt-0.5 text-xs text-muted">시내 중심에서 {km.toFixed(1)}km</div>}
        </div>
      </div>
      {facts.length > 0 && (
        <div className="mt-2.5 grid gap-1 rounded-md bg-sunken px-3 py-2 text-[13px]">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-2"><Icon className="size-3.5 text-muted" /><span className="w-8 text-muted">{label}</span><b className="font-semibold text-ink-2">{value}</b></div>
          ))}
        </div>
      )}
    </div>
  )
}

export function NewPlaceSheet({
  cityId, initial, submitLabel = '추가', onSaved, onClose,
}: {
  cityId: CityId
  initial?: Place
  submitLabel?: string
  onSaved?: (p: Place) => void
  onClose: () => void
}) {
  const city = cityById[cityId]
  const [mode, setMode] = useState<'google' | 'manual'>(initial || !hasPlacesApi ? 'manual' : 'google')
  const [draft, setDraft] = useState<Draft>(() => initial ? { ...initial } : { name: '', category: 'sight' })
  const [picked, setPicked] = useState<{ rating?: number } | null>(null)
  const [address, setAddress] = useState(initial?.address ?? '')
  const [finding, setFinding] = useState(false)
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }))

  const onGoogle = (g: GooglePlace) => {
    setDraft({ name: g.name, nameLocal: g.name, category: g.category, latlng: g.latlng, address: g.address, closed: g.closed, price: g.price })
    setPicked({ rating: g.rating })
  }

  const find = async () => {
    if (!address.trim()) return
    setFinding(true)
    const hit = await findLocation(`${address}, ${city.nameLocal}`, city.center).catch(() => null)
    setFinding(false)
    if (hit) set({ latlng: hit.latlng, address: hit.address ?? address })
    else showToast('주소를 못 찾았어요. 지도를 눌러 핀을 꽂아 주세요')
  }

  const ready = draft.name.trim() && draft.latlng && (mode === 'manual' || picked)
  const submit = () => {
    if (!ready) return
    const place = savePlace({
      ...(initial ?? {}), id: initial?.id, cityId, category: draft.category, name: draft.name.trim(), nameLocal: draft.nameLocal, latlng: draft.latlng!,
      address: draft.address || undefined, closed: draft.closed || undefined, price: draft.price || undefined, note: draft.note || undefined, mustTry: draft.mustTry || undefined,
    })
    onSaved?.(place)
    onClose()
  }

  const footer = (
    <>
      <Button onClick={onClose}>취소</Button>
      <Button variant="dark" disabled={!ready} onClick={submit} className="disabled:opacity-40">{submitLabel}</Button>
    </>
  )

  return (
    <Sheet
      title={initial ? '장소 수정' : '새 장소 추가'}
      onClose={onClose}
      footer={footer}
      onDelete={initial ? () => { deletePlace(initial.id); showToast(`${initial.name}을(를) 지웠어요`); onClose() } : undefined}
    >
      {!initial && hasPlacesApi && (
        <Segmented value={mode} onChange={(m) => { setMode(m); setPicked(null) }} options={[{ value: 'google', label: '구글에서 찾기' }, { value: 'manual', label: '직접 입력' }]} />
      )}

      {mode === 'google' && !picked && <GoogleSearch cityId={cityId} onPick={onGoogle} />}

      {mode === 'google' && picked && (
        <>
          <Picked draft={draft} cityId={cityId} rating={picked.rating} />
          <button onClick={() => setPicked(null)} className="-mt-1 justify-self-start px-1 text-xs font-semibold text-ink-2 underline underline-offset-2">다시 검색</button>
        </>
      )}

      {(mode === 'manual' || picked) && (
        <>
          <Field label="이름"><input value={draft.name} onChange={(e) => set({ name: e.target.value })} placeholder="예: 동네 빵집" className={inputClass} /></Field>
          <Label>분류</Label>
          <CategoryChips value={draft.category} onChange={(category) => set({ category })} />
        </>
      )}

      {mode === 'manual' && (
        <>
          <Label>위치</Label>
          {hasPlacesApi && (
            <div className="flex gap-2">
              <label className="flex h-[42px] min-w-0 flex-1 items-center gap-2 rounded-[14px] bg-surface px-3.5 shadow-[inset_0_0_0_1.5px_var(--stroke)]">
                <Search className="size-[17px] shrink-0 text-ink-2" />
                <input value={address} onChange={(e) => setAddress(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && find()} placeholder="주소나 이름으로 찾기" className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none placeholder:font-normal placeholder:text-muted" />
              </label>
              <Button size="sm" className="h-[42px]" onClick={find}>{finding ? <Loader2 className="animate-spin" /> : '찾기'}</Button>
            </div>
          )}
          <div className="relative h-[170px] overflow-hidden rounded-md bg-sunken">
            <Suspense fallback={null}>
              <LocationPicker value={draft.latlng} center={city.center} category={draft.category} onChange={(latlng) => set({ latlng })} />
            </Suspense>
            <span className={cx('pointer-events-none absolute top-2.5 left-2.5 z-[500] rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold shadow-1')}>
              {draft.latlng ? '지도를 눌러 핀을 옮겨요' : '지도를 눌러 위치를 정해요'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="휴무"><input value={draft.closed ?? ''} onChange={(e) => set({ closed: e.target.value })} placeholder="예: 월요일 휴무" className={inputClass} /></Field>
            <Field label="가격"><input value={draft.price ?? ''} onChange={(e) => set({ price: e.target.value })} placeholder="예: 1인 15유로" className={inputClass} /></Field>
          </div>
        </>
      )}

      {(mode === 'manual' || picked) && draft.category === 'food' && (
        <Field label="추천 메뉴"><input value={draft.mustTry ?? ''} onChange={(e) => set({ mustTry: e.target.value })} placeholder="예: 빠에야, 크레마 카탈라나" className={inputClass} /></Field>
      )}
      {(mode === 'manual' || picked) && (
        <Field label="메모"><input value={draft.note ?? ''} onChange={(e) => set({ note: e.target.value })} placeholder="기억할 것" className={inputClass} /></Field>
      )}
    </Sheet>
  )
}
