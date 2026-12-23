import { type Brush, HEIGHT, WIDTH } from "./brush.ts"

/** Parts of the village that more than one picture shows. */

export const drawBelfry = (b: Brush, x: number, y: number, ringing: boolean, t: number): void => {
  const { g, rect, shape, disc } = b
  rect("#8a5a34", x - 34, y - 190, 68, 190)
  for (let i = 0; i < 6; i++) rect("#7a4d2a", x - 34, y - 30 - i * 26, 68, 3)
  rect("#22304a", x - 26, y - 182, 52, 58, 4)
  rect("#3c2613", x - 9, y - 40, 18, 40, 3)
  shape("#5e2f27", () => {
    g.moveTo(x - 48, y - 188)
    g.lineTo(x, y - 238)
    g.lineTo(x + 48, y - 188)
  })
  shape("#eef4fb", () => {
    g.moveTo(x - 48, y - 192)
    g.lineTo(x, y - 244)
    g.lineTo(x + 48, y - 192)
    g.lineTo(x + 34, y - 196)
    g.lineTo(x, y - 230)
    g.lineTo(x - 34, y - 196)
  })
  g.save()
  g.translate(x, y - 180)
  g.rotate(ringing && !b.calm ? Math.sin(t / 220) * 0.35 : 0)
  shape("#d99a2b", () => {
    g.moveTo(-8, 4)
    g.quadraticCurveTo(0, -4, 8, 4)
    g.quadraticCurveTo(9, 28, 18, 38)
    g.lineTo(-18, 38)
    g.quadraticCurveTo(-9, 28, -8, 4)
  })
  disc("#5b3a12", 0, 41, 4)
  g.restore()
}

export const drawWindmill = (b: Brush, x: number, y: number, turn: number, lit: boolean): void => {
  const { g, rect, shape } = b
  shape("#7a5636", () => {
    g.moveTo(x - 26, y)
    g.lineTo(x - 16, y - 92)
    g.lineTo(x + 16, y - 92)
    g.lineTo(x + 26, y)
  })
  shape("#5e2f27", () => {
    g.moveTo(x - 24, y - 90)
    g.lineTo(x, y - 118)
    g.lineTo(x + 24, y - 90)
  })
  rect(lit ? "#ffd766" : "#2b2f3a", x - 7, y - 60, 14, 16, 2)
  g.save()
  g.translate(x, y - 88)
  g.rotate(turn)
  for (let i = 0; i < 4; i++) {
    g.rotate(Math.PI / 2)
    rect("#d9c9a8", 4, -8, 58, 15)
    rect("#6b4423", 0, -2, 64, 4)
  }
  g.restore()
}

const HOUSES = [
  ["house-yellow", 40, 196],
  ["house-blue", 170, 214],
  ["house-yellow", 590, 206]
] as const

/** Three houses. A lit house has light in it and smoke over the chimney. */
export const drawHouses = (b: Brush, lit: boolean, t: number): void => {
  HOUSES.forEach(([name, x, y], k) => {
    b.whole(name, x, y, 0.8)
    if (!lit) return
    b.disc("rgba(255,206,84,.4)", x + 51, y + 118, 44)
    for (let i = 0; i < 4; i++) {
      const rise = b.calm ? 0 : (t / 60 + k * 5) % 16
      b.disc(`rgba(255,255,255,${0.5 - i * 0.1})`, x + 74 + i * 7, y + 18 - i * 16 - rise, 6 + i * 3)
    }
  })
}

/** The sky from `top` to `low`, and two hills. */
export const drawLand = (b: Brush, top: string, low: string, hills: string): void => {
  const sky = b.g.createLinearGradient(0, 0, 0, HEIGHT)
  sky.addColorStop(0, top)
  sky.addColorStop(1, low)
  b.g.fillStyle = sky
  b.g.fillRect(0, 0, WIDTH, HEIGHT)
  b.oval(hills, 180, 440, 420, 130)
  b.oval(hills, 600, 440, 360, 120)
}
