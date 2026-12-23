import type { PictureId } from "../../core/land2/story.ts"
import { beat, type Brush, HEIGHT, WIDTH } from "./brush.ts"
import { drawBelfry, drawHouses, drawLand, drawWindmill } from "./scenery.ts"

/** The pictures of the story. They take the place of the field while someone tells it. */

const SNOW_HILLS = "#e6eef7"
const PERSON_CELL = 16

const robot = (b: Brush, x: number, y: number, size: number) => b.part("robot", [0, 0, PERSON_CELL, PERSON_CELL], [x, y, size, size])
const baba = (b: Brush, x: number, y: number, size: number) => b.part("person-old-woman", [0, 0, PERSON_CELL, PERSON_CELL], [x, y, size, size])
const bookAt = (b: Brush, x: number, y: number, size: number) => b.part("book", [0, 0, 16, 16], [x, y, size, size])

const page = ({ g, rect }: Brush, x: number, y: number, turn: number) => {
  g.save()
  g.translate(x, y)
  g.rotate(turn)
  rect("#fbf3dc", -11, -14, 22, 28, 2)
  for (let i = 0; i < 4; i++) rect("#8a7a55", -7, -9 + i * 6, 14, 2)
  g.restore()
}

/** The room on the top of the belfry, with the Book on its stand or without it. */
const shelf = (b: Brush, full: boolean) => {
  b.rect("#3a2a1e", 0, 0, WIDTH, HEIGHT)
  for (let i = 0; i < 10; i++) b.rect("#46331f", i * 76, 0, 70, HEIGHT)
  b.rect(full ? "#17305c" : "#a9c0d3", 250, 40, 220, 170, 8)
  for (let i = 0; i < 24; i++) b.disc("#fff", 258 + ((i * 71) % 204), 48 + ((i * 37) % 154), 2)
  b.rect("#7a5636", 300, 290, 120, 130, 4)
  b.rect("#94633a", 270, 268, 180, 26, 6)
  if (full) bookAt(b, 312, 176, 96)
}

const cavern = ({ g, rect, shape }: Brush) => {
  rect("#23202b", 0, 0, WIDTH, HEIGHT)
  for (let i = 0; i < 12; i++) {
    shape(i % 2 === 1 ? "#2d2937" : "#37323f", () => {
      g.moveTo(i * 66 - 20, 0)
      g.lineTo(i * 66 + 60, 0)
      g.lineTo(i * 66 + 16, 60 + ((i * 37) % 70))
    })
  }
  rect("#3b3644", 0, 340, WIDTH, 80)
}

const oven = (b: Brush, hot: boolean, t: number) => {
  b.rect("#8d5a48", 276, 170, 168, 176, 12)
  b.rect("#74473a", 316, 60, 88, 116)
  b.rect("#15121a", 306, 240, 108, 90, 40)
  if (!hot) return
  b.disc("rgba(255,170,60,.22)", 360, 280, 230)
  for (const [i, dx] of [-26, 0, 26].entries()) b.frame("fire", 128, beat(t + i * 200, 100, 7), 360 + dx, 284, 100)
}

const openBook = (b: Brush, t: number, emptyPage: boolean) => {
  const { g, rect, text } = b
  rect("#3a2a1e", 0, 0, WIDTH, HEIGHT)
  const glow = g.createRadialGradient(360, 210, 40, 360, 210, 380)
  glow.addColorStop(0, "rgba(255,206,110,.55)")
  glow.addColorStop(1, "rgba(255,206,110,0)")
  g.fillStyle = glow
  g.fillRect(0, 0, WIDTH, HEIGHT)
  rect("#6e2f22", 84, 52, 552, 320, 12)
  rect("#fbf3dc", 98, 62, 258, 298, 6)
  rect("#fbf3dc", 364, 62, 258, 298, 6)
  rect("#d8c79b", 352, 62, 16, 298)
  const record = (x: number, title: string, rows: ReadonlyArray<string>) => {
    text(title, x, 96, 27, "#8e2028", "left", 700)
    rows.forEach((row, i) => text(row, x, 142 + i * 42, 23, "#3a2a1e", "left"))
  }
  record(116, "Дзвони", ["задзвони: до", "задзвони: сі", "повтори 4 рази"])
  if (!emptyPage) return record(382, "Млин", ["поки є зерно:", "крути колесо", "сип борошно"])
  g.globalAlpha = b.calm ? 0.6 : 0.5 + Math.sin(t / 500) * 0.3
  text("Твоя сторінка", 493, 210, 26, "#8a7a55")
  g.globalAlpha = 1
}

