// 사용: node scripts/build-walk.mjs <산책코스.json>
// 들를 곳 좌표를 도보 경로로 이어서 src/data/guidePlaces.json 에 넣어요. 같은 id는 덮어써요.
import { readFile, writeFile } from 'node:fs/promises'

const walk = JSON.parse(await readFile(process.argv[2]))
const out = new URL('../src/data/guidePlaces.json', import.meta.url)

const rad = (d) => (d * Math.PI) / 180
const dist = ([a, b], [c, d]) => {
  const h = Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(d - b) / 2) ** 2
  return 6371000 * 2 * Math.asin(Math.sqrt(h))
}

const coords = walk.stops.map((s) => `${s.latlng[1]},${s.latlng[0]}`).join(';')
const res = await fetch(`https://routing.openstreetmap.de/routed-foot/route/v1/foot/${coords}?overview=full&geometries=geojson`)
const route = (await res.json()).routes[0]
const path = []
for (const [lng, lat] of route.geometry.coordinates) {
  const p = [+lat.toFixed(5), +lng.toFixed(5)]
  if (!path.length || dist(path[path.length - 1], p) > 8) path.push(p)
}

const all = JSON.parse(await readFile(out))
const place = {
  id: walk.id, cityId: walk.cityId, category: 'sight', kind: walk.kind, name: walk.name, nameLocal: walk.nameLocal, latlng: walk.stops[0].latlng, note: walk.note,
  path, distanceKm: +(route.distance / 1000).toFixed(1),
  stops: walk.stops.map(({ name, nameLocal, note }) => ({ name, nameLocal, note })),
}
await writeFile(out, JSON.stringify([...all.filter((p) => p.id !== walk.id), place], null, 1))
console.log(`${walk.id}: ${place.distanceKm}km, ${path.length} points`)
