import { type PointerEvent, type RefObject, useEffect, useRef } from "react"
import type { PictureId } from "../../core/land2/story.ts"
import type { BellEvent, ClothEvent, Day, FortEvent, Place, Point, RoadEvent, ShopEvent, Shown } from "../../core/land2/types.ts"
import { type Brush, HEIGHT, makeBrush, type Sprites, WIDTH } from "./brush.ts"
import type { Look } from "./look.ts"
import { paintPicture } from "./pictures.ts"
import { drawBells } from "./scenes/bells.ts"
import { drawCloth } from "./scenes/cloth.ts"
import { drawFort } from "./scenes/fort.ts"
import { drawRoad } from "./scenes/road.ts"
import { drawShop, OWN_SHOP } from "./scenes/shop.ts"
import type { Motion } from "./useRun.ts"

/** The field of the game: the place with the run on it, or a picture of the story. */

/** A day and its events are of the same place: the rules of the place made them. */
const lookOf = <D extends Day, E>(look: Look, day: D): Look<D, E> => ({
  ...look,
  day,
  past: look.past as unknown as ReadonlyArray<Shown<E>>,
  now: look.now as unknown as Shown<E> | null
})

const drawPlace = (b: Brush, look: Look, place: Place) => {
  const { day } = look
  switch (day.kind) {
    case "road":
      return drawRoad(b, lookOf<typeof day, RoadEvent>(look, day))
    case "shop":
      return drawShop(b, lookOf<typeof day, ShopEvent>(look, day), place.id === "own" ? look.at + OWN_SHOP : look.at)
    case "bells":
      return drawBells(b, lookOf<typeof day, BellEvent>(look, day))
    case "cloth":
      return drawCloth(b, lookOf<typeof day, ClothEvent>(look, day))
    case "fort":
      return drawFort(b, lookOf<typeof day, FortEvent>(look, day))
  }
}

export interface FieldProps {
  readonly place: Place
  readonly at: number
  readonly free: boolean
  readonly day: Day
  readonly won: boolean
  readonly motion: RefObject<Motion>
  readonly picture: PictureId | null
  readonly towel: ReadonlyArray<ClothEvent>
  readonly sprites: Sprites
  readonly calm: boolean
}

export const Field = (props: FieldProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef<Point | null>(null)
  const latest = useRef(props)
  latest.current = props

  useEffect(() => {
    const g = canvasRef.current?.getContext("2d") ?? null
    if (g === null) return
    const brush = makeBrush(g, props.sprites, props.calm)
    let request = 0
    const paint = (t: number) => {
      const { place, at, free, day, won, motion, picture, towel } = latest.current
      const { past, now, since, length, over } = motion.current
      g.clearRect(0, 0, WIDTH, HEIGHT)
      if (picture !== null) paintPicture(brush, picture, t, place.id === "own")
      else {
        const p = now === null ? 1 : Math.min(1, (performance.now() - since) / length)
        drawPlace(brush, { day, past, now, p, t, at, free, over, won, pointer: pointer.current, towel }, place)
      }
      request = requestAnimationFrame(paint)
    }
    request = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(request)
  }, [props.sprites, props.calm])

  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    pointer.current = [((e.clientX - box.left) * WIDTH) / box.width, ((e.clientY - box.top) * HEIGHT) / box.height]
  }
  // A touch ends at once, but the numbers of the cell must stay to be read.
  const leave = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "mouse") pointer.current = null
  }
  return (
    <canvas
      ref={canvasRef}
      className="l2-field"
      width={WIDTH}
      height={HEIGHT}
      role="img"
      aria-label={`Сцена: ${props.place.name}`}
      onPointerMove={point}
      onPointerDown={point}
      onPointerLeave={leave}
    />
  )
}
