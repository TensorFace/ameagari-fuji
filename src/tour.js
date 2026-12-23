// Seconds, x, z, heading, elevation, vertical field of view. The two leading
// dimensions trace the sidewalk, crossing, parking apron and central aisle.
export const path = [
  [0, 4.25, 23.8, 0.095, 0.078, 49],
  [1.55, 3.96, 23.79, 0.101, 0.083, 49],
  [3.8, 0.54, 23.66, 0.027, 0.134, 50],
  [6.1, -3.28, 23.54, -0.179, 0.023, 50.5],
  [8.98, -7.97, 23.4, -0.345, -0.049, 53],
  [10.6, -9.85, 22.89, -0.363, 0.05, 53],
  [12.7, -10.05, 19.66, -0.395, 0.044, 53],
  [14.55, -10.17, 16.58, -0.494, -0.061, 54],
  [16.68, -10.04, 13.16, -0.575, -0.02, 56],
  [18.3, -8.46, 11.36, -0.631, 0.101, 57],
  [20.13, -5.95, 10.1, -0.397, 0.068, 57],
  [22.21, -3.12, 8.67, -0.316, -0.137, 58],
  [24.2, -0.68, 6.75, -0.083, -0.005, 59],
  [25.71, -0.09, 4.4, -0.003, 0.123, 61],
  [27.41, 0.03, 1.74, 0.025, 0.035, 64],
  [29.24, 0.08, -1.02, 0.296, -0.034, 65],
  [30.72, 0.1, -1.98, 1.153, -0.079, 67],
  [32.03, 0.06, -2.18, 0.666, -0.1, 67],
  [33.8, -0.055, -3.95, -0.076, -0.118, 65],
  [36.2, 0.06, -7.08, -0.152, -0.178, 65],
  [37.55, 0.035, -7.68, -0.048, -0.148, 64],
  [39.1, 0.02, -7.68, 0.026, -0.105, 64],
]
export const tourLength = path.at(-1)[0]
export function route(time) {
  const i = Math.max(
    0,
    Math.min(
      path.length - 2,
      path.findLastIndex((p) => p[0] <= time)
    )
  )
  const a = path[Math.max(0, i - 1)],
    b = path[i],
    c = path[i + 1],
    d = path[Math.min(i + 2, path.length - 1)]
  const duration = c[0] - b[0],
    t = Math.max(0, Math.min(1, (time - b[0]) / duration))
  const t2 = t * t,
    t3 = t2 * t
  const values = []
  for (let j = 1; j <= 5; j++) {
    const da = (b[j] - a[j]) / (b[0] - a[0] || 1),
      db = (c[j] - b[j]) / duration,
      dc = (d[j] - c[j]) / (d[0] - c[0] || 1)
    const m = da * db > 0 ? ((2 * da * db) / (da + db)) * duration : 0
    const n = db * dc > 0 ? ((2 * db * dc) / (db + dc)) * duration : 0
    values.push(
      (2 * t3 - 3 * t2 + 1) * b[j] + (t3 - 2 * t2 + t) * m + (-2 * t3 + 3 * t2) * c[j] + (t3 - t2) * n
    )
  }
  return values
}
