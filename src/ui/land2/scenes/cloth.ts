import { CLOTH, THREADS } from "../../../core/land2/cloth.ts"
import type { ClothDay, ClothEvent, Point } from "../../../core/land2/types.ts"
import { type Brush, HEIGHT, WIDTH } from "../brush.ts"
import type { SceneOf } from "../look.ts"

/** Two cloths on a table: the sample and the player's own. In free play there is only the own one. */

const CELL = 32
const TOP = 62
const SIDE = CELL * CLOTH
const SAMPLE_X = 38
const OWN_X = 394
const FREE_X = 216

const cellOf = (key: string): Point => {
  const [x = 0, y = 0] = key.split(",").map(Number)
  return [x, y]
}

/** A cross stitch in the cloth at `left`. `p` is how much of it is sewn. */
const stitch = ({ g }: Brush, left: number, [x, y]: Point, color: string, p: number) => {
  g.strokeStyle = color
  g.lineWidth = 7
  g.lineCap = "round"
  const u = left + x * CELL + 8
  const v = TOP + y * CELL + 8
  const d = CELL - 16
  const first = Math.min(1, p * 2)
  const second = Math.max(0, p * 2 - 1)
  g.beginPath()
  g.moveTo(u, v + d)
  g.lineTo(u + d * first, v + d - d * first)
  g.stroke()
  if (second === 0) return
  g.beginPath()
  g.moveTo(u, v)
  g.lineTo(u + d * second, v + d * second)
  g.stroke()
}

const mark = ({ g }: Brush, left: number, [x, y]: Point, color: string) => {
  g.strokeStyle = color
  g.lineWidth = 4
  g.strokeRect(left + x * CELL + 1, TOP + y * CELL + 1, CELL - 2, CELL - 2)
}

const canvas = (b: Brush, left: number, title: string, wood: string) => {
  b.rect("#4e2d1a", left - 26, TOP - 24, SIDE + 36, SIDE + 34, 10)
  b.rect(wood, left - 22, TOP - 20, SIDE + 28, SIDE + 26, 8)
  b.rect("#fbf8f0", left, TOP, SIDE, SIDE)
  for (let i = 0; i <= CLOTH; i++) {
    b.rect("#d6cfbd", left + i * CELL - 0.5, TOP, 1, SIDE)
    b.rect("#d6cfbd", left, TOP + i * CELL - 0.5, SIDE, 1)
  }
  for (let i = 0; i < CLOTH; i++) {
    b.text(i, left + i * CELL + CELL / 2, TOP - 9, 15, "#fff", "center", 700)
    b.text(i, left - 11, TOP + i * CELL + CELL / 2, 15, "#fff", "center", 700)
  }
  b.text(title, left + SIDE / 2, 20, 21, "#fff", "center", 700)
}

const needle = ({ g }: Brush, left: number, [x, y]: Point, p: number) => {
  const u = left + x * CELL + 8 + (CELL - 16) * ((p * 2) % 1)
  const v = TOP + y * CELL + CELL / 2
  g.strokeStyle = "#6d7b80"
  g.lineWidth = 4
  g.beginPath()
  g.moveTo(u, v)
  g.lineTo(u + 36, v - 46)
  g.stroke()
}

const spools = (b: Brush) =>
  Object.entries(THREADS).forEach(([name, color], i) => {
    const x = 60 + i * 130
    b.rect("#c89a63", x, 376, 8, 32, 2)
    b.rect(color, x + 8, 380, 24, 24)
    b.rect("#c89a63", x + 32, 376, 8, 32, 2)
    b.text(name, x + 48, 393, 18, "#fff", "left")
  })

/** The two numbers of the cell under the pointer. */
const numbers = (b: Brush, lefts: ReadonlyArray<number>, [px, py]: Point) => {
  const left = lefts.find((x) => px >= x && px < x + SIDE)
  if (left === undefined || py < TOP || py >= TOP + SIDE) return
  const cell: Point = [Math.floor((px - left) / CELL), Math.floor((py - TOP) / CELL)]
  for (const x of lefts) mark(b, x, cell, "#2459b3")
  b.bubble(`${cell[0]}, ${cell[1]}`, left + cell[0] * CELL + CELL / 2, Math.max(44, TOP + cell[1] * CELL - 8), "#ffe9b0")
}

export const drawCloth: SceneOf<ClothDay, ClothEvent> = (b, { day, past, now, p, free, over, pointer }) => {
  b.rect("#7b4a2c", 0, 0, WIDTH, HEIGHT)
  for (let i = 0; i < 6; i++) b.rect("#6d4026", 0, i * 70, WIDTH, 3)
  const own = free ? FREE_X : OWN_X
  if (!free) {
    canvas(b, SAMPLE_X, "Зразок", "#c89a63")
    for (const [key, thread] of day.target) stitch(b, SAMPLE_X, cellOf(key), THREADS[thread], 1)
  }
  canvas(b, own, "Твоя вишивка", "#a86f40")
  for (const s of past) stitch(b, own, [s.x, s.y], THREADS[s.color], 1)
  if (now !== null) {
    const cell: Point = [now.x, now.y]
    stitch(b, own, cell, THREADS[now.color], p)
    needle(b, own, cell, p)
    if (!free) mark(b, SAMPLE_X, cell, now.good ? "#2c8a4b" : "#e0434c")
    if (!now.good) mark(b, own, cell, "#e0434c")
  }
  if (!free && over) {
    const done = new Set(past.map((s) => `${s.x},${s.y}`))
    for (const key of day.target.keys()) if (!done.has(key)) mark(b, own, cellOf(key), "#e9a400")
  }
  const last = past.at(-1)
  if (!free && now === null && last?.good === false) for (const x of [own, SAMPLE_X]) mark(b, x, [last.x, last.y], "#e0434c")
  spools(b)
  if (pointer !== null) numbers(b, free ? [own] : [SAMPLE_X, own], pointer)
}
