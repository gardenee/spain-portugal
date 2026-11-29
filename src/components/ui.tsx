import { ChevronRight, type LucideIcon } from 'lucide-react'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import type { BookingStatus, City } from '../data/types'
import { cx, STATUS } from './meta'

export function Card({ children, className, ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx('rounded-lg bg-surface shadow-1', className)} {...rest}>
      {children}
    </div>
  )
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx('inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-bold whitespace-nowrap [&_svg]:size-[13px]', className)}>{children}</span>
}

export function StatusBadge({ status }: { status: BookingStatus }) {
  return <Badge className={STATUS[status].badge}>{STATUS[status].label}</Badge>
}

type Variant = 'primary' | 'dark' | 'soft' | 'outline' | 'tint' | 'ghost'
const VARIANT: Record<Variant, string> = {
  primary: 'bg-terra-500 text-white shadow-[0_6px_16px_rgba(198,90,46,.28)]',
  dark: 'bg-ink text-white',
  soft: 'bg-sunken text-ink',
  outline: 'bg-surface text-ink-2 shadow-[inset_0_0_0_1.5px_var(--stroke)]',
  tint: 'bg-terra-50 text-terra-600',
  ghost: 'text-ink-2',
}

function btnClass(variant: Variant, size: 'md' | 'sm', className?: string) {
  return cx(
    'inline-flex items-center justify-center gap-1.5 rounded-full font-semibold whitespace-nowrap transition active:scale-[.97]',
    size === 'md' ? 'h-11 px-[18px] text-sm [&_svg]:size-[18px]' : 'h-[34px] px-[13px] text-[13px] [&_svg]:size-[15px]',
    VARIANT[variant],
    className,
  )
}

export function Button({ variant = 'outline', size = 'md', className, ...rest }: { variant?: Variant; size?: 'md' | 'sm' } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={btnClass(variant, size, className)} {...rest} />
}

export function LinkButton({ variant = 'outline', size = 'md', className, external = true, ...rest }: { variant?: Variant; size?: 'md' | 'sm'; external?: boolean } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={btnClass(variant, size, className)} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} {...rest} />
}

export function Chip({ active, onClick, children, activeText, className }: { active?: boolean; onClick?: () => void; children: ReactNode; activeText?: string; className?: string }) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold whitespace-nowrap transition [&_svg]:size-[15px]',
        active ? 'bg-ink text-white' : 'bg-surface text-ink-2 shadow-[inset_0_0_0_1.5px_var(--stroke)]',
        className,
      )}
      style={active && activeText ? { color: activeText } : undefined}
    >
      {children}
    </button>
  )
}

export function CityMark({ city, size = 44 }: { city: City; size?: number }) {
  return (
    <div
      className="grid shrink-0 place-items-center rounded-md font-serif font-semibold italic"
      style={{ width: size, height: size, background: city.bg, color: city.fg, fontSize: size * 0.45 }}
    >
      {city.nameLocal[0]}
    </div>
  )
}

export function SectionTitle({ children, href, linkLabel }: { children: ReactNode; href?: string; linkLabel?: string }) {
  return (
    <div className="mx-1 mt-7 mb-3 flex items-baseline justify-between">
      <h2 className="text-[17px] font-bold">{children}</h2>
      {href && (
        <a href={href} className="flex items-center gap-0.5 text-[13px] font-semibold text-ink-2">
          {linkLabel}
          <ChevronRight className="size-[15px]" />
        </a>
      )}
    </div>
  )
}

export function IconTile({ icon: Icon, className, size = 46 }: { icon: LucideIcon; className?: string; size?: number }) {
  return (
    <div className={cx('grid shrink-0 place-items-center rounded-md', className)} style={{ width: size, height: size }}>
      <Icon className="size-5" />
    </div>
  )
}

export function PageTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mx-1 mt-1 mb-3 flex items-center justify-between gap-3">
      <h1 className="text-2xl font-extrabold tracking-[-0.03em]">{children}</h1>
      {right}
    </div>
  )
}

export function ListTabs({ current, right }: { current: 'todos' | 'food' | 'tips'; right?: ReactNode }) {
  const tabs = [
    { page: 'todos', label: '할 일' },
    { page: 'food', label: '음식' },
    { page: 'tips', label: '팁' },
  ] as const
  return (
    <div className="mx-1 mt-1 mb-3 flex items-center justify-between gap-3">
      <div className="flex items-baseline gap-4">
        {tabs.map((t) => (
          <a key={t.page} href={`#/${t.page}`} className={cx('text-2xl font-extrabold tracking-[-0.03em]', t.page === current ? 'text-ink' : 'text-muted')}>{t.label}</a>
        ))}
      </div>
      {right}
    </div>
  )
}
