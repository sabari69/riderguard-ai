import { NavLink, Route, Routes, Navigate } from 'react-router-dom'
import { LayoutDashboard, Video, Radio, Map, History, BarChart3, Settings as Cog } from 'lucide-react'
import { useStore } from './services/store'
import Dashboard from './pages/Dashboard'
import Analysis from './pages/Analysis'
import Live from './pages/Live'
import Hotspots from './pages/Hotspots'
import Incidents from './pages/Incidents'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
const nav = [['/', 'Dashboard', LayoutDashboard, Dashboard], ['/analysis', 'Video analysis', Video, Analysis], ['/live', 'Live monitoring', Radio, Live], ['/hotspots', 'Hotspot map', Map, Hotspots], ['/incidents', 'Incident history', History, Incidents], ['/analytics', 'Analytics', BarChart3, Analytics], ['/settings', 'Settings', Cog, Settings]]
export default function App() {
  const { sample, setSample } = useStore()
  return <div className="min-h-screen md:flex">
    <aside className="border-white/10 bg-[#0b1730] p-3 md:w-60 md:border-r">
      <p className="p-2 text-xl font-bold">RiderGuard AI</p>
      <nav className="flex gap-1 overflow-x-auto md:flex-col">{nav.map(([to, label, Icon]) => <NavLink key={to} to={to} end className={({ isActive }) => `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 transition ${isActive ? 'bg-[#2f7bff]' : 'hover:bg-white/10'}`}><Icon size={18} />{label}</NavLink>)}</nav>
    </aside>
    <main className="min-w-0 flex-1 p-4 md:p-8">
      <label className="mb-3 flex justify-end gap-2 text-sm"><input type="checkbox" checked={sample} onChange={e => setSample(e.target.checked)} />Sample data</label>
      {sample && <p className="mb-4 rounded-lg bg-amber-400 p-2 font-medium text-black">Showing invented sample data, not backend results.</p>}
      <Routes>{nav.map(([to, , , P]) => <Route key={to} path={to} element={<P />} />)}<Route path="*" element={<Navigate to="/" />} /></Routes>
    </main>
  </div>
}
