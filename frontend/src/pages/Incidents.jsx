import { useState } from 'react'
import { useStore } from '../services/store'
import { Page, Card, Table } from '../components/ui'
export default function Incidents() {
  const { incidents, sample } = useStore()
  const [q, setQ] = useState(''), [lvl, setLvl] = useState('')
  const rows = incidents.filter(i => (!lvl || i.level === lvl) && `${i.video} ${i.classes} ${i.reason} ${i.date}`.toLowerCase().includes(q.toLowerCase()))
  function exportCsv() {
    const cell = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`
    const csv = [['date', 'video', 'time_s', 'road_users', 'score', 'level', 'reason'], ...rows.map(r => [r.date, r.video, r.time_s, r.classes.join(' + '), r.score, r.level, r.reason])].map(r => r.map(cell).join(',')).join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = sample ? 'SAMPLE-incidents.csv' : 'incidents.csv'; a.click(); URL.revokeObjectURL(a.href)
  }
  return <Page title="Incident history">
    <div className="flex flex-wrap gap-2"><input className="field flex-1" placeholder="Search video, road user or date" value={q} onChange={e => setQ(e.target.value)} />
      <select aria-label="Risk level" className="field" value={lvl} onChange={e => setLvl(e.target.value)}><option value="">All levels</option><option>High</option><option>Critical</option></select>
      <button className="btn" disabled={!rows.length} onClick={exportCsv}>Export CSV</button></div>
    <Card><Table rows={rows} /></Card>
  </Page>
}
