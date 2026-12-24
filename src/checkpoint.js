import { reserves, owns } from './arsenal.js'
import { levels } from './levels.js'

const key = 'slay-bells-floor-v1'
export function savedFloor(storage) {
  try {
    const slot = JSON.parse((storage ?? localStorage).getItem(key))
    if (!slot) return null
    const { stage, inventory: p, total: t } = slot
    if (!Number.isInteger(stage) || stage < 1 || stage >= levels.length || slot.name !== levels[stage].name)
      return null
    if (!Number.isInteger(p.hp) || p.hp < 1 || p.hp > 100 || typeof p.gun !== 'boolean') return null
    if (!Number.isInteger(p.weapon) || !owns(p, p.weapon)) return null
    for (const n of Object.values(reserves(p))) if (!Number.isInteger(n) || n < -1 || n > 250) return null
    for (const n of [p.armor, p.ammo, p.shells, t.kills, t.secrets])
      if (!Number.isSafeInteger(n) || n < 0) return null
    if (p.armor > 100 || p.ammo > 250 || p.shells > 999 || !Number.isFinite(t.time) || t.time < 0) return null
    // Restore only the inventory. Coordinates, monsters and keys always
    // come from the new floor, even if a save was edited outside the game.
    return {
      stage,
      inventory: {
        hp: p.hp,
        armor: p.armor,
        ammo: p.ammo,
        shells: p.shells,
        gun: p.gun,
        weapon: p.weapon,
        ...reserves(p),
      },
      total: { kills: t.kills, secrets: t.secrets, time: t.time },
    }
  } catch {
    return null
  }
}

export function storeFloor(next, storage) {
  try {
    const target = storage ?? localStorage
    if (next) target.setItem(key, JSON.stringify({ ...next, name: levels[next.stage].name }))
    else target.removeItem(key)
    return true
  } catch {
    return false
  }
}
