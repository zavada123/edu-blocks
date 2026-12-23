import { PEOPLE } from "../../core/land2/people.ts"

/** Drawing on the field of «Земля коду 2.0»: sprites from the asset packs and simple shapes. */

export const WIDTH = 720
export const HEIGHT = 420

const SWORDS = "tiny-swords"
const NINJA = "ninja-adventure"
const character = (folder: string): string => `${NINJA}/actor/character/${folder}/sprite-sheet.png`
const face = (folder: string): string => `${NINJA}/actor/character/${folder}/faceset.png`

/** Every picture of the game by its name here. The files are in the public (CC0) packs of `assets/`. */
const FILES = {
  knight: `${SWORDS}/units/warrior/blue.png`,
  archer: `${SWORDS}/units/archer/blue.png`,
  goblin: `${SWORDS}/units/goblin-tnt/red.png`,
  torch: `${SWORDS}/units/goblin-torch/red.png`,
  chief: `${SWORDS}/units/goblin-torch/purple.png`,
  sheep: `${SWORDS}/resources/sheep.png`,
  tree: `${SWORDS}/resources/tree.png`,
  tower: `${SWORDS}/buildings/tower-blue.png`,
  "house-blue": `${SWORDS}/buildings/house-blue.png`,
  "house-yellow": `${SWORDS}/buildings/house-yellow.png`,
  explosion: `${SWORDS}/effects/explosion.png`,
  fire: `${SWORDS}/effects/fire.png`,
  book: `${NINJA}/items/object/book.png`,
  honey: `${NINJA}/items/food/honey.png`,
  coin: `${NINJA}/items/treasure/gold-coin.png`,
  cat: `${NINJA}/actor/animal/cat/sprite-sheet.png`,
  robot: character("robot-grey"),
  "face-baba": face("old-woman"),
  "face-robot": face("robot-grey"),
  "face-panas": face("old-man2"),
  "face-solomia": face("woman"),
  "face-child": face("villager4")
} as const

export type SpriteName = keyof typeof FILES | `person-${string}`

const PERSON_FILES: ReadonlyArray<readonly [SpriteName, string]> = Object.values(PEOPLE).flatMap((p) =>
  p.face === null ? [] : [[`person-${p.face}`, character(p.face)] as const]
)

export type Sprites = ReadonlyMap<string, HTMLImageElement>

/** Starts loading every picture. `packs` is where the asset packs are. */
export const loadSprites = (packs: string): Sprites =>
  new Map(
    [...Object.entries(FILES), ...PERSON_FILES].map(([name, file]) => {
      const img = new Image()
      img.src = packs + file
      return [name, img]
    })
  )

const ready = (img: HTMLImageElement | undefined): img is HTMLImageElement => img !== undefined && img.complete && img.naturalWidth > 0

export type Shape = readonly [x: number, y: number, w: number, h: number]

export interface Brush {
  readonly g: CanvasRenderingContext2D
  /** The player asked for less motion: snow and flags stand still. */
  readonly calm: boolean
  readonly rect: (color: string, x: number, y: number, w: number, h: number, r?: number) => void
  readonly disc: (color: string, x: number, y: number, r: number) => void
  readonly oval: (color: string, x: number, y: number, rx: number, ry: number) => void
  readonly text: (words: string | number, x: number, y: number, size?: number, color?: string, align?: CanvasTextAlign, weight?: number) => void
  /** Words of somebody: the tail of the bubble points to `x`. */
  readonly bubble: (words: string, x: number, y: number, color?: string) => void
  /** A part of a picture (`from`) in a place of the field (`to`). */
  readonly part: (name: SpriteName, from: Shape, to: Shape, flip?: boolean) => void
  /** A frame of a sheet of square cells, with its centre at `x`, `y`. */
  readonly frame: (name: SpriteName, cell: number, n: number, x: number, y: number, size: number, flip?: boolean) => void
  readonly whole: (name: SpriteName, x: number, y: number, scale: number) => void
  /** A filled outline. */
  readonly shape: (color: string, draw: (g: CanvasRenderingContext2D) => void) => void
  readonly snow: (t: number, flakes: number, slowness: number) => void
}

const FONT = '"Edu Text", "Segoe UI", system-ui, sans-serif'
const INK = "#17262b"

export const makeBrush = (g: CanvasRenderingContext2D, sprites: Sprites, calm: boolean): Brush => {
  const shape: Brush["shape"] = (color, draw) => {
    g.fillStyle = color
    g.beginPath()
    draw(g)
    g.fill()
  }
  const rect: Brush["rect"] = (color, x, y, w, h, r = 0) => shape(color, () => g.roundRect(x, y, w, h, r))
  const disc: Brush["disc"] = (color, x, y, r) => shape(color, () => g.arc(x, y, r, 0, Math.PI * 2))
  const oval: Brush["oval"] = (color, x, y, rx, ry) => shape(color, () => g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2))
  const text: Brush["text"] = (words, x, y, size = 16, color = INK, align = "center", weight = 600) => {
    g.font = `${weight} ${size}px ${FONT}`
    g.textAlign = align
    g.textBaseline = "middle"
    g.fillStyle = color
    g.fillText(String(words), x, y)
  }
  const bubble: Brush["bubble"] = (words, x, y, color = "#fff") => {
    g.font = `600 20px ${FONT}`
    const w = g.measureText(words).width + 24
    const left = Math.min(WIDTH - w - 6, Math.max(6, x - w / 2))
    rect(color, left, y - 34, w, 34, 8)
    shape(color, () => {
      g.moveTo(x - 7, y - 1)
      g.lineTo(x + 7, y - 1)
      g.lineTo(x, y + 9)
    })
    text(words, left + w / 2, y - 16, 20)
  }
  const part: Brush["part"] = (name, from, [x, y, w, h], flip = false) => {
    const img = sprites.get(name)
    if (!ready(img)) return
    g.imageSmoothingEnabled = false
    g.save()
    g.translate(flip ? x + w : x, y)
    if (flip) g.scale(-1, 1)
    g.drawImage(img, ...from, 0, 0, w, h)
    g.restore()
  }
  const frame: Brush["frame"] = (name, cell, n, x, y, size, flip = false) => {
    const img = sprites.get(name)
    if (!ready(img)) return
    const columns = Math.max(1, Math.floor(img.naturalWidth / cell))
    part(name, [(n % columns) * cell, Math.floor(n / columns) * cell, cell, cell], [x - size / 2, y - size / 2, size, size], flip)
  }
  const whole: Brush["whole"] = (name, x, y, scale) => {
    const img = sprites.get(name)
    if (ready(img)) part(name, [0, 0, img.naturalWidth, img.naturalHeight], [x, y, img.naturalWidth * scale, img.naturalHeight * scale])
  }
  const snow: Brush["snow"] = (t, flakes, slowness) => {
    for (let i = 0; i < flakes; i++) {
      disc("#fff", (i * 97 + (calm ? 0 : t / slowness)) % WIDTH, (i * 53 + (calm ? 0 : t / (slowness + 4))) % HEIGHT, 1.5 + (i % 3))
    }
  }
  return { g, calm, rect, disc, oval, text, bubble, part, frame, whole, shape, snow }
}

export const ease = (p: number): number => p * p * (3 - 2 * p)
export const lerp = (a: number, b: number, p: number): number => a + (b - a) * p
/** The frame of a loop of `length` pictures that change every `ms`. */
export const beat = (t: number, ms: number, length: number): number => Math.floor(t / ms) % length
