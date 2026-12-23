import { SHIELD } from "../../../core/land2/fort.ts"
import type { Foe, FortDay, FortEvent, Shown } from "../../../core/land2/types.ts"
import { beat, type Brush, ease, HEIGHT, lerp, type SpriteName, WIDTH } from "../brush.ts"
import type { Look, SceneOf } from "../look.ts"

/** The tower by the bridge: distances on the ground, weapons that open stage by stage, and those who come. */

type Strike = Extract<Shown<FortEvent>, { readonly hits: number }>

const GROUND = 316
const ZERO_X = 200
const STEP = 50
const placeOf = (distance: number): number => ZERO_X + distance * STEP

/** The part of a strike at which it reaches the one it is for. */
const LANDS: Readonly<Record<Strike["k"], number>> = { fire: 0.7, shoot: 0.7, pour: 0.6, open: 0.15, idle: 1 }
const ARM_REST = -2.6
const ARM_THROWN = -1.1
const ARM = 54

interface Body {
  readonly sprite: SpriteName
  readonly cell: number
  readonly size: number
  /** How far the feet are from the middle of the picture. */
  readonly lift: number
  readonly walk: number
}
const BODIES: Readonly<Record<Foe, Body>> = {
  гоблін: { sprite: "goblin", cell: 192, size: 160, lift: 14, walk: 7 },
  факел: { sprite: "torch", cell: 192, size: 160, lift: 14, walk: 7 },
  ватажок: { sprite: "chief", cell: 192, size: 220, lift: 32, walk: 7 },
  вівця: { sprite: "sheep", cell: 128, size: 100, lift: -2, walk: 8 }
}

const land = (b: Brush) => {
  b.rect("#e8f0f7", 0, 0, WIDTH, HEIGHT)
  for (let i = 0; i < 40; i++) b.oval("#d8e4ee", (i * 173) % WIDTH, 200 + ((i * 97) % 220), 26, 7)
  b.rect("#a9c4d6", 0, 0, WIDTH, 130)
  b.oval("#d3e0ea", 240, 142, 260, 52)
  b.oval("#d3e0ea", 620, 142, 260, 40)
  b.rect("#e8f0f7", 0, 138, WIDTH, 50)
  for (const [x, y] of [
    [330, 180],
    [520, 170],
    [690, 196]
  ] as const)
    b.frame("tree", 192, 0, x, y, 130)
  b.rect("#b7c7d4", 120, GROUND + 10, WIDTH - 120, 34)
  for (let i = 1; i <= 10; i++) {
    b.rect("#5c7387", placeOf(i) - 1, GROUND + 10, 2, 12)
    b.text(i, placeOf(i), GROUND + 34, 19, "#17262b", "center", 700)
  }
}

const tower = (b: Brush, at: number, now: Shown<FortEvent> | null, open: boolean, p: number, t: number) => {
  b.part("tower", [0, 0, 128, 256], [6, 104, 128, 256])
  b.rect("#5e3a1e", 126, 270, 10, 84, 2)
  if (!open) {
    b.rect("#8a5a34", 134, 276, 16, 78, 2)
    b.rect("#5e3a1e", 134, 300, 16, 4)
    b.rect("#5e3a1e", 134, 330, 16, 4)
  }
  if (at >= 1) b.frame("archer", 192, now?.k === "shoot" && p < 0.5 ? 32 + Math.min(7, Math.floor(p * 16)) : beat(t, 130, 6), 70, 132, 150)
  if (at >= 2) {
    b.rect("#6b4423", 88, 200, 34, 30, 4)
    b.rect("#5bb7e6", 91, 198, 28, 7, 3)
    b.rect("#3c2613", 88, 210, 34, 4)
  }
}

const CATAPULT_X = ZERO_X - 6
const CATAPULT_Y = GROUND - 8
const AXLE_X = CATAPULT_X + 1
const AXLE_Y = CATAPULT_Y - 38

const armAngle = (firing: boolean, p: number): number => {
  if (!firing) return ARM_REST
  if (p < 0.15) return lerp(ARM_REST, ARM_THROWN, p / 0.15)
  return p > 0.8 ? lerp(ARM_THROWN, ARM_REST, (p - 0.8) / 0.2) : ARM_THROWN
}

