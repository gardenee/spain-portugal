import { CalendarDays, Footprints, House, ListChecks, Map, Lightbulb, ReceiptText, Utensils, Wallet, type LucideIcon } from 'lucide-react'
import { lazy, Suspense, useEffect } from 'react'
import { cx } from './components/meta'
import { href, useRoute, type Page } from './lib/router'
import { getBookings } from './lib/bookings'
import { useEntries, useSyncStatus } from './lib/store'
import { useTodos } from './lib/todo'
import { Home } from './pages/Home'
import { Toast } from './components/Toast'

const Bookings = lazy(() => import('./pages/Bookings').then((m) => ({ default: m.Bookings })))
const Days = lazy(() => import('./pages/Days').then((m) => ({ default: m.Days })))
const MapPage = lazy(() => import('./pages/MapPage').then((m) => ({ default: m.MapPage })))
const Todos = lazy(() => import('./pages/Todos').then((m) => ({ default: m.Todos })))
const Money = lazy(() => import('./pages/Money').then((m) => ({ default: m.Money })))
const Run = lazy(() => import('./pages/Run').then((m) => ({ default: m.Run })))
const Food = lazy(() => import('./pages/Food').then((m) => ({ default: m.Food })))
const Tips = lazy(() => import('./pages/Tips').then((m) => ({ default: m.Tips })))

const TABS: { page: Page; label: string; icon: LucideIcon }[] = [
  { page: 'home', label: '홈', icon: House },
  { page: 'days', label: '일정', icon: CalendarDays },
  { page: 'bookings', label: '예약', icon: Wallet },
  { page: 'todos', label: '할 일', icon: ListChecks },
  { page: 'map', label: '지도', icon: Map },
  { page: 'money', label: '가계부', icon: ReceiptText },
]

const SYNC_LABEL = {
  synced: '둘 다 같은 내용을 보고 있어요',
  syncing: '맞추는 중이에요',
  offline: '오프라인이에요, 연결되면 맞출게요',
  local: '이 기기에만 저장 중이에요',
}

function Sidebar({ page }: { page: Page }) {
  const todos = useTodos()
  const sync = useSyncStatus()
  const counts: Partial<Record<Page, number>> = {
    bookings: getBookings().filter((b) => b.status === 'todo').length,
    todos: todos.filter((t) => ['open', 'urgent', 'overdue'].includes(t.status)).length,
  }
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-[232px] flex-col gap-1 border-r border-line bg-paper px-[18px] py-7 lg:flex">
      <a href={href('home')} className="px-2.5 pb-[22px] font-serif text-2xl leading-[1.05] font-medium tracking-[-0.02em]">
        Spain <em className="text-terra-500">&amp;</em>
        <br />
        Portugal
      </a>
      {[...TABS, { page: 'run' as Page, label: '러닝', icon: Footprints }, { page: 'food' as Page, label: '음식', icon: Utensils }, { page: 'tips' as Page, label: '팁', icon: Lightbulb }].map(({ page: p, label, icon: Icon }) => (
        <a key={p} href={href(p)} className={cx('flex h-11 items-center gap-3 rounded-[12px] px-3 text-[15px] font-semibold', p === page ? 'bg-surface text-ink shadow-1' : 'text-ink-2')}>
          <Icon className="size-5" />
          {label}
          {!!counts[p] && <span className="ml-auto rounded-full bg-sunken px-2 py-0.5 text-xs font-bold">{counts[p]}</span>}
        </a>
      ))}
      <div className="mt-auto flex items-center gap-2 px-3 text-xs text-ink-2">
        <i className={cx('size-2 rounded-full', sync === 'synced' ? 'bg-ok' : sync === 'offline' ? 'bg-danger' : 'bg-warn')} />
        {SYNC_LABEL[sync]}
      </div>
    </aside>
  )
}

function TabBar({ page }: { page: Page }) {
  return (
    <nav className="fixed inset-x-4 bottom-[max(10px,env(safe-area-inset-bottom))] z-[1000] flex justify-around rounded-[24px] bg-white px-1.5 py-2.5 shadow-2 lg:hidden">
      {TABS.map(({ page: p, label, icon: Icon }) => (
        <a key={p} href={href(p)} className={cx('flex flex-1 flex-col items-center gap-1 text-[11px] font-semibold', p === (page === 'run' ? 'map' : (page === 'food' || page === 'tips') ? 'todos' : page) ? 'text-ink' : 'text-muted')}>
          <Icon className="size-[22px]" strokeWidth={p === (page === 'run' ? 'map' : (page === 'food' || page === 'tips') ? 'todos' : page) ? 2.3 : 1.9} />
          {label}
        </a>
      ))}
    </nav>
  )
}

export default function App() {
  const { page, param } = useRoute()
  useEntries('booking')
  useEntries('hidden')

  useEffect(() => {
    if (page !== 'days' && page !== 'bookings') window.scrollTo({ top: 0 })
  }, [page])

  return (
    <>
      <Sidebar page={page} />
      <Suspense fallback={null}>
        {page === 'map' ? (
          <MapPage key={param} param={param} />
        ) : (
          <main className="px-4 pt-[max(16px,env(safe-area-inset-top))] pb-32 lg:ml-[232px] lg:px-8 lg:pt-7 lg:pb-12">
          {page === 'home' && <Home />}
          {page === 'days' && <Days key={param} param={param} />}
          {page === 'bookings' && <Bookings param={param} />}
          {page === 'todos' && <Todos />}
          {page === 'money' && <Money />}
          {page === 'run' && <Run key={param} param={param} />}
          {page === 'food' && <Food param={param} />}
          {page === 'tips' && <Tips />}
        </main>
        )}
      </Suspense>
      <TabBar page={page} />
      <Toast />
    </>
  )
}
