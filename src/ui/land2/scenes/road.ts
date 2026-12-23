import type { Point, RoadDay, RoadEvent } from "../../../core/land2/types.ts"
import { beat, type Brush, ease, HEIGHT, lerp, WIDTH } from "../brush.ts"
import type { SceneOf } from "../look.ts"
import { drawBelfry } from "../scenery.ts"

/** A snowy path in cells. */

const TILE = 72
const COLUMNS = 10
const ROWS = 6
const middle = ([x, y]: Point): Point => [x * TILE + TILE / 2 - 14, y * TILE + TILE / 2 - 6]

const ground = (b: Brush, day: RoadDay) => {
  b.rect("#e8f0f7", 0, 0, WIDTH, HEIGHT)
  for (let i = 0; i < 40; i++) b.oval("#dbe6f0", (i * 173) % WIDTH, (i * 97) % HEIGHT, 26, 7)
  for (const cell of day.cells) {
    const [u, v] = middle(cell)
    b.rect("#a9bccd", u - TILE / 2, v - TILE / 2, TILE, TILE)
    b.rect("#c3d2df", u - TILE / 2 + 3, v - TILE / 2 + 3, TILE - 6, TILE - 6, 6)
  }
  for (let x = 0; x < COLUMNS; x++) {
    for (let y = 0; y < ROWS; y++) {
      if ((x * 7 + y * 5) % 4 !== 1 || day.cells.some(([a, c]) => Math.abs(a - x) + Math.abs(c - y) < 2)) continue
      const [u, v] = middle([x, y])
      b.frame("tree", 192, 0, u, v - 26, 116)
      b.oval("rgba(255,255,255,.85)", u, v + 22, 30, 7)
    }
  }
}

/** Small footprints: the trace of the thief. */
const footprints = (b: Brush, x: number, y: number, count: number, step: number, sway: number) => {
  for (let i = 0; i < count; i++) b.oval("#7f95a8", x + i * step, y + (i % 2) * sway, 6, 4)
}

const target = (b: Brush, day: RoadDay) => {
  const [gx, gy] = middle(day.goal)
  const [sx, sy] = middle(day.start)
  switch (day.look) {
    case "robot":
      b.whole("house-blue", sx - 84, sy - 150, 0.82)
      b.part("robot", [0, 0, 16, 16], [gx - 28, gy - 34, 56, 56])
      b.oval("#fff", gx, gy + 20, 38, 12)
      break
    case "tower":
      b.g.save()
      b.g.translate(gx + 84, gy + 62)
      b.g.scale(0.62, 0.62)
      drawBelfry(b, 0, 0, false, 0)
      b.g.restore()
      footprints(b, gx + 150, gy + 96, 6, 28, 12)
      break
    case "town":
      b.whole("house-yellow", gx + 34, gy - 150, 0.9)
      b.whole("house-blue", gx + 22, gy - 60, 0.7)
      footprints(b, sx + 50, sy + 12, 5, 40, 10)
  }
  b.g.strokeStyle = "#ffc93c"
  b.g.lineWidth = 4
  b.g.setLineDash([10, 7])
  b.g.strokeRect(gx - TILE / 2 + 4, gy - TILE / 2 + 4, TILE - 8, TILE - 8)
  b.g.setLineDash([])
}

export const drawRoad: SceneOf<RoadDay, RoadEvent> = (b, { day, past, now, p, t }) => {
  ground(b, day)
  target(b, day)
  const state = now ?? past.at(-1) ?? { x: day.start[0], y: day.start[1], dir: day.dir }
  const to = middle([state.x, state.y])
  const from = now?.k === "step" ? middle([now.fx, now.fy]) : to
  const [u, v] = now?.k === "step" ? [lerp(from[0], to[0], p), lerp(from[1], to[1], p)] : to
  const turnFrom = now?.k === "turn" ? now.dir - ((now.dir - now.from + 4) % 4 === 1 ? 1 : -1) : state.dir
  const angle = (lerp(turnFrom, state.dir, now?.k === "turn" ? ease(p) : 1) * Math.PI) / 2
  // The arrow on the ground shows where the next step goes.
  b.g.save()
  b.g.translate(u, v + 4)
  b.g.rotate(angle)
  b.shape("#e9a400", (g) => {
    g.moveTo(40, 0)
    g.lineTo(22, -11)
    g.lineTo(22, 11)
  })
  b.g.restore()
  b.frame("knight", 192, now?.k === "step" ? 6 + beat(t, 80, 6) : beat(t, 140, 6), u, v - 12, 150, state.dir === 2)
  const last = past.at(-1)
  if (now === null && last?.k === "step" && !last.good) {
    b.oval("#fff", u, v + 14, 40, 17)
    b.bubble("Ой, замет!", u, v - 52, "#ffd0d0")
  }
  b.snow(t, 70, 14)
}
