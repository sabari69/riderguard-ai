import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
export const COLORS = { Low: '#38bdf8', Medium: '#facc15', High: '#fb923c', Critical: '#ef4444' }
export const Page = ({ title, children }) => <section className="space-y-5"><header><h1 className="text-3xl font-bold">{title}</h1><div className="lane mt-2" /></header>{children}</section>
export const Card = ({ title, children, className = '' }) => <div className={`card ${className}`}>{title && <h2 className="mb-3 font-medium">{title}</h2>}{children}</div>
export const Empty = ({ children }) => <p className="py-8 text-center text-slate-400">{children}</p>
export const Stats = ({ items }) => <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">{items.map(([l, v, c]) => <Card key={l}><p className="text-sm text-slate-400">{l}</p><p className="text-3xl font-bold" style={{ color: c }}>{v}</p></Card>)}</div>
const tip = { contentStyle: { background: '#081226', border: '1px solid #2f7bff' }, itemStyle: { color: '#eef4ff' } }
export function Bars({ title, data }) {
  return <Card title={title}>{data.length ? <ResponsiveContainer height={220}><BarChart data={data}><XAxis dataKey="name" stroke="#94a3b8" /><YAxis allowDecimals={false} stroke="#94a3b8" width={30} /><Tooltip {...tip} cursor={false} /><Bar dataKey="value" fill="#2f7bff" /></BarChart></ResponsiveContainer> : <Empty>No data yet. Analyse a video first.</Empty>}</Card>
}
const count = keys => Object.entries(keys.reduce((a, k) => ({ ...a, [k]: (a[k] || 0) + 1 }), {})).map(([name, value]) => ({ name, value }))
export function Risk({ incidents }) {
  const data = count(incidents.map(i => i.level))
  return <Card title="Risk distribution">{data.length ? <ResponsiveContainer height={220}><PieChart><Pie data={data} dataKey="value" innerRadius={50} outerRadius={80}>{data.map(d => <Cell key={d.name} fill={COLORS[d.name]} />)}</Pie><Tooltip {...tip} /><Legend /></PieChart></ResponsiveContainer> : <Empty>No incidents recorded.</Empty>}</Card>
}
export const Trend = ({ incidents }) => <Bars title="Incidents by analysis date" data={count(incidents.map(i => i.date)).sort((a, b) => a.name.localeCompare(b.name))} />
export const Classes = ({ incidents }) => <Bars title="Road users involved in incidents" data={count(incidents.flatMap(i => i.classes))} />
export function Table({ rows }) {
  if (!rows.length) return <Empty>No incidents to show.</Empty>
  return <div className="overflow-x-auto"><table className="w-full min-w-xl text-left text-sm"><thead className="text-slate-400"><tr>{['Date', 'Video', 'Time', 'Road users', 'Score', 'Level', 'Explanation'].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-white/10">{[r.date, r.video, `${r.time_s}s`, r.classes.join(' + '), r.score].map((c, j) => <td key={j} className="p-2">{c}</td>)}<td className="p-2 font-bold" style={{ color: COLORS[r.level] }}>{r.level}</td><td className="p-2">{r.reason}</td></tr>)}</tbody></table></div>
}
