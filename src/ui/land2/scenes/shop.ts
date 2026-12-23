import { THREADS } from "../../../core/land2/cloth.ts"
import { PEOPLE, type Person } from "../../../core/land2/people.ts"
import type { ClothEvent, ShopDay, ShopEvent, Shown } from "../../../core/land2/types.ts"
import { beat, type Brush, ease, HEIGHT, lerp, WIDTH } from "../brush.ts"
import type { Look } from "../look.ts"

/** The till: the knight behind the counter, goods on the shelves, and a queue of customers. */

/** How much the shop has grown: the stages of Panas's shop go from 0 to 3, the stages of the player's own shop from 4. */
export const OWN_SHOP = 4
const HAS_RYE = 2
const HAS_BAGELS = 3
const HAS_CAT = 5
const HAS_HONEY = 6

const GOODS_WORDS: Readonly<Record<string, string>> = { білий: "Білого", житній: "Житнього", бублик: "Бубликів", мед: "Меду" }
const BAD = "#ffd0d0"
const GOOD = "#d5f2dc"
const GAP = 88
const FIRST_X = 374
const MAX_PROMPT = 26

const loaf = (b: Brush, x: number, y: number, dark: boolean) => {
  b.oval(dark ? "#7a4a22" : "#d58b35", x, y, 19, 13)
  for (const d of [-9, 0, 9]) b.rect(dark ? "#b98a55" : "#f2c27a", x + d - 2, y - 7, 4, 8, 2)
}

const bagel = ({ g }: Brush, x: number, y: number) => {
  g.strokeStyle = "#c47a2c"
  g.lineWidth = 8
  g.beginPath()
  g.arc(x, y, 11, 0, Math.PI * 2)
  g.stroke()
}

const shelves = (b: Brush, step: number) => {
  b.rect("#7a4d2a", 20, 84, 250, 10)
  for (let i = 0; i < 5; i++) loaf(b, 50 + i * 46, 70, false)
  if (step === 1) return
  b.rect("#7a4d2a", 20, 150, 250, 10)
  for (let i = 0; i < 5; i++) {
    const x = 50 + i * 46
    if (step >= HAS_HONEY && i > 2) b.part("honey", [0, 0, 16, 16], [x - 17, 117, 34, 34])
    else if (step >= HAS_BAGELS) bagel(b, x, 134)
    else loaf(b, x, 136, step === HAS_RYE)
  }
}

const prices = (b: Brush, step: number) => {
  const signs: ReadonlyArray<string> =
    step < HAS_RYE
      ? ["Хліб: 12"]
      : ["Білий: 12", "Житній: 10", ...(step >= HAS_BAGELS ? ["Бублик: 5"] : []), ...(step >= HAS_HONEY ? ["Мед: 30"] : [])]
  b.rect("#2b4a3a", 300, 22, 172, 24 + signs.length * 30, 6)
  signs.forEach((sign, i) => b.text(sign, 386, 47 + i * 30, 23, i === 3 ? "#ffe08a" : "#fff", "center", 700))
}

/** The towel that the player embroidered. */
const towelOnWall = (b: Brush, towel: ReadonlyArray<ClothEvent>) => {
  b.rect("#7a4d2a", 486, 24, 82, 6, 2)
  b.rect("#fbf8f0", 492, 30, 70, 84)
  for (const s of towel) b.rect(THREADS[s.color], 495 + s.x * 7, 36 + s.y * 7, 6, 6)
  for (let i = 0; i < 9; i++) b.rect("#c8202f", 494 + i * 8, 114, 3, 8)
}

/** 20 years later the knight has a gray moustache. */
const keeper = (b: Brush, old: boolean) => {
  b.frame("knight", 192, 0, 118, 224, 260)
  if (!old) return
  b.shape("#eef1f2", (g) => {
    g.moveTo(122, 232)
    g.quadraticCurveTo(100, 226, 94, 246)
    g.quadraticCurveTo(110, 246, 122, 238)
    g.quadraticCurveTo(136, 246, 152, 244)
    g.quadraticCurveTo(144, 226, 122, 232)
  })
}

const room = (b: Brush, { t, towel }: Look<ShopDay, ShopEvent>, step: number) => {
  b.rect("#b98552", 0, 0, WIDTH, HEIGHT)
  for (let i = 0; i < 9; i++) b.rect("#a87646", i * 80, 0, 3, 330)
  shelves(b, step)
  prices(b, step)
  if (step >= HAS_CAT) {
    b.rect("#7a4d2a", 560, 150, 130, 10)
    b.part("cat", [beat(t, 700, 2) * 16, 0, 16, 16], [590, 92, 60, 60])
  }
  if (step >= OWN_SHOP) towelOnWall(b, towel)
  b.rect("#8d8272", 0, 330, WIDTH, 90)
  for (let i = 0; i < 9; i++) b.rect("#7f7566", i * 90, 330, 3, 90)
  keeper(b, step >= OWN_SHOP)
  b.rect("#6b4423", 20, 284, 300, 100, 4)
  b.rect("#94633a", 10, 272, 320, 22, 4)
}

