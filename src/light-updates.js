import { bakeVolume } from './fluence.js'

export function lightUpdates(game, lamps, texture) {
  let worker = null,
    revision = 0,
    applied = 0
  const sources = lamps.map(({ u, v, y, cold, power }) => ({ u, v, y, cold, power }))

  function install(id, data) {
    if (id !== revision) return
    texture.image.data.set(data)
    texture.needsUpdate = true
    applied = id
  }
  function stop() {
    worker?.terminate()
    worker = null
  }
  function fallback() {
    stop()
    if (applied !== revision) install(revision, bakeVolume(game, sources).data)
  }
  try {
    worker = new Worker(new URL('./light-worker.js', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }) => install(data.revision, data.data)
    worker.onerror = (e) => {
      e.preventDefault()
      fallback()
    }
  } catch {
    stop()
  }

  function occlusionKey() {
    let key = 0
    for (const door of game.doors) key = key * 2 + (door.open >= 0.85 ? 1 : 0)
    for (const lift of game.platforms) key = key * 2 + (lift.height >= lift.upper / 2 ? 1 : 0)
    return key
  }
  let state = occlusionKey()
  return {
    stop,
    update() {
      const next = occlusionKey()
      if (state === next) return
      state = next
      revision++
      if (!worker) return fallback()
      worker.postMessage({
        revision,
        stage: game.stage,
        lamps: sources,
        doors: game.doors.map((d) => d.open),
        lifts: game.platforms.map((l) => (l.height >= l.upper / 2 ? l.upper : 0)),
      })
    },
  }
}
