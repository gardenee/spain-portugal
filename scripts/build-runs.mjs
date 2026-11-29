import { readFile, writeFile } from 'node:fs/promises'

const waypoints = JSON.parse(await readFile(new URL('./run-waypoints.json', import.meta.url)))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const rad = (d) => (d * Math.PI) / 180
const dist = ([a, b], [c, d]) => {
  const h = Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(d - b) / 2) ** 2
  return 6371000 * 2 * Math.asin(Math.sqrt(h))
}

function simplify(points, tolerance) {
  if (points.length < 3) return points
  const [first, last] = [points[0], points[points.length - 1]]
  let maxD = 0
  let idx = 0
  for (let i = 1; i < points.length - 1; i++) {
    const d = segDist(points[i], first, last)
    if (d > maxD) [maxD, idx] = [d, i]
  }
  if (maxD <= tolerance) return [first, last]
  return [...simplify(points.slice(0, idx + 1), tolerance).slice(0, -1), ...simplify(points.slice(idx), tolerance)]
}

function segDist(p, a, b) {
  const k = Math.cos(rad(a[0]))
  const [px, py, ax, ay, bx, by] = [p[1] * k, p[0], a[1] * k, a[0], b[1] * k, b[0]]
  const dx = bx - ax
  const dy = by - ay
  const t = dx || dy ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))) : 0
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy)) * 111320
}

function resample(path, step) {
  const out = [{ p: path[0], d: 0 }]
  let total = 0
  let next = step
  for (let i = 1; i < path.length; i++) {
    const seg = dist(path[i - 1], path[i])
    while (total + seg >= next) {
      const t = (next - total) / seg
      out.push({ p: [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * t, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * t], d: next })
      next += step
    }
    total += seg
  }
  out.push({ p: path[path.length - 1], d: total })
  return { samples: out, total }
}

const only = process.argv.slice(2)
const out = new URL('../src/data/runRoutes.json', import.meta.url)
const result = only.length ? JSON.parse(await readFile(out)) : {}
for (const id of Object.keys(result)) if (!waypoints[id]) delete result[id]
for (const [id, pts] of Object.entries(waypoints)) {
  if (only.length && !only.includes(id)) continue
  const coords = pts.map(([lat, lng]) => `${lng},${lat}`).join(';')
  const res = await fetch(`https://routing.openstreetmap.de/routed-foot/route/v1/foot/${coords}?overview=full&geometries=geojson`)
  const data = await res.json()
  if (data.code !== 'Ok') throw new Error(`${id}: ${data.code}`)
  const full = data.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng])
  const path = simplify(full, 6).map(([a, b]) => [+a.toFixed(5), +b.toFixed(5)])
  const { samples, total } = resample(full, Math.max(50, Math.round(data.routes[0].distance / 90)))
  const lats = samples.map((s) => s.p[0].toFixed(5)).join(',')
  const lngs = samples.map((s) => s.p[1].toFixed(5)).join(',')
  let raw
  for (let attempt = 0; attempt < 6 && !raw; attempt++) {
    const elev = await (await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${lats}&longitude=${lngs}`)).json()
    raw = elev.elevation
    if (!raw) await sleep(5000 * (attempt + 1))
  }
  if (!raw) throw new Error(`${id}: elevation failed`)
  const heights = raw.map((_, i) => {
    const win = raw.slice(Math.max(0, i - 2), i + 3)
    return win.reduce((a, b) => a + b, 0) / win.length
  })
  let ascent = 0
  let base = heights[0]
  for (const h of heights) {
    if (h - base >= 3) {
      ascent += h - base
      base = h
    } else if (h < base) base = h
  }
  result[id] = {
    distanceKm: +(total / 1000).toFixed(1),
    ascent: Math.round(ascent),
    path,
    profile: samples.map((s, i) => [+(s.d / 1000).toFixed(2), Math.round(heights[i])]),
  }
  console.log(id, result[id].distanceKm, 'km', result[id].ascent, 'm up', path.length, 'pts')
  await sleep(2500)
}
await writeFile(out, JSON.stringify(result))
