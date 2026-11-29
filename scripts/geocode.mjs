// 사용: node scripts/geocode.mjs input.json output.json
// input: [{ id, nameLocal, address, city, near: [lat, lng], maxKm }] → output: { id: [lat, lng] }
// OpenStreetMap Nominatim, 1초에 1번 요청 (사용 정책)
import { readFile, writeFile } from 'node:fs/promises'

const [input, output] = process.argv.slice(2)
const items = JSON.parse(await readFile(input))
let result = {}
try {
  result = JSON.parse(await readFile(output))
} catch {}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function search(q) {
  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`, {
    headers: { 'User-Agent': 'honeymoon-travel-hub/0.1 (personal trip planner)' },
  })
  const data = await res.json()
  await sleep(1100)
  return data[0] ? [+(+data[0].lat).toFixed(5), +(+data[0].lon).toFixed(5)] : null
}

const rad = (d) => (d * Math.PI) / 180
const km = ([a, b], [c, d]) => 12742 * Math.asin(Math.sqrt(Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(d - b) / 2) ** 2))
const ok = (hit, it) => hit && (!it.near || km(hit, it.near) <= (it.maxKm ?? 15))

for (const it of items) {
  if (result[it.id]) continue
  let hit = await search(it.address)
  if (!ok(hit, it)) hit = await search(`${it.nameLocal}, ${it.city}`)
  if (!ok(hit, it)) hit = null
  if (hit) result[it.id] = hit
  console.log(it.id, hit ?? 'NOT FOUND')
}
await writeFile(output, JSON.stringify(result, null, 1))
