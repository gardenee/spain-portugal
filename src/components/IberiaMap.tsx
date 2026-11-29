import { geoMercator, geoPath, type GeoProjection } from 'd3-geo'
import type { Feature, MultiPolygon } from 'geojson'
import { useMemo } from 'react'
import { cities, cityById, nights, ROUTE } from '../data/cities'
import iberia from '../data/iberia.json'
import type { City, CityId } from '../data/types'

const ES = iberia.es as Feature<MultiPolygon>
const PT = iberia.pt as Feature<MultiPolygon>
const BOTH = { type: 'FeatureCollection' as const, features: [ES, PT] }

function Sticker({ features, projection, fills, outline = 12 }: { features: Feature<MultiPolygon>[]; projection: GeoProjection; fills: string[]; outline?: number }) {
  const path = geoPath(projection)
  return (
    <g className="land">
      {features.map((f, i) => (
        <path key={`o${i}`} d={path(f) ?? ''} fill="#fff" stroke="#fff" strokeWidth={outline} strokeLinejoin="round" />
      ))}
      {features.map((f, i) => (
        <path key={`f${i}`} d={path(f) ?? ''} fill={fills[i]} stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />
      ))}
    </g>
  )
}

const ll = (c: City): [number, number] => [c.center[1], c.center[0]]

export function RouteMap({ current, onSelect }: { current?: CityId; onSelect?: (id: CityId) => void }) {
  const projection = useMemo(() => geoMercator().fitExtent([[118, 24], [610, 496]], BOTH), [])
  const p = (id: CityId) => projection(ll(cityById[id])) as [number, number]

  return (
    <svg viewBox="0 0 640 520" className="block h-auto w-full" role="img" aria-label="스페인과 포르투갈 여행 경로">
      <Sticker features={[ES, PT]} projection={projection} fills={['var(--land-es)', 'var(--land-pt)']} />
      {ROUTE.map((leg) => {
        const [x1, y1] = p(leg.from)
        const [x2, y2] = p(leg.to)
        const train = leg.mode === 'train'
        const k = train ? 0 : 0.28
        const cx = (x1 + x2) / 2 + (y2 - y1) * k
        const cy = (y1 + y2) / 2 - (x2 - x1) * k
        const ax = 0.25 * x1 + 0.5 * cx + 0.25 * x2
        const ay = 0.25 * y1 + 0.5 * cy + 0.25 * y2
        const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
        const color = train ? 'var(--color-ink)' : 'var(--color-terra-500)'
        return (
          <g key={leg.from + leg.to} opacity={leg.faded ? 0.35 : 1}>
            {train ? (
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={3} strokeLinecap="round" />
            ) : (
              <path d={`M${x1},${y1} Q${cx},${cy} ${x2},${y2}`} fill="none" stroke={color} strokeWidth={2.5} strokeDasharray="6 7" strokeLinecap="round" />
            )}
            <path d="M-7,-6.5 L8,0 L-7,6.5 Z" transform={`translate(${ax},${ay}) rotate(${angle})`} fill={color} stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
          </g>
        )
      })}
      {cities.map((c) => {
        const [x, y] = p(c.id)
        return (
          <g key={c.id} transform={`translate(${x},${y})`} onClick={() => onSelect?.(c.id)} className={onSelect ? 'cursor-pointer' : undefined}>
            {current === c.id && <circle r={11} fill={c.color} className="pulse" />}
            <circle r={11} fill="#fff" stroke={c.color} strokeWidth={3.5} />
            <circle r={4.5} fill={c.color} />
            <text x={c.label.dx} y={c.label.dy} textAnchor={c.label.anchor} fill={c.fg} fontFamily="Fraunces, serif" fontStyle="italic" fontWeight={600} fontSize={24}>{c.nameLocal}</text>
            <text x={c.label.dx} y={c.label.dy + 20} textAnchor={c.label.anchor} fill="var(--color-ink-2)" fontWeight={600} fontSize={15}>{nights(c)}박</text>
          </g>
        )
      })}
    </svg>
  )
}

export function CityStamp({ city, className }: { city: City; className?: string }) {
  const land = city.country === '포르투갈' ? PT : ES
  const projection = useMemo(() => geoMercator().fitExtent([[10, 8], [190, 142]], land), [land])
  const [x, y] = projection(ll(city)) as [number, number]
  return (
    <svg viewBox="0 0 200 150" className={className} aria-hidden>
      <Sticker features={[land]} projection={projection} fills={[city.bg]} outline={10} />
      <circle cx={x} cy={y} r={15} fill={city.color} opacity={0.18} />
      <circle cx={x} cy={y} r={7} fill={city.color} stroke="#fff" strokeWidth={2.5} />
    </svg>
  )
}
