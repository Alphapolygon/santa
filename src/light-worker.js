import { Game } from './game.js'
import { bakeVolume } from './fluence.js'

// The scene graph and input state stay on the main thread. A job only needs
// the moving occluders and emitters. Transfer ownership of the RGBA bytes.
self.onmessage = ({ data: { revision, stage, doors, lifts, lamps } }) => {
  const world = new Game(stage)
  doors.forEach((open, i) => (world.doors[i].open = open))
  lifts.forEach((height, i) => (world.platforms[i].height = height))
  const { data, size } = bakeVolume(world, lamps)
  self.postMessage({ revision, data, size }, [data.buffer])
}
