import { PyError } from "../python/errors.ts"
import { repr, typeName, type Value } from "../python/values.ts"
import type { Day, Emit, RunOf, World } from "./types.ts"

/** The run stops because the day went wrong, not because the program has a mistake in its code. */
export class Stop {
  constructor(readonly text: string) {}
}

export const fail = (text: string): never => {
  throw new Stop(text)
}

export const oneArg = (call: string, args: ReadonlyArray<Value>, line: number, sample: string): Value => {
  if (args.length !== 1) throw new PyError(`У дужках ${call}() має бути одне значення: ${sample}`, line)
  return args[0] ?? null
}

export const noArgs = (call: string, args: ReadonlyArray<Value>, line: number): void => {
  if (args.length > 0) throw new PyError(`У дужках ${call}() нічого писати не треба`, line)
}

export const wholeNumber = (call: string, value: Value, line: number): number => {
  if (typeof value === "string") throw new PyError(`Для ${call}() потрібне число, а ${repr(value)} це текст. Перетвори його на число: int(…)`, line)
  if (typeof value !== "number" || !Number.isInteger(value)) throw new PyError(`Для ${call}() потрібне ціле число, а тут ${typeName(value)}`, line)
  return value
}

type DayOf<K extends Day["kind"]> = Extract<Day, { readonly kind: K }>

/** The rules of a place get only the days of their own kind. */
export const rulesFor =
  <K extends Day["kind"]>(kind: K, make: (day: DayOf<K>, emit: Emit, run: RunOf) => World) =>
  (day: Day, emit: Emit, run: RunOf): World => {
    if (day.kind !== kind) throw new Error(`A day of ${day.kind} in the place of ${kind}`)
    return make(day as DayOf<K>, emit, run)
  }
