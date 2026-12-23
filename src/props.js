import { addStreet } from './props-street.js'
import { addStorefront } from './props-shopfront.js'
import { addVehicles } from './props-cars.js'

export function buildProps(scene, ctx) {
  const out = { lights: [], colliders: [] }
  addVehicles(scene, out)
  addStorefront(scene, out)
  addStreet(scene, out)
  return out
}
