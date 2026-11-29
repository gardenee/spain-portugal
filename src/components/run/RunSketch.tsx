import type { RunCourse } from '../../data/runs'
import type { LatLng } from '../../data/types'
import { distKm, kmAlong, pointAt } from './geo'

const PAPER = '#F3EEE4'
const GREEN = '#2F8A5B'

const TILE = 256

const mercX = (lng: number) => ((lng + 180) / 360) * TILE
const mercY = (lat: number) => {
  const r = (lat * Math.PI) / 180
  return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * TILE
}

function Tiles({ x0, y0, s, width, height, clipId }: { x0: number; y0: number; s: number; width: number; height: number; clipId: string }) {
  const z = Math.max(1, Math.min(18, Math.ceil(Math.log2(s * 1.5))))
  const n = 2 ** z
  const tileSize = (TILE * s) / n
  const wx0 = x0 * (n / 1)
  const wy0 = y0 * (n / 1)
  const tx0 = Math.floor(wx0 / TILE)
  const ty0 = Math.floor(wy0 / TILE)
  const tx1 = Math.floor((wx0 + (width / s) * n) / TILE)
  const ty1 = Math.floor((wy0 + (height / s) * n) / TILE)
  const tiles: { x: number; y: number; tx: number; ty: number }[] = []
  for (let tx = tx0; tx <= tx1; tx++) for (let ty = ty0; ty <= ty1; ty++) tiles.push({ tx, ty, x: (tx * TILE - wx0) * (s / n), y: (ty * TILE - wy0) * (s / n) })
  return (
    <g clipPath={`url(#${clipId})`} className="run-map">
      {tiles.map((t) => (
        <image key={`${t.tx}-${t.ty}`} href={`https://tile.openstreetmap.org/${z}/${t.tx}/${t.ty}.png`} x={t.x} y={t.y} width={tileSize + 0.5} height={tileSize + 0.5} preserveAspectRatio="none" />
      ))}
    </g>
  )
}

