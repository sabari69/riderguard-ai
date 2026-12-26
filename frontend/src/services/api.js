import axios from 'axios'
// Only endpoints that exist in backend/app/main.py
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000' })
export const health = () => api.get('/api/health', { timeout: 5000 })
export const upload = (file, onProgress) => {
  const body = new FormData(); body.append('file', file)
  return api.post('/api/videos/upload', body, { onUploadProgress: e => onProgress(Math.round(100 * e.loaded / (e.total || file.size))) })
}
export const getStatus = id => api.get(`/api/videos/${id}/status`)
export const getResults = id => api.get(`/api/videos/${id}/results`)
// MISSING on the backend (placeholders, see README): video list, annotated video, incidents, hotspots, analytics, live stream
