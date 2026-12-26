import { useEffect, useRef, useState } from 'react'
import { Page, Card } from '../components/ui'
export default function Live() {
  const video = useRef(), stream = useRef(), alive = useRef(true)
  const [on, setOn] = useState(false), [error, setError] = useState('')
  const stop = () => { stream.current?.getTracks().forEach(t => t.stop()); stream.current = null; setOn(false) }
  useEffect(() => { alive.current = true; return () => { alive.current = false; stop() } }, [])
  async function start() {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true })
      if (!alive.current) return s.getTracks().forEach(t => t.stop())
      stop(); stream.current = s; video.current.srcObject = s; setOn(true); setError('')
    } catch { setError('No camera available. Connect one and allow access, or use Video analysis.') }
  }
  return <Page title="Live monitoring">
    <Card title={on ? 'Camera preview' : 'No camera connected'}>
      <video ref={video} autoPlay muted playsInline className="aspect-video max-h-96 w-full bg-black" />
      <button className="btn mt-3" onClick={on ? stop : start}>{on ? 'Stop camera' : 'Connect camera'}</button>
      {error && <p role="alert" className="mt-2 text-amber-300">{error}</p>}
    </Card>
    <div className="grid gap-4 md:grid-cols-3">{['Object detection', 'Tracking', 'Risk alerts'].map(t => <Card key={t} title={t}><p className="text-slate-400">Unavailable. The backend has no live-stream endpoint, so this preview is not analysed.</p></Card>)}</div>
  </Page>
}