const night = (b: Brush, t: number) => {
  drawLand(b, "#0b1428", "#26375c", SNOW_HILLS)
  b.g.globalAlpha = 0.55
  drawHouses(b, false, t)
  b.g.globalAlpha = 1
  drawBelfry(b, 360, 372, false, t)
  // Only a small shadow with the Book: the player has to guess who it is.
  const x = b.calm ? 520 : 440 + ((t / 14) % 330)
  const y = 372 - Math.abs(Math.sin(t / 110)) * 8
  b.oval("#070b15", x, y - 14, 17, 21)
  b.disc("#070b15", x + 5, y - 38, 13)
  b.shape("#070b15", (g) => {
    g.moveTo(x - 6, y - 42)
    g.lineTo(x - 18, y - 52)
    g.lineTo(x - 2, y - 50)
  })
  bookAt(b, x + 8, y - 36, 32)
  for (let i = 0; i < 9; i++) {
    const q = b.calm ? i / 9 : (t / 2600 + i / 9) % 1
    page(b, x - 20 - q * 420, y - 50 - Math.sin(q * 5 + i) * 70 - q * 90, q * 9 + i)
  }
  b.snow(t, 150, 5)
}

const PAINT: Readonly<Record<PictureId, (b: Brush, t: number, emptyPage: boolean) => void>> = {
  village: (b, t) => {
    drawLand(b, "#2a4a7d", "#d99a6a", SNOW_HILLS)
    drawHouses(b, true, t)
    drawBelfry(b, 360, 372, true, t)
    drawWindmill(b, 500, 372, b.calm ? 0 : t / 900, true)
    b.snow(t, 40, 30)
  },
  book: openBook,
  guard: (b) => {
    shelf(b, true)
    robot(b, 500, 236, 150)
  },
  stand: (b) => {
    shelf(b, false)
    b.frame("knight", 192, 0, 160, 300, 330)
    robot(b, 500, 236, 150)
  },
  night,
  morning: (b, t) => {
    drawLand(b, "#9fb4c6", "#d5e0e9", SNOW_HILLS)
    drawHouses(b, false, t)
    drawBelfry(b, 360, 372, false, t)
    drawWindmill(b, 500, 372, 0.5, false)
    b.frame("knight", 192, beat(t, 140, 6), 268, 350, 170, true)
    baba(b, 160, 322, 60)
    b.snow(t, 70, 14)
  },
  cave: (b, t) => {
    cavern(b)
    oven(b, false, t)
    for (const [x, size] of [
      [170, 150],
      [236, 110],
      [520, 130],
      [590, 100]
    ] as const)
      b.frame("goblin", 192, beat(t + x * 90, 90, 2), x, 330, size, x > 360)
    b.rect("rgba(90,140,200,.22)", 0, 0, WIDTH, HEIGHT)
  },
  stove: (b, t) => {
    cavern(b)
    oven(b, true, t)
    for (const [x, size] of [
      [120, 150],
      [236, 110],
      [600, 100]
    ] as const)
      b.frame("goblin", 192, beat(t, 150, 6), x, 332, size, x > 360)
    b.frame("knight", 192, beat(t, 140, 6), 500, 320, 200, true)
    baba(b, 156, 304, 62)
    robot(b, 552, 304, 62)
  },
  years: (b, t) => {
    drawLand(b, "#8cc9e8", "#eaf6e0", "#7bbf5a")
    drawHouses(b, true, t)
    drawBelfry(b, 360, 372, true, t)
    drawWindmill(b, 500, 372, b.calm ? 0 : t / 900, true)
    b.frame("knight", 192, beat(t, 140, 6), 268, 350, 170, true)
    b.frame("goblin", 192, beat(t, 150, 6), 420, 366, 130, true)
  }
}

/** `emptyPage`: the last page of the Book, which the player writes. */
export const paintPicture = (b: Brush, id: PictureId, t: number, emptyPage: boolean): void => PAINT[id](b, t, emptyPage)
