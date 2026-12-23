import { isPlaceId, placeOf, PLACES } from "./places.ts"
import type { Place, PlaceId } from "./types.ts"

/** What the player has done. The page keeps it as text (`encodeLand2`, `decodeLand2`). */
export interface Land2Save {
  /** The program of each stage by its key (`stageKey`, `freeKey`). */
  readonly codes: Readonly<Record<string, string>>
  /** Keys of the stages that are done. */
  readonly won: ReadonlyArray<string>
  /** Keys of the stages whose talk the player has seen. */
  readonly seen: ReadonlyArray<string>
  /** Where the player was last time. */
  readonly last: { readonly place: PlaceId; readonly at: number } | null
  /** Every stage is open, to look at the game without playing it through. */
  readonly allOpen: boolean
}

export const NEW_LAND2_SAVE: Land2Save = { codes: {}, won: [], seen: [], last: null, allOpen: false }

export const stageKey = (place: PlaceId, at: number): string => `${place}-${at}`
export const freeKey = (place: PlaceId): string => `${place}-free`

export const isWon = (save: Land2Save, place: PlaceId, at: number): boolean => save.won.includes(stageKey(place, at))
export const isStageOpen = (save: Land2Save, place: PlaceId, at: number): boolean => save.allOpen || at === 0 || isWon(save, place, at - 1)

/** A chapter opens after the one before it, so nobody starts in the middle of the story. */
export const isPlaceOpen = (save: Land2Save, place: Place): boolean => {
  const previous = PLACES[PLACES.indexOf(place) - 1]
  return (
    save.allOpen ||
    previous === undefined ||
    isWon(save, previous.id, previous.stages.length - 1) ||
    place.stages.some((_, i) => isWon(save, place.id, i))
  )
}

/** The first stage of the place that is not done yet, or its last one. */
export const furthest = (save: Land2Save, place: Place): number => {
  const n = place.stages.findIndex((_, i) => !isWon(save, place.id, i))
  return n < 0 ? place.stages.length - 1 : n
}

const isRecord = (v: unknown): v is Readonly<Record<string, unknown>> => typeof v === "object" && v !== null && !Array.isArray(v)
const texts = (v: unknown): ReadonlyArray<string> => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [])

const lastOf = (v: unknown): Land2Save["last"] => {
  if (!isRecord(v) || typeof v.place !== "string" || !isPlaceId(v.place) || typeof v.at !== "number") return null
  return placeOf(v.place).stages[v.at] === undefined ? null : { place: v.place, at: v.at }
}

/** Reads a kept save. Text that is not a save, or a part of it that is broken, counts as a new one. */
export const decodeLand2 = (text: string | null): Land2Save => {
  if (text === null) return NEW_LAND2_SAVE
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return NEW_LAND2_SAVE
  }
  if (!isRecord(raw)) return NEW_LAND2_SAVE
  const codes = isRecord(raw.codes)
    ? Object.fromEntries(Object.entries(raw.codes).filter((e): e is [string, string] => typeof e[1] === "string"))
    : {}
  return { codes, won: texts(raw.won), seen: texts(raw.seen), last: lastOf(raw.last), allOpen: raw.allOpen === true }
}

export const encodeLand2 = (save: Land2Save): string => JSON.stringify(save)