export function RunSketch({ run, width = 360, detail = true }: { run: RunCourse; width?: number; detail?: boolean }) {
  const { path } = run
  const xs = path.map((p) => mercX(p[1]))
  const ys = path.map((p) => mercY(p[0]))
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const bw = maxX - minX || 1e-9
  const bh = maxY - minY || 1e-9
  const padX = detail ? 40 : 14
  const padY = detail ? 58 : 14
  const height = detail ? Math.round(Math.min(360, Math.max(210, ((width - 2 * padX) * bh) / bw + 2 * padY))) : Math.round(width * 0.8)
  const s = Math.min((width - 2 * padX) / bw, (height - 2 * padY) / bh)
  const ox = (width - bw * s) / 2
  const oy = (height - bh * s) / 2
  const f = ([lat, lng]: LatLng): [number, number] => [ox + (mercX(lng) - minX) * s, oy + (mercY(lat) - minY) * s]
  const originX = minX - ox / s
  const originY = minY - oy / s
  const clipId = `clip-${run.id}-${detail ? 'd' : 't'}`
  const pts = path.map(f)
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const [sx, sy] = pts[0]
  const [ex, ey] = pts[pts.length - 1]
  const finishNear = (p: LatLng) => distKm(p, path[path.length - 1]) < 0.15 && !run.loop
  const vps = [...run.viewpoints]
    .sort((a, b) => kmAlong(path, a.latlng) - kmAlong(path, b.latlng))
    .filter((v) => !finishNear(v.latlng))
    .map((v) => ({ ...v, xy: f(v.latlng) }))
  const kmMarks = Array.from({ length: Math.floor(run.distanceKm) }, (_, i) => i + 1)
    .filter((km) => km < run.distanceKm - 0.2)
    .map((km) => ({ km, xy: f(pointAt(path, km)) }))
    .filter(({ xy }) => vps.every((v) => Math.hypot(xy[0] - v.xy[0], xy[1] - v.xy[1]) > 20) && Math.hypot(xy[0] - sx, xy[1] - sy) > 18)
  const midLat = (path[0][0] + path[path.length - 1][0]) / 2
  const scaleBar = (s * TILE) / (40075 * Math.cos((midLat * Math.PI) / 180))

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="block h-auto w-full" role="img" aria-label={`${run.name} 약도`}>
      <defs>
        <clipPath id={clipId}><rect width={width} height={height} rx={detail ? 18 : 12} /></clipPath>
      </defs>
      <rect width={width} height={height} rx={detail ? 18 : 12} fill={PAPER} />
      <Tiles x0={originX} y0={originY} s={s} width={width} height={height} clipId={clipId} />
      <rect width={width} height={height} rx={detail ? 18 : 12} fill={PAPER} opacity={0.35} />
      <polyline points={line} fill="none" stroke="#fff" strokeWidth={detail ? 11 : 8} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={line} fill="none" stroke={GREEN} strokeWidth={detail ? 5 : 4} strokeLinecap="round" strokeLinejoin="round" />

      {detail &&
        kmMarks.map(({ km, xy: [x, y] }) => (
          <g key={km}>
            <circle cx={x} cy={y} r={7.5} fill="#fff" stroke={GREEN} strokeWidth={1.5} />
            <text x={x} y={y + 3.2} textAnchor="middle" fontSize={9} fontWeight={800} fill={GREEN}>{km}</text>
          </g>
        ))}

      {detail ? (
        <>
          <circle cx={sx} cy={sy} r={12} fill="#221E19" stroke="#fff" strokeWidth={3} />
          <text x={sx} y={sy + 3.3} textAnchor="middle" fontSize={8.5} fontWeight={800} fill="#fff">출발</text>
          {!run.loop && (
            <g transform={`translate(${ex},${ey})`}>
              <circle r={12} fill="#fff" stroke="#221E19" strokeWidth={3} />
              <path d="M-4,-5 v10 M-4,-5 h8 l-2,3 l2,3 h-8" fill="none" stroke="#221E19" strokeWidth={1.8} strokeLinejoin="round" />
            </g>
          )}
        </>
      ) : (
        <circle cx={sx} cy={sy} r={5} fill="#221E19" stroke="#fff" strokeWidth={2} />
      )}

      {detail &&
        vps.map((v, i) => {
          const [x, y] = v.xy
          const up = i % 2 === 0
          const ly = up ? y - 26 : y + 30
          const anchor = x > width - 70 ? 'end' : x < 70 ? 'start' : 'middle'
          return (
            <g key={v.name}>
              <line x1={x} y1={y} x2={x} y2={up ? ly + 4 : ly - 12} stroke="#C65A2E" strokeWidth={1.2} strokeDasharray="2 2" />
              <circle cx={x} cy={y} r={9.5} fill="#C65A2E" stroke="#fff" strokeWidth={2.5} />
              <text x={x} y={y + 3.6} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#fff">{i + 1}</text>
              <text x={x} y={ly} textAnchor={anchor} fontSize={11.5} fontWeight={700} fill="#4E463D" paintOrder="stroke" stroke={PAPER} strokeWidth={4}>{v.name}</text>
            </g>
          )
        })}

      {detail && (
        <>
          <g transform={`translate(${width - 24},24)`}>
            <circle r={12} fill="#fff" stroke="#D8CBB8" />
            <path d="M0,-7 L3.5,3 L0,1 L-3.5,3Z" fill="#221E19" />
          </g>
          <text x={width - 24} y={47} textAnchor="middle" fontSize={9} fontWeight={800} fill="#73695C">N</text>
          <text x={width - 12} y={height - 9} textAnchor="end" fontSize={8.5} fill="#73695C">© OpenStreetMap</text>
          <g transform={`translate(18,${height - 16})`}>
            <line x2={scaleBar} stroke="#4E463D" strokeWidth={2} />
            <line y1={-4} y2={4} stroke="#4E463D" strokeWidth={2} />
            <line x1={scaleBar} x2={scaleBar} y1={-4} y2={4} stroke="#4E463D" strokeWidth={2} />
            <text x={scaleBar / 2} y={-7} textAnchor="middle" fontSize={10} fontWeight={700} fill="#4E463D">1km</text>
          </g>
        </>
      )}
    </svg>
  )
}

export function ElevationProfile({ run, width = 340, height = 90 }: { run: RunCourse; width?: number; height?: number }) {
  const d = run.profile.map((p) => p[0])
  const h = run.profile.map((p) => p[1])
  const [mn, mx] = [Math.min(...h), Math.max(...h)]
  const span = Math.max(mx - mn, 20)
  const X = (v: number) => 10 + (v / d[d.length - 1]) * (width - 20)
  const Y = (v: number) => height - 14 - ((v - mn) / span) * (height - 34)
  const line = run.profile.map(([a, b]) => `${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="block w-full" aria-label="높낮이">
      <path d={`M${X(d[0])},${height - 14} L${line.replaceAll(' ', ' L')} L${X(d[d.length - 1])},${height - 14} Z`} fill="#E3F1E8" />
      <polyline points={line} fill="none" stroke={GREEN} strokeWidth={2} />
      <text x={10} y={12} fontSize={10} fill="#73695C">{mx}m</text>
      <text x={10} y={height - 2} fontSize={10} fill="#73695C">0km</text>
      <text x={width - 10} y={height - 2} textAnchor="end" fontSize={10} fill="#73695C">{d[d.length - 1].toFixed(1)}km</text>
    </svg>
  )
}