const catapult = (b: Brush, firing: boolean, p: number) => {
  const { g } = b
  b.rect("#6b4423", CATAPULT_X - 36, CATAPULT_Y, 74, 11, 3)
  b.rect("#8a5a34", CATAPULT_X - 4, CATAPULT_Y - 40, 10, 42)
  for (const d of [-26, 28]) {
    b.disc("#4b3018", CATAPULT_X + d, CATAPULT_Y + 14, 12)
    b.disc("#a87646", CATAPULT_X + d, CATAPULT_Y + 14, 5)
  }
  const angle = armAngle(firing, p)
  const tipX = AXLE_X + Math.cos(angle) * ARM
  const tipY = AXLE_Y + Math.sin(angle) * ARM
  g.strokeStyle = "#a87646"
  g.lineWidth = 8
  g.lineCap = "round"
  g.beginPath()
  g.moveTo(AXLE_X - Math.cos(angle) * 18, AXLE_Y - Math.sin(angle) * 18)
  g.lineTo(tipX, tipY)
  g.stroke()
  if (!firing) b.disc("#5d6468", tipX, tipY - 6, 10)
}

const walker = (b: Brush, who: Foe, x: number, t: number, moves: boolean, toTower = true) => {
  const { sprite, cell, size, lift, walk } = BODIES[who]
  b.frame(sprite, cell, moves ? walk + beat(t, 100, 6) : beat(t, 100, 6), x, GROUND - lift, size, toTower)
}

/** The shield of the chief: each hit leaves a crack. */
const shield = ({ g, shape }: Brush, x: number, hits: number) => {
  if (hits >= SHIELD) return
  shape("#6d7f88", () => {
    g.moveTo(x - 58, GROUND - 70)
    g.lineTo(x - 16, GROUND - 70)
    g.lineTo(x - 16, GROUND - 28)
    g.quadraticCurveTo(x - 20, GROUND - 6, x - 37, GROUND + 4)
    g.quadraticCurveTo(x - 54, GROUND - 6, x - 58, GROUND - 28)
    g.closePath()
  })
  g.strokeStyle = "#ffc93c"
  g.lineWidth = 4
  g.stroke()
  g.strokeStyle = "#17262b"
  g.lineWidth = 3
  for (let i = 0; i < hits; i++) {
    const y = GROUND - 58 + i * 24
    g.beginPath()
    g.moveTo(x - 54, y)
    g.lineTo(x - 40, y + 12)
    g.lineTo(x - 32, y + 2)
    g.lineTo(x - 18, y + 14)
    g.stroke()
  }
}

/** Wins the fight: the chief needs all hits, everybody else one. */
const defeated = (s: Strike): boolean => s.good && (s.who !== "ватажок" || s.hits === SHIELD)

const visitor = (b: Brush, s: Shown<FortEvent>, playing: boolean, p: number, t: number) => {
  const x = placeOf(s.distance)
  if (s.k === "come") {
    walker(b, s.who, lerp(770, x, ease(Math.min(1, p * 1.5))), t, p < 0.66)
    if (s.who === "ватажок") shield(b, lerp(770, x, ease(Math.min(1, p * 1.5))), 0)
    if (p > 0.3) b.bubble(`${s.who}, відстань ${s.distance}`, Math.min(x, 590), GROUND - 96, "#e6f0ff")
    return
  }
  if (s.good && s.k === "pour") {
    if (playing) walker(b, s.who, p < LANDS.pour ? x : lerp(x, 790, ease((p - LANDS.pour) / (1 - LANDS.pour))), t, p >= LANDS.pour, p < LANDS.pour)
    return
  }
  if (s.good && s.k === "open") {
    if (playing) walker(b, s.who, lerp(x, 120, ease(Math.max(0, (p - LANDS.open) / (1 - LANDS.open)))), t, true)
    return
  }
  if (defeated(s) && !(playing && p < LANDS[s.k])) return
  walker(b, s.who, x, t, false)
  if (s.who === "ватажок") shield(b, x, s.k === "fire" && s.good && playing && p < LANDS.fire ? s.hits - 1 : s.hits)
}

const complaint = (s: Strike): string => {
  if (s.k === "idle") return "Можна заходити?"
  if (s.k === "open") return "Дякую, що відчинили!"
  if (s.who === "вівця") return s.k === "pour" ? "Бе-е! Мокро!" : "Бе-е! Я своя!"
  if (s.k === "pour") return "Дякую, освіжився!"
  if (s.who === "факел") return "Не влучив!"
  if (s.k === "shoot") return "Не долетіла!"
  return s.land < s.distance ? "Не долетів!" : s.land > s.distance ? "Перелетів!" : "Я вже тут!"
}

const boom = (b: Brush, x: number, p: number, from: number, size: number) =>
  b.frame("explosion", 192, Math.min(8, Math.floor(((p - from) / (1 - from)) * 9)), x, GROUND - 14, size)

