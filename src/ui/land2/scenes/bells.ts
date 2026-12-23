import { NOTES } from "../../../core/land2/bells.ts"
import type { BellDay, BellEvent } from "../../../core/land2/types.ts"
import { beat, type Brush, HEIGHT, WIDTH } from "../brush.ts"
import type { Look, SceneOf } from "../look.ts"

/** Seven bells of the belfry, and the notes of the tune under them. */

const FREE_NOTES = 16
/** Notes of one phrase: a line stands between phrases. */
const PHRASE = 4

const belfry = (b: Brush, t: number, guest: boolean) => {
  const { g, rect, disc, shape, oval } = b
  const sky = g.createLinearGradient(0, 0, 0, HEIGHT)
  sky.addColorStop(0, "#17305c")
  sky.addColorStop(1, "#4a6a9a")
  g.fillStyle = sky
  g.fillRect(0, 0, WIDTH, HEIGHT)
  disc("#f4eec4", 640, 56, 26)
  disc("#24406f", 629, 48, 22)
  for (let i = 0; i < 60; i++)
    disc("#fff", (i * 97 + (b.calm ? 0 : Math.sin(t / 900 + i) * 8)) % WIDTH, (i * 53 + (b.calm ? 0 : t / 40)) % 330, 1 + (i % 3) * 0.6)
  oval("#e6eef7", 180, 430, 330, 110)
  oval("#e6eef7", 600, 440, 300, 105)
  b.whole("house-yellow", 6, 200, 0.8)
  b.whole("house-blue", 612, 214, 0.8)
  if (guest) b.frame("goblin", 192, beat(t, 160, 6), 566, 352, 100, true)
  shape("#5e2f27", () => {
    g.moveTo(90, 66)
    g.lineTo(360, 2)
    g.lineTo(630, 66)
  })
  shape("#eef4fb", () => {
    g.moveTo(90, 60)
    g.lineTo(360, -4)
    g.lineTo(630, 60)
    g.lineTo(610, 62)
    g.lineTo(360, 12)
    g.lineTo(110, 62)
  })
  rect("#8a5a34", 112, 64, 496, 18)
  rect("#6c4426", 120, 82, 16, 238)
  rect("#6c4426", 584, 82, 16, 238)
  rect("#8a5a34", 112, 300, 496, 20)
}

/** A bell with its rope at `x`. `p` is how much of its ring has gone, or null when it is quiet. */
const bell = (b: Brush, x: number, scale: number, p: number | null) => {
  const { g, rect, disc, shape } = b
  g.save()
  g.translate(x, 82)
  g.rotate(p === null ? 0 : Math.sin(p * 16) * 0.42 * (1 - p))
  g.scale(scale, scale)
  rect("#4b3320", -3, 0, 6, 34)
  shape(p === null ? "#d99a2b" : "#ffe08a", () => {
    g.moveTo(-12, 34)
    g.quadraticCurveTo(0, 22, 12, 34)
    g.quadraticCurveTo(14, 72, 27, 86)
    g.lineTo(-27, 86)
    g.quadraticCurveTo(-14, 72, -12, 34)
  })
  shape("#a96d18", () => {
    g.moveTo(4, 30)
    g.quadraticCurveTo(14, 34, 13, 44)
    g.quadraticCurveTo(15, 74, 27, 86)
    g.lineTo(12, 86)
    g.quadraticCurveTo(6, 60, 4, 30)
  })
  disc("#5b3a12", 0, 90, 6)
  g.restore()
  if (p === null) return
  g.strokeStyle = `rgba(255,232,150,${1 - p})`
  g.lineWidth = 3
  g.beginPath()
  g.arc(x, 150, 34 + p * 46, 0, Math.PI * 2)
  g.stroke()
}

/** Notes as dots: higher notes are higher. In a stage the dots of the tune wait for the program. */
const score = (b: Brush, { day, past, now, free }: Look<BellDay, BellEvent>) => {
  const rung = now === null ? past : [...past, now]
  const notes = free ? rung.slice(-FREE_NOTES).map((r) => r.note) : day.tune
  notes.forEach((note, i) => {
    const mine = free ? { good: true } : rung[i]
    const step = day.high && !free && note === "до" ? NOTES.length : NOTES.indexOf(note)
    const x = 146 + i * 28.5
    b.disc(mine === undefined ? "#7c8fb0" : mine.good ? "#ffc93c" : "#e0434c", x, 288 - step * 7, 8)
    if (!free && i % PHRASE === 0 && i > 0) b.rect("#6d81a6", x - 15, 240, 2, 54)
  })
}

export const drawBells: SceneOf<BellDay, BellEvent> = (b, look) => {
  belfry(b, look.t, look.won)
  NOTES.forEach((note, i) => {
    const x = 172 + i * 63
    bell(b, x, 1.18 - i * 0.075, look.now?.note === note ? look.p : null)
    b.text(note, x, 216, 17, "#fff")
  })
  score(b, look)
}
