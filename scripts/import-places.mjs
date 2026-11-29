// 사용: node scripts/import-places.mjs <city> <조사결과.json>
// 조사 결과(JSON 배열)를 좌표로 바꿔 src/data/guidePlaces.json 에 합쳐요. 같은 id는 덮어써요.
import { execFileSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'

const CENTER = { bcn: [41.3874, 2.1686], mad: [40.4168, -3.7038], opo: [41.1496, -8.611], lis: [38.7223, -9.1393], agp: [36.7213, -4.4214] }
const CITY = { bcn: 'Barcelona', mad: 'Madrid', opo: 'Porto', lis: 'Lisboa', agp: 'Málaga' }
const [cityId, file] = process.argv.slice(2)
const items = JSON.parse(await readFile(file))
const out = new URL('../src/data/guidePlaces.json', import.meta.url)
const cache = new URL(`./geocode-${cityId}.json`, import.meta.url)

const query = items.map((p) => ({ id: p.id, nameLocal: p.nameLocal, address: p.address, city: CITY[cityId], near: CENTER[cityId], maxKm: 12 }))
const tmp = new URL(`./.geo-input-${cityId}.json`, import.meta.url)
await writeFile(tmp, JSON.stringify(query))
execFileSync('node', [new URL('./geocode.mjs', import.meta.url).pathname, tmp.pathname, cache.pathname], { stdio: 'inherit' })
const coords = JSON.parse(await readFile(cache))

let all = []
try {
  all = JSON.parse(await readFile(out))
} catch {}
const byId = new Map(all.map((p) => [p.id, p]))
const missing = []
for (const p of items) {
  const latlng = coords[p.id]
  if (!latlng) {
    missing.push(p.id)
    continue
  }
  byId.set(p.id, {
    id: p.id, cityId, category: p.category, kind: p.kind || undefined, name: p.name, nameLocal: p.nameLocal, latlng,
    address: p.address, note: p.note || undefined, closed: p.closed || undefined, price: p.price || undefined,
    mustTry: p.mustTry || undefined, reserve: p.reserve || undefined, dishes: p.dishes?.length ? p.dishes : undefined,
  })
}
await writeFile(out, JSON.stringify([...byId.values()], null, 1))
console.log(`${cityId}: ${items.length - missing.length} added, missing: ${missing.join(', ') || 'none'}`)
