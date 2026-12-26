import { createContext, useContext, useEffect, useState } from 'react'
import { getStatus, getResults } from './api'
import { sampleVideos } from './sample'
const Ctx = createContext()
export const useStore = () => useContext(Ctx)
const load = () => { try { return JSON.parse(localStorage.getItem('rg-videos')) || [] } catch { return [] } }

export function StoreProvider({ children }) {
  const [videos, setVideos] = useState(load)
  const [sample, setSample] = useState(false)
  useEffect(() => { try { localStorage.setItem('rg-videos', JSON.stringify(videos)) } catch {} }, [videos])
  const patch = (id, p) => setVideos(v => v.map(x => x.id === id ? { ...x, ...p } : x))
  const pending = videos.filter(v => ['queued', 'processing'].includes(v.status)).map(v => v.id).join()
  useEffect(() => {
    if (!pending) return
    let busy = false
    const t = setInterval(async () => {
      if (busy) return
      busy = true
      for (const id of pending.split(',')) {
        try {
          const { data } = await getStatus(id)
          if (data.status === 'done') {
            const result = (await getResults(id)).data
            patch(id, { status: 'done', result })
            const risky = result.incidents.filter(i => i.score >= 50).length
            try { if (risky && localStorage.getItem('rg-notify') === 'on') new Notification(`RiderGuard: ${risky} high-risk event(s)`) } catch {}
          } else patch(id, { status: data.status, error: data.error })
        } catch (e) {
          if (e.response?.status === 404) patch(id, { status: 'failed', error: 'The backend no longer has this job (it restarted). Upload again.' })
        }
      }
      busy = false
    }, 3000)
    return () => clearInterval(t)
  }, [pending])
  const shown = sample ? sampleVideos : videos
  const done = shown.filter(v => v.status === 'done')
  const incidents = done.flatMap(v => v.result.incidents.map(i => ({ ...i, video: v.name, date: v.date })))
  return <Ctx.Provider value={{ videos, done, incidents, sample, setSample, add: r => setVideos(v => [r, ...v]), clear: () => setVideos([]) }}>{children}</Ctx.Provider>
}
