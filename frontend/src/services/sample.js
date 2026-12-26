// SAMPLE DATA: invented for UI preview only. Shown only when "Sample data" is on.
const inc = (score, classes, time_s) => ({ score, classes, time_s, ids: [1, 2], level: score >= 75 ? 'Critical' : 'High', reason: 'Sample event, not a real detection' })
export const sampleVideos = [
  { id: 's1', name: 'sample-junction.mp4', date: '2026-12-22', status: 'done', result: { vehicles: 34, persons: 11, incidents: [inc(81, ['motorcycle', 'person'], 4.2), inc(58, ['car', 'motorcycle'], 12.5)] } },
  { id: 's2', name: 'sample-crossing.mp4', date: '2026-12-24', status: 'done', result: { vehicles: 21, persons: 18, incidents: [inc(66, ['bus', 'person'], 7.1)] } }]
export const sampleHotspots = [
  { name: 'Sample junction A', lat: 19.07, lng: 72.88, count: 7, severity: 'Critical' },
  { name: 'Sample crossing B', lat: 28.61, lng: 77.21, count: 3, severity: 'High' }]
