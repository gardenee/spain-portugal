import { ChevronLeft, List, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { cities, cityById } from '../data/cities'
import { usePlaceById, useAllPlaces } from '../lib/places'
import type { CityId } from '../data/types'
import { hasGoogleKey } from '../components/map/GoogleCanvas'
import { PlaceDetail, PlacePanel, type Filter } from '../components/map/PlacePanel'
import { TownDetail, TownPanel } from '../components/map/TownPanel'
import { townById, townPlaces, towns } from '../data/towns'
import { Chip } from '../components/ui'
import { cx } from '../components/meta'

const LeafletCanvas = lazy(() => import('../components/map/LeafletCanvas'))
const GoogleCanvas = lazy(() => import('../components/map/GoogleCanvas'))

function useOnline() {
  return useSyncExternalStore(
    (fn) => {
      window.addEventListener('online', fn)
      window.addEventListener('offline', fn)
      return () => {
        window.removeEventListener('online', fn)
        window.removeEventListener('offline', fn)
      }
    },
    () => navigator.onLine,
  )
}

const DESKTOP = '(min-width: 1024px)'
function useDesktop() {
  return useSyncExternalStore(
    (fn) => {
      const mq = window.matchMedia(DESKTOP)
      mq.addEventListener('change', fn)
      return () => mq.removeEventListener('change', fn)
    },
    () => window.matchMedia(DESKTOP).matches,
  )
}

export function MapPage({ param }: { param?: string }) {
  const places = useAllPlaces()
  const placeById = usePlaceById()
  const paramPlace = param ? placeById[param] : undefined
  const paramTown = param && townById[param] ? param : paramPlace?.townId
  const [cityId, setCityId] = useState<CityId>((paramPlace?.cityId ?? (param && param in cityById ? param : 'bcn')) as CityId)
  const [townId, setTownId] = useState<string | undefined>(paramTown)
  const [filter, setFilter] = useState<Filter>('all')
  const [selectedId, setSelectedId] = useState<string | undefined>(paramTown && !paramPlace?.townId ? undefined : paramPlace?.id)
  const online = useOnline()
  const [panelOpen, setPanelOpen] = useState(true)
  const desktop = useDesktop()

  const city = cityById[cityId]
  const cityPlaces = useMemo(() => places.filter((p) => p.cityId === cityId), [cityId, places])
  const cityTowns = towns.filter((t) => t.id.startsWith(`${cityId}-`))
  const town = townId ? townById[townId] : undefined
  const sights = useMemo(() => townPlaces.filter((p) => p.townId === townId), [townId])
  const selected = selectedId ? placeById[selectedId] : undefined
  const onMap = useMemo(
    () => town ? sights : cityPlaces.filter((p) => p.id === selectedId || p.category === 'stay' || (filter === 'all' ? p.category !== 'daytrip' : p.category === filter)),
    [town, sights, cityPlaces, filter, selectedId],
  )
  const view = useMemo(() => {
    if (selected && town) return { center: selected.latlng, zoom: 16 }
    if (town) {
      const lat = sights.reduce((t, p) => t + p.latlng[0], 0) / sights.length
      const lng = sights.reduce((t, p) => t + p.latlng[1], 0) / sights.length
      return { center: [lat, lng] as [number, number], zoom: town.zoom - 1 }
    }
    if (selected) return { center: selected.latlng, zoom: selected.category === 'daytrip' ? 11 : 15 }
    if (filter === 'daytrip') return { center: city.center, zoom: 8 }
    return { center: city.center, zoom: city.zoom }
  }, [selected, town, sights, filter, city])

  useEffect(() => {
    const onPop = () => !history.state?.mapDetail && setSelectedId(undefined)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const openDetail = (id: string) => {
    if (history.state?.mapDetail) history.replaceState({ mapDetail: true }, '')
    else history.pushState({ mapDetail: true }, '')
    setSelectedId(id)
    setPanelOpen(true)
  }
  const closeDetail = () => {
    if (history.state?.mapDetail) history.back()
    else setSelectedId(undefined)
  }
  const select = (id: string) => {
    if (townById[id]) {
      setTownId(id)
      closeDetail()
    } else openDetail(id)
  }
  const goCity = (id: CityId) => {
    setCityId(id)
    setTownId(undefined)
    setFilter('all')
    closeDetail()
  }
  const goTown = (id?: string) => {
    setTownId(id)
    closeDetail()
  }

  const stay = cityPlaces.find((p) => p.category === 'stay')
  const detail = selected && (selected.townId ? <TownDetail key={selected.id} place={selected} framed={desktop} /> : <PlaceDetail key={selected.id} place={selected} from={stay?.latlng ?? city.center} framed={desktop} />)
  const canvas = { places: onMap, selectedId, onSelect: select, center: view.center, zoom: view.zoom, panelOpen, detailOpen: !!selected && desktop }

  return (
    <div className="fixed inset-0 lg:left-[232px]">
      <Suspense fallback={<div className="absolute inset-0 bg-sunken" />}>
        {hasGoogleKey && online ? <GoogleCanvas {...canvas} fallback={<LeafletCanvas {...canvas} />} /> : <LeafletCanvas {...canvas} />}
      </Suspense>

      <div className={cx('absolute inset-x-0 top-0 z-[500] grid gap-2 pt-[max(12px,env(safe-area-inset-top))]', panelOpen ? (selected ? 'lg:left-[832px]' : 'lg:left-[456px]') : selected ? 'lg:left-[436px]' : 'lg:left-[60px]')}>
        <div className="scrollbar-none flex gap-2 overflow-x-auto px-4 pb-0.5">
          {cities.map((c) => (
            <Chip key={c.id} activeText={c.on} active={c.id === cityId} onClick={() => goCity(c.id)}>
              {c.name}
            </Chip>
          ))}
        </div>
        <div className="scrollbar-none flex gap-1.5 overflow-x-auto px-4 pb-1">
          <Chip active={!townId} onClick={() => goTown(undefined)} className="h-[30px] px-3 text-xs">시내</Chip>
          {cityTowns.map((t) => (
            <Chip key={t.id} active={townId === t.id} onClick={() => goTown(t.id)} className="h-[30px] px-3 text-xs">
              {placeById[t.id]?.name.replace(/ \(.*\)$/, '') ?? t.nameLocal}
            </Chip>
          ))}
        </div>
      </div>

      <button
        onClick={() => setPanelOpen(!panelOpen)}
        aria-label={panelOpen ? '목록 접기' : '목록 펴기'}
        className={cx(
          'absolute z-[600] hidden size-11 place-items-center rounded-full bg-surface text-ink-2 shadow-2 transition-[left] lg:grid',
          panelOpen ? (selected ? 'top-4 left-[784px]' : 'top-4 left-[408px]') : 'top-4 left-4',
        )}
      >
        {panelOpen ? <PanelLeftClose className="size-5" /> : <PanelLeftOpen className="size-5" />}
      </button>

      {desktop && detail && (
        <div className={cx('absolute top-4 bottom-4 z-[500] w-[360px] overflow-hidden rounded-[28px] bg-surface shadow-2', panelOpen ? 'left-[412px]' : 'left-[72px]')}>
          <div className="soft-scroll h-full overflow-y-auto">{detail}</div>
          <button onClick={closeDetail} aria-label="닫기" className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-white/95 text-ink shadow-1">
            <X className="size-[19px]" />
          </button>
        </div>
      )}

      <button
        onClick={() => setPanelOpen(!panelOpen)}
        className={cx(
          'absolute right-4 z-[600] inline-flex h-11 items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-semibold text-ink shadow-2 lg:hidden',
          panelOpen ? 'bottom-[calc(52vh+12px)]' : 'bottom-[calc(102px+env(safe-area-inset-bottom))]',
        )}
      >
        {panelOpen ? <X className="size-[18px]" /> : <List className="size-[18px]" />}
        {panelOpen ? '지도 크게' : '목록'}
      </button>

      <div className={cx(
        'absolute inset-x-0 bottom-0 z-[500] flex h-[52vh] flex-col rounded-t-[28px] bg-paper pt-2.5 pb-[calc(90px+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(34,30,25,.14)] transition-transform duration-300 lg:inset-x-auto lg:top-4 lg:bottom-4 lg:left-4 lg:h-auto lg:w-[380px] lg:rounded-[28px] lg:pt-0 lg:pb-0 lg:shadow-2',
        !panelOpen && 'translate-y-full lg:translate-y-0 lg:-translate-x-[calc(100%+24px)]',
      )}>
        <div className="mx-auto mb-2.5 h-[5px] w-10 shrink-0 rounded-full bg-line-strong lg:hidden" />
        <div className="relative min-h-0 flex-1">
          {town ? (
            <TownPanel townId={town.id} sights={sights} selected={selected?.townId ? selected : undefined} onSelect={openDetail} />
          ) : (
            <PlacePanel cityId={cityId} cityPlaces={cityPlaces} filter={filter} onFilter={setFilter} selected={selected} onSelect={select} />
          )}
          {!desktop && detail && (
            <div className="absolute inset-0 z-10 flex flex-col bg-paper">
              <div className="px-[18px] pb-2.5">
                <button onClick={closeDetail} className="inline-flex h-9 items-center gap-1 rounded-full bg-surface pr-3.5 pl-2 text-sm font-bold shadow-1">
                  <ChevronLeft className="size-[18px]" />목록
                </button>
              </div>
              <div className="soft-scroll min-h-0 flex-1 overflow-y-auto px-[18px] pb-4">
                <div className="overflow-hidden rounded-lg shadow-1">{detail}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
