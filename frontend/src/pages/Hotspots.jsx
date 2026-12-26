import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import { useStore } from '../services/store'
import { sampleHotspots } from '../services/sample'
import { Page, COLORS } from '../components/ui'
export default function Hotspots() {
  const { sample } = useStore()
  const spots = sample ? sampleHotspots : [] // Placeholder: needs GET /api/hotspots
  return <Page title="Hotspot map">
    {!spots.length && <p>No hotspots: the backend has no hotspot endpoint and uploaded videos carry no coordinates.</p>}
    <MapContainer center={[22.5, 79]} zoom={5} className="isolate h-[65vh] rounded-xl">
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
      {spots.map(s => <CircleMarker key={s.name} center={[s.lat, s.lng]} radius={8 + s.count} color={COLORS[s.severity]}><Popup>{s.name}: {s.severity}, {s.count} incidents</Popup></CircleMarker>)}
    </MapContainer>
  </Page>
}
