import type { Body, Expr, Stmt } from "../python/ast.ts"
import { type Box, boxesOf } from "../python/boxes.ts"
import { PyError } from "../python/errors.ts"
import { execute, Halt, type PyHost } from "../python/interpreter.ts"
import { parse } from "../python/parser.ts"
import type { Value } from "../python/values.ts"
import { bells } from "./bells.ts"
import { cloth } from "./cloth.ts"
import { DEFEND, fort, type Gate, isGate } from "./fort.ts"
import { fail, Stop } from "./kit.ts"
import { road } from "./road.ts"
import { own, shop } from "./shop.ts"
import type { Day, FortDay, Place, PlaceId, RunOf, Shown, Stage, World } from "./types.ts"

/** The places in the order of the story. */
export const PLACES: ReadonlyArray<Place> = [road, shop, bells, cloth, fort, own]

const BY_ID: Readonly<Record<PlaceId, Place>> = { road, shop, bells, cloth, fort, own }
export const placeOf = (id: PlaceId): Place => BY_ID[id]
export const isPlaceId = (id: string): id is PlaceId => Object.hasOwn(BY_ID, id)

export const stageOf = (place: Place, at: number): Stage => {
  const stage = place.stages[at]
  if (stage === undefined) throw new Error(`No stage ${at} in ${place.id}`)
  return stage
}

/** The stage whose program the next one goes on with: in a growing game it can be in an earlier place. */
export const before = (place: Place, at: number): readonly [PlaceId, number] | null => (at > 0 ? [place.id, at - 1] : (place.after ?? null))

/** The program a stage opens with: its own, or the solution of the stage before. */
export const startOf = (place: Place, at: number): string => {
  const { start } = stageOf(place, at)
  if (start !== undefined) return start
  const from = before(place, at)
  return from === null ? "" : stageOf(placeOf(from[0]), from[1]).solution
}

const count = (body: Body): number => body.reduce((n, s) => n + 1 + ("body" in s ? count(s.body) : 0) + ("orelse" in s ? count(s.orelse) : 0), 0)

/** How many commands a program has: a loop or an `if` is one, and so is each command inside it. Null: it has a mistake. */
export const commandsOf = (source: string): number | null => {
  try {
    return count(parse(source))
  } catch {
    return null
  }
}

/** What happened on one day. */
export interface DayResult {
  readonly ok: boolean
  /** What went wrong, or null. */
  readonly text: string | null
  readonly line: number | null
  /** The mistake is in the code itself, not in what the program did. */
  readonly inCode: boolean
  readonly events: ReadonlyArray<Shown>
  /** The variables when the program ended. */
  readonly boxes: ReadonlyArray<Box>
  readonly printed: ReadonlyArray<string>
}

const MAX_EVENTS = 300
const MAX_PRINTED = 40
const ENDLESS = "Програма працює без кінця. Перевір, чи цикл може закінчитися."
const ROAD_METHODS: ReadonlyArray<string> = ["move", "turn_left", "turn_right"]

// The tower calls the player's function itself. Before and after each call it reports to the rules (`Gate`) through a
// thing that no program can name.
const TOWER = "<вежа>"
const name = (id: string): Expr => ({ k: "name", id, line: 0 })
const literal = (value: string | number): Expr => (typeof value === "string" ? { k: "string", value, line: 0 } : { k: "number", value, line: 0 })
const callOf = (fn: Expr, ...args: ReadonlyArray<string | number>): Stmt => ({
  k: "expr",
  expr: { k: "call", fn, args: args.map(literal), line: 0 },
  line: 0
})
const towerCall = (method: string, ...args: ReadonlyArray<number>): Stmt =>
  callOf({ k: "attribute", object: name(TOWER), name: method, line: 0 }, ...args)

const defending = (day: FortDay): Body =>
  day.wave.flatMap(({ who, distance }, i) => [towerCall("come", i), callOf(name(DEFEND), who, distance), towerCall("leave")])

const visitorBoxes = (day: FortDay, i: number): ReadonlyArray<Box> => {
  const visitor = day.wave[i]
  return visitor === undefined
    ? []
    : [
        { name: "who", value: `"${visitor.who}"`, kind: "str" },
        { name: "distance", value: String(visitor.distance), kind: "int" }
      ]
}