const stone = (b: Brush, s: Strike, playing: boolean, p: number) => {
  const x = Math.min(WIDTH + 60, placeOf(s.land))
  if (playing && p > 0.15 && p < LANDS.fire) {
    const q = (p - 0.15) / (LANDS.fire - 0.15)
    const u = lerp(AXLE_X + Math.cos(ARM_THROWN) * ARM, x, q)
    const v = lerp(AXLE_Y + Math.sin(ARM_THROWN) * ARM, GROUND, q) - Math.sin(q * Math.PI) * (70 + Math.min(12, s.land) * 9)
    b.disc("#5d6468", u, v, 11)
    b.disc("#858e93", u - 3, v - 3, 4)
  }
  if (playing && p >= LANDS.fire) boom(b, x, p, LANDS.fire, s.good ? 170 : 90)
  if (!s.good && (!playing || p > 0.75)) b.disc("#5d6468", Math.min(WIDTH - 14, x), GROUND + 6, 11)
  if (playing) b.text(`сила ${s.power}`, CATAPULT_X + 10, GROUND - 120, 20, "#17262b", "center", 700)
}

const arrow = (b: Brush, s: Strike, playing: boolean, p: number) => {
  const end = s.good ? placeOf(s.distance) : Math.min(placeOf(s.distance), placeOf(3))
  const flies = playing && p > 0.4 && p < LANDS.shoot
  if (flies || (!s.good && (!playing || p >= LANDS.shoot))) {
    const q = Math.min(1, Math.max(0, (p - 0.4) / (LANDS.shoot - 0.4)))
    const u = lerp(100, end, playing ? q : 1)
    const v = lerp(134, GROUND + (s.good ? -14 : 14), playing ? q : 1)
    b.g.strokeStyle = "#5e3a1e"
    b.g.lineWidth = 4
    b.g.beginPath()
    b.g.moveTo(u - 26, v - 20)
    b.g.lineTo(u, v)
    b.g.stroke()
  }
  if (playing && p >= LANDS.shoot && s.good) boom(b, placeOf(s.distance), p, LANDS.shoot, 110)
}

const water = (b: Brush, s: Strike, p: number) => {
  if (p <= 0.1 || p >= 0.75) return
  for (let i = 0; i < 18; i++) {
    const q = ((p - 0.1) * 2.4 + i / 18) % 1
    b.disc("#5bb7e6", lerp(112, placeOf(s.distance) + ((i * 17) % 50) - 25, q), lerp(200, GROUND, q * q), 6)
  }
}

const strike = (b: Brush, s: Strike, playing: boolean, p: number, t: number) => {
  if (s.k === "fire") stone(b, s, playing, p)
  if (s.k === "shoot") arrow(b, s, playing, p)
  if (s.k === "pour" && playing) water(b, s, p)
  if (s.k === "idle")
    for (const [x, y] of [
      [36, 230],
      [96, 260],
      [64, 180]
    ] as const)
      b.frame("fire", 128, beat(t, 100, 7), x, y, 100)
  const said = s.k === "idle" ? 0 : s.k === "open" ? 0.3 : s.k === "pour" ? 0.6 : 0.75
  if (!s.good && (!playing || p > said)) b.bubble(complaint(s), placeOf(s.distance), GROUND - 84, "#ffd0d0")
}

/** One mark for each one of the wave: still to come, done, or missed. */
const marks = (b: Brush, { day, past, now, p }: Look<FortDay, FortEvent>) => {
  const over = now !== null && p > 0.7 ? [...past, now] : past
  day.wave.forEach((_, i) => {
    const last = over.filter((e): e is Strike => e.i === i && e.k !== "come").at(-1)
    const x = WIDTH - 26 - (day.wave.length - 1 - i) * 36
    const state = last === undefined || (last.good && !defeated(last)) ? "?" : last.good ? "✓" : "×"
    b.disc(state === "×" ? "#c8323a" : state === "✓" ? "#2c8a4b" : "#f3efe0", x, 28, 14)
    b.text(state, x, 29, 18, state === "?" ? "#17262b" : "#fff", "center", 700)
  })
}

export const drawFort: SceneOf<FortDay, FortEvent> = (b, look) => {
  const { past, now, p, t, at } = look
  const s = now ?? past.at(-1) ?? null
  land(b)
  tower(b, at, now, s?.k === "open" && (now === null || p > LANDS.open), p, t)
  catapult(b, now?.k === "fire", p)
  if (s === null) b.text("Хтось іде…", 600, 250, 21)
  else {
    visitor(b, s, now !== null, p, t)
    if (s.k !== "come") strike(b, s, now !== null, p, t)
  }
  b.snow(t, 50, 14)
  marks(b, look)
}
