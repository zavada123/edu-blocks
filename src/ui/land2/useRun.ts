import { type RefObject, useCallback, useEffect, useRef, useState } from "react"
import { type DayResult, judgeLand, stageOf } from "../../core/land2/places.ts"
import type { LandEvent, Place, Shown } from "../../core/land2/types.ts"
import type { Box } from "../../core/python/boxes.ts"
import type { Sound } from "./sound.ts"

/** Plays the run of a program on the field: event by event, day by day. */

/** What the field shows now. It changes many times a second, so it is not a state of React. */
export interface Motion {
  readonly past: ReadonlyArray<Shown>
  readonly now: Shown | null
  /** When `now` started (`performance.now()`), and how long it goes, in milliseconds. */
  readonly since: number
  readonly length: number
  readonly over: boolean
}
const STILL: Motion = { past: [], now: null, since: 0, length: 1, over: false }

export type Tone = "plain" | "good" | "bad"
export interface Message {
  readonly text: string
  readonly tone: Tone
}

export interface RunView {
  readonly running: boolean
  readonly day: number
  /** Whether each day that has been played is right. */
  readonly marks: ReadonlyArray<boolean>
  readonly line: number | null
  readonly wrong: boolean
  readonly boxes: ReadonlyArray<Box>
  readonly message: Message
}

const LENGTH: Readonly<Record<LandEvent["k"], number>> = {
  step: 340,
  turn: 260,
  ring: 420,
  stitch: 190,
  fire: 1700,
  shoot: 1200,
  pour: 1500,
  open: 1500,
  idle: 1300,
  come: 1500,
  ask: 1400,
  total: 1300,
  change: 1300,
  refuse: 1300
}
/** A queue goes faster than one customer. */
const QUEUE_LENGTH: Partial<Record<LandEvent["k"], number>> = { ask: 850, total: 900, change: 1000, refuse: 1000 }
/** A whole pattern takes no longer than this. */
const CLOTH_TIME = 7000
const BETWEEN_DAYS = 450
const CALM_SPEED = 0.4
const NEXT_DAY_SPEED = 0.6
/** From this stage the customers of Panas have been seen enough times. */
const FAST_SHOP_FROM = 2

const lengthOf = (event: LandEvent, place: Place, at: number, day: number, events: number, calm: boolean): number => {
  const inQueue = place.id === "own" || (place.id === "shop" && at >= FAST_SHOP_FROM)
  const usual =
    event.k === "stitch" ? Math.min(LENGTH.stitch, CLOTH_TIME / events) : ((inQueue ? QUEUE_LENGTH[event.k] : undefined) ?? LENGTH[event.k])
  return usual * (calm ? CALM_SPEED : day > 0 ? NEXT_DAY_SPEED : 1)
}

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))
const plain = (text: string): Message => ({ text, tone: "plain" })
const viewOf = (message: Message): RunView => ({ running: false, day: 0, marks: [], line: null, wrong: false, boxes: [], message })

export interface Run {
  readonly view: RunView
  readonly motion: RefObject<Motion>
  readonly start: (source: string) => void
  /** Plays the tune of a stage of bells as it must sound. */
  readonly listen: () => void
  readonly stop: (message: string) => void
  readonly say: (message: Message) => void
  /** The program has changed: the marks in it are of the old one. */
  readonly forget: () => void
}

export const useRun = (options: {
  readonly place: Place
  readonly at: number
  readonly free: boolean
  readonly calm: boolean
  readonly sound: Sound
  readonly hello: string
  /** Every day is right. Gives the words for the player. */
  readonly onDone: () => string
}): Run => {
  const { place, at, free, calm, sound, hello } = options
  const [view, setView] = useState<RunView>(() => viewOf(plain(hello)))
  const motion = useRef<Motion>(STILL)
  // The number of the run that plays now. A run that sees another number stops.
  const turn = useRef(0)
  const onDone = useRef(options.onDone)
  onDone.current = options.onDone
  useEffect(
    () => () => {
      turn.current += 1
    },
    []
  )

  const begin = useCallback((message: Message, running: boolean): number => {
    motion.current = STILL
    setView({ ...viewOf(message), running })
    turn.current += 1
    return turn.current
  }, [])

  /** Plays one event. False when another run has started meanwhile. */
  const play = useCallback(
    async (event: Shown, length: number, me: number, high: boolean): Promise<boolean> => {
      motion.current = { ...motion.current, now: event, since: performance.now(), length }
      sound.play(event, high)
      await wait(length)
      if (me !== turn.current) return false
      motion.current = { ...motion.current, past: [...motion.current.past, event], now: null }
      return true
    },
    [sound]
  )

  const playDay = useCallback(
    async (result: DayResult, day: number, me: number): Promise<boolean> => {
      const { days } = stageOf(place, at)
      const label = days[day]?.label ?? ""
      motion.current = STILL
      setView((v) => ({
        ...v,
        day,
        line: null,
        message: plain(free ? "Слухай і дивись." : days.length < 2 ? "Програма працює…" : place.id === "shop" ? `Біля прилавка: ${label}` : label)
      }))
      const today = days[day]
      const high = !free && today?.kind === "bells" && today.high
      for (const event of result.events) {
        const wrong = "good" in event && !event.good
        setView((v) => ({ ...v, line: event.line === 0 ? null : event.line, wrong, boxes: event.boxes.length > 0 ? event.boxes : v.boxes }))
        if (!(await play(event, lengthOf(event, place, at, day, result.events.length, calm), me, high))) return false
      }
      return true
    },
    [place, at, free, calm, play]
  )

  const start = useCallback(
    async (source: string) => {
      sound.wake()
      const me = begin(plain("Програма працює…"), true)
      const results = judgeLand(place, source, { at, free })
      for (const [day, result] of results.entries()) {
        if (!(await playDay(result, day, me))) return
        const boxes = result.boxes
        if (!result.ok) {
          motion.current = { ...motion.current, over: true }
          const marked = !result.inCode && !free
          setView((v) => ({
            ...v,
            running: false,
            line: result.line,
            wrong: true,
            boxes: boxes.length > 0 ? boxes : v.boxes,
            marks: marked ? [...v.marks, false] : v.marks,
            message: { text: result.text ?? "", tone: "bad" }
          }))
          return
        }
        setView((v) => ({ ...v, line: null, boxes: boxes.length > 0 ? boxes : v.boxes, marks: [...v.marks, true] }))
        if (day < results.length - 1) await wait(BETWEEN_DAYS)
        if (me !== turn.current) return
      }
      if (!free) sound.win()
      const text = onDone.current()
      setView((v) => ({ ...v, running: false, message: { text, tone: "good" } }))
    },
    [place, at, free, sound, begin, playDay]
  )

  const listen = useCallback(async () => {
    const day = stageOf(place, at).days[0]
    if (day?.kind !== "bells") return
    sound.wake()
    const me = begin(plain("Так має звучати мелодія."), true)
    for (const note of day.tune) {
      if (!(await play({ k: "ring", note, good: true, line: 0, boxes: [] }, LENGTH.ring, me, day.high))) return
    }
    begin(plain("Тепер запусти свою програму й порівняй."), false)
  }, [place, at, sound, begin, play])

  return {
    view,
    motion,
    start: useCallback((source) => void start(source), [start]),
    listen: useCallback(() => void listen(), [listen]),
    stop: useCallback((message) => void begin(plain(message), false), [begin]),
    say: useCallback((message) => setView((v) => ({ ...v, message })), []),
    forget: useCallback(() => setView((v) => (v.line === null || v.running ? v : { ...v, line: null, wrong: false })), [])
  }
}