const drive = (place: Place, day: Day, program: Body, run: RunOf): DayResult => {
  const events: Array<Shown> = []
  const printed: Array<string> = []
  let boxes: ReadonlyArray<Box> = []
  let visitor: ReadonlyArray<Box> | null = null
  let line = 0
  let globals: ReadonlyMap<string, Value> = new Map()
  const world: World = place.make(
    day,
    (event) => {
      if (events.length >= MAX_EVENTS) fail(ENDLESS)
      events.push({ ...event, line, boxes: visitor ?? boxesOf(globals) })
    },
    run
  )
  const result = (ok: boolean, text: string | null, at: number | null, inCode: boolean): DayResult => ({
    ok,
    text,
    line: at,
    inCode,
    events,
    boxes,
    printed
  })

  const tower = (gate: Gate, fortDay: FortDay, method: string, i: Value): null => {
    const who = typeof i === "number" ? fortDay.wave[i] : undefined
    line = 0
    if (method === "come" && who !== undefined && typeof i === "number") {
      visitor = visitorBoxes(fortDay, i)
      gate.come(i, who.who, who.distance)
    } else gate.leave()
    return null
  }

  const host: PyHost = {
    act: (action, at, g) => {
      globals = g
      line = at
      world.act?.(action)
    },
    sense: () => false,
    allows: (method) => place.id === "road" && ROAD_METHODS.includes(method.name),
    print: (text) => {
      if (printed.length < MAX_PRINTED) printed.push(text)
    },
    input: (prompt, at) => {
      line = at
      if (world.input === undefined) throw new PyError("Тут ніхто не відповідає на input()", at)
      return world.input(prompt, at)
    },
    stopped: (g) => {
      if (visitor === null) boxes = boxesOf(g)
    },
    tools: { ...(stageOf(place, run.at).tools ?? place.tools), ...(isGate(world) ? { [TOWER]: ["come", "leave"] } : {}) },
    tool: (call, at, g) => {
      globals = g
      if (call.tool === TOWER && isGate(world) && day.kind === "fort") return tower(world, day, call.method, call.args[0] ?? null)
      line = at
      return world.tool?.(call, at) ?? null
    }
  }

  const calls = day.kind === "fort" ? defending(day) : []
  try {
    const steps = execute([...program, ...calls], host)
    while (steps.next(false).done !== true);
    const missing = world.end()
    return result(missing === null, missing, null, false)
  } catch (e) {
    if (e instanceof Stop) return result(false, e.text, line === 0 ? null : line, false)
    if (e instanceof PyError) return result(false, e.message, e.line === 0 ? null : e.line, true)
    if (e instanceof Halt) return result(false, ENDLESS, null, true)
    throw e
  }
}

const refused = (text: string, line: number | null): ReadonlyArray<DayResult> => [
  { ok: false, text, line, inCode: true, events: [], boxes: [], printed: [] }
]

const parsed = (source: string): Body | PyError => {
  try {
    return parse(source)
  } catch (e) {
    if (e instanceof PyError) return e
    throw e
  }
}

/** Runs a program on every day of a stage. It stops at the first day that the program does not pass. */
export const judgeLand = (place: Place, source: string, run: RunOf): ReadonlyArray<DayResult> => {
  const program = parsed(source)
  if (program instanceof PyError) return refused(program.message, program.line)
  if (program.length === 0) return refused("Програма порожня.", null)
  const stage = stageOf(place, run.at)
  const size = count(program)
  if (!run.free && stage.limit !== undefined && size > stage.limit) {
    return refused(`Тут можна написати не більше ніж ${stage.limit} команд, а в тебе ${size}. Використай цикл.`, null)
  }
  if (place.id === "fort" && !program.some((s) => s.k === "def" && s.name === DEFEND)) {
    return refused(`У програмі немає функції ${DEFEND}. Почни її так: def ${DEFEND}(who, distance):`, null)
  }
  const results: Array<DayResult> = []
  for (const day of run.free ? stage.days.slice(0, 1) : stage.days) {
    const result = drive(place, day, program, run)
    results.push(result)
    if (!result.ok) break
  }
  return results
}

/** True when the program passes every day of the stage. */
export const passes = (place: Place, at: number, source: string): boolean => judgeLand(place, source, { at, free: false }).at(-1)?.ok === true
