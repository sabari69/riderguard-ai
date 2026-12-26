import { useEffect, useState } from 'react'
import { upload } from '../services/api'
import { useStore } from '../services/store'
import { Page, Card, Stats, Table, Empty } from '../components/ui'
export default function Analysis() {
  const { videos, add, sample } = useStore()
  const [file, setFile] = useState(), [url, setUrl] = useState(), [progress, setProgress] = useState(null), [error, setError] = useState('')
  useEffect(() => { if (!file) return; const u = URL.createObjectURL(file); setUrl(u); return () => URL.revokeObjectURL(u) }, [file])
  async function send() {
    setError(''); setProgress(0)
    try {
      const { data } = await upload(file, setProgress)
      add({ id: data.id, name: file.name, date: new Date().toLocaleDateString('en-CA'), status: 'queued' })
    } catch (e) { setError(e.response?.data?.detail || 'Upload failed. Check that the backend is running (see Settings).') }
    setProgress(null)
  }
  return <Page title="Video analysis">
    <Card title="Upload a road video">
      <input type="file" accept=".mp4,.mov,.avi" className="field w-full" onChange={e => setFile(e.target.files[0])} />
      {url && <video src={url} controls className="my-3 max-h-80 w-full" />}
      <button className="btn mt-3" disabled={!file || progress !== null} onClick={send}>Analyse video</button>
      {progress !== null && <p className="mt-2"><progress value={progress} max="100" /> {progress}% uploaded</p>}
      {error && <p role="alert" className="mt-2 text-red-400">{error}</p>}
    </Card>
    {sample && <p className="text-sm">Turn off sample data to see your own uploads.</p>}
    {!videos.length && <Empty>No uploads yet.</Empty>}
    {!sample && videos.map(v => <Card key={v.id} title={`${v.name}: ${v.status}`}>
      {v.error && <p className="text-red-400">{v.error}</p>}
      {v.result && <div className="space-y-3">
        <Stats items={[['Frames', v.result.frames], ['Tracks', v.result.tracks], ['Vehicles', v.result.vehicles], ['Persons incl. riders', v.result.persons], ['Incidents', v.result.incidents.length]]} />
        <Table rows={v.result.incidents.map(i => ({ ...i, video: v.name, date: v.date }))} />
        <p className="rounded-lg border border-dashed border-white/30 p-3 text-sm">Annotated playback unavailable: the backend saves the video but has no endpoint to serve it yet.</p>
      </div>}
    </Card>)}
  </Page>
}
