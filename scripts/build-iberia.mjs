import { readFile, writeFile } from 'node:fs/promises'
import { feature } from 'topojson-client'

const topo = JSON.parse(await readFile(new URL('../node_modules/world-atlas/countries-50m.json', import.meta.url)))
const all = feature(topo, topo.objects.countries).features
const round = (ring) => ring.map(([x, y]) => [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000])

function mainland(id) {
  const g = all.find((f) => f.id === id).geometry
  const polys = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates)
    .filter((poly) => poly[0].some(([x, y]) => x > -10.5 && y > 35.5))
    .map((poly) => poly.map(round))
  return { type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: polys } }
}

const out = { es: mainland('724'), pt: mainland('620') }
await writeFile(new URL('../src/data/iberia.json', import.meta.url), JSON.stringify(out))
console.log('ok')
