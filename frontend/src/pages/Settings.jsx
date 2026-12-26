import { useEffect, useState } from 'react'
import { api, health } from '../services/api'
import { useStore } from '../services/store'
import { Page, Card } from '../components/ui'
export default function Settings() {
  const { clear } = useStore()
  const [state, setState] = useState('Checking')
  const [notify, setNotify] = useState(() => localStorage.getItem('rg-notify') === 'on')
  const check = () => { setState('Checking'); health().then(() => setState('Connected'), () => setState('Not reachable')) }
  useEffect(check, [])
  async function toggle(e) {
    const on = e.target.checked && 'Notification' in window && await Notification.requestPermission() === 'granted'
    localStorage.setItem('rg-notify', on ? 'on' : 'off'); setNotify(on)
  }
  return <Page title="Settings">
    <Card title="Backend connection"><p>{api.defaults.baseURL}: {state}</p><button className="btn mt-3" onClick={check}>Check again</button></Card>
    <Card title="Notifications"><label className="flex gap-2"><input type="checkbox" checked={notify} onChange={toggle} />Notify me when an analysis finds high-risk events</label></Card>
    <Card title="Data in this browser"><button className="btn" onClick={() => window.confirm('Remove all saved analyses from this browser?') && clear()}>Clear history</button></Card>
  </Page>
}