const coins = (b: Brush, count: number, x: number) => {
  for (let i = 0; i < Math.min(count, 36); i++) b.part("coin", [0, 0, 7, 7], [x + Math.floor(i / 6) * 17, 254 - (i % 6) * 5, 18, 18])
}

/** The event after which a customer goes home. */
const ends = (e: ShopEvent): boolean => e.k === "change" || e.k === "refuse" || (e.k === "total" && e.last)
const isGood = (e: ShopEvent): boolean => e.k === "ask" || e.good

const queue = (b: Brush, { day, now, p, t }: Look<ShopDay, ShopEvent>, first: number) => {
  const leaving = now !== null && ends(now) && isGood(now) ? ease(Math.max(0, p * 2 - 1)) : 0
  day.line.forEach((who, i) => {
    if (i < first) return
    const n = i - first
    const walks = n === 0 && leaving > 0
    const from = FIRST_X + n * GAP
    const x = lerp(from, n === 0 ? WIDTH + 60 : from - GAP, leaving)
    const y = 236 + (b.calm ? 0 : Math.sin(t / 300 + i) * 2)
    b.oval("rgba(0,0,0,.2)", x + 40, 330, 34, 8)
    const { face } = PEOPLE[who]
    if (face === null) b.frame("goblin", 192, walks ? 7 + beat(t, 100, 6) : beat(t, 140, 6), x + 40, y + 62, 200, !walks)
    else b.part(`person-${face}`, [walks ? 48 : 32, walks && beat(t, 150, 2) === 1 ? 16 : 0, 16, 16], [x - 8, y - 2, 96, 96])
  })
}

/** What the till and the customer say. A wrong answer stays on the field after the run. */
const talk = (b: Brush, e: Shown<ShopEvent>, person: Person, playing: boolean, p: number) => {
  const till = (words: string) => b.bubble(words, 140, 178)
  const customer = (words: string, color = "#ffe9b0") => b.bubble(words, 414, 226, color)
  if (e.k === "ask") {
    if (playing && p < 0.4) return till(e.prompt === "" ? "…?" : e.prompt.slice(0, MAX_PROMPT))
    customer(e.part === "kind" ? (GOODS_WORDS[e.answer] ?? e.answer) : person[e.part](e.answer))
    return coins(b, e.coins, 226)
  }
  const waits = e.k === "total" && !e.last
  if (!playing && e.good && !waits) return
  if (e.k === "total") {
    till(`З вас ${e.sum}`)
    if (!e.good) return customer(person.bad, BAD)
    if (!e.last) return
    coins(b, e.sum, 226)
    if (p > 0.4) customer(person.ok, GOOD)
    return
  }
  if (e.k === "change") {
    till(e.good ? "Ваша решта!" : `Решта ${e.change}?`)
    if (e.change > 0) coins(b, e.change, lerp(226, 300, Math.min(1, p * 2)))
    if (!e.good) customer(person.bad, BAD)
    else if (p > 0.4) customer(person.ok, GOOD)
    return
  }
  till("Вибачте, не вистачає")
  if (!e.good) customer("Але ж вистачає!", BAD)
  else if (p > 0.4) customer(person.poor)
}

/** `step` is how much the shop has grown (`OWN_SHOP`). */
export const drawShop = (b: Brush, look: Look<ShopDay, ShopEvent>, step: number): void => {
  const { day, past, now, p } = look
  room(b, look, step)
  const first = now?.at ?? past.filter((e) => ends(e) && isGood(e)).length
  const nearest = day.line[first]
  if (nearest !== undefined) b.text(PEOPLE[nearest].name, 414, 356, 20, "#fff", "center", 700)
  queue(b, look, first)
  const e = now ?? past.at(-1) ?? null
  const speaker = e === null ? undefined : day.queue[e.at]
  if (e !== null && speaker !== undefined) talk(b, e, PEOPLE[speaker.who], now !== null, p)
  b.text(`У черзі: ${Math.max(0, day.line.length - first)}`, WIDTH - 16, 28, 21, "#fff", "right", 700)
  if (step >= OWN_SHOP) b.text(`Виторг: ${e?.earned ?? 0}`, WIDTH - 16, 58, 21, "#ffe08a", "right", 700)
}
