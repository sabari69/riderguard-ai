import { useStore } from '../services/store'
import { Page, Card, Stats, Risk, Trend, Table } from '../components/ui'
export default function Dashboard() {
  const { done, incidents } = useStore()
  const n = l => incidents.filter(i => i.level === l).length
  return <Page title="Dashboard">
    <p className="text-sm text-slate-400">Totals cover videos analysed from this browser.</p>
    <Stats items={[['Videos analysed', done.length], ['Vehicles detected', done.reduce((s, v) => s + v.result.vehicles, 0)], ['Near-misses', incidents.length], ['High risk', n('High'), '#fb923c'], ['Critical', n('Critical'), '#ef4444']]} />
    <div className="grid gap-4 lg:grid-cols-2"><Risk incidents={incidents} /><Trend incidents={incidents} /></div>
    <Card title="Recent incidents"><Table rows={incidents.slice(0, 5)} /></Card>
  </Page>
}
