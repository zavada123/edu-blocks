import { useEffect, useMemo, useRef, useState } from "react"
import { judgeLand, placeOf, PLACES } from "../../core/land2/places.ts"
import { furthest, isPlaceOpen, isStageOpen, isWon, type Land2Save } from "../../core/land2/save.ts"
import type { ClothEvent, Place, PlaceId, Shown } from "../../core/land2/types.ts"
import { Book } from "./Book.tsx"
import { loadSprites } from "./brush.ts"
import "../theme.css"
import "../python.css"
import "./land2.css"
import { makeSound } from "./sound.ts"
import { type Mode, StageScreen, towelCode } from "./StageScreen.tsx"

/**
 * «Земля коду 2.0»: a story in six chapters. Each chapter is a place with its own game, and the player's Python program
 * runs it: a till, bells, a needle, a tower. The page keeps the progress (`initial`, `onSave`).
 */

export interface CodeLand2Props {
  /** Where the asset packs are, with a slash at the end: `/packs/`. */
  readonly packs: string
  readonly initial: Land2Save
  readonly onSave: (save: Land2Save) => void
  /** Shows the button that opens every stage: for people who look the game over. */
  readonly review?: boolean
}

interface Where {
  readonly place: PlaceId
  readonly at: number
  readonly mode: Mode
}

const FIRST_PLACE: PlaceId = "road"
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

const startAt = (save: Land2Save): Where => {
  const { last } = save
  if (last !== null && isStageOpen(save, last.place, last.at)) return { ...last, mode: "stage" }
  return { place: FIRST_PLACE, at: furthest(save, placeOf(FIRST_PLACE)), mode: "stage" }
}

const added = (keys: ReadonlyArray<string>, key: string): ReadonlyArray<string> => (keys.includes(key) ? keys : [...keys, key])
const isStitch = (e: Shown): e is Shown<ClothEvent> => e.k === "stitch"

const Chapters = ({ save, where, onPlace }: { readonly save: Land2Save; readonly where: Where; readonly onPlace: (place: Place) => void }) => (
  <nav className="l2-chapters" aria-label="Глави">
    {PLACES.map((place, i) => {
      const open = isPlaceOpen(save, place)
      const done = place.stages.filter((_, at) => isWon(save, place.id, at)).length
      return (
        <button
          key={place.id}
          type="button"
          className="l2-chapter"
          disabled={!open}
          aria-current={place.id === where.place ? "page" : undefined}
          onClick={() => onPlace(place)}
        >
          <span>
            {i + 1}. {place.name}
          </span>
          <small>{!open ? "ще закрито" : done > 0 ? `${done} із ${place.stages.length}` : place.idea}</small>
        </button>
      )
    })}
  </nav>
)

const Stages = ({ save, where, onGo }: { readonly save: Land2Save; readonly where: Where; readonly onGo: (at: number, mode: Mode) => void }) => {
  const place = placeOf(where.place)
  return (
    <nav className="l2-stages" aria-label="Рівні глави">
      {place.stages.map((stage, at) => {
        const open = isStageOpen(save, place.id, at)
        return (
          <button
            key={stage.name}
            type="button"
            className="l2-btn"
            disabled={!open}
            aria-current={where.mode !== "free" && at === where.at ? "step" : undefined}
            onClick={() => onGo(at, "stage")}
          >
            {at + 1}. {open ? stage.name : "Закрито"}
            {isWon(save, place.id, at) ? " ✓" : ""}
          </button>
        )
      })}
      {place.free !== undefined && (
        <button type="button" className="l2-btn" aria-current={where.mode === "free" ? "step" : undefined} onClick={() => onGo(where.at, "free")}>
          Свій твір
        </button>
      )}
    </nav>
  )
}

export const CodeLand2 = ({ packs, initial, onSave, review = false }: CodeLand2Props) => {
  const [save, setSave] = useState(initial)
  const [where, setWhere] = useState<Where>(() => startAt(initial))
  // A stage opens anew each time the player goes to it, even to the same one.
  const [visit, setVisit] = useState(0)
  const [bookOpen, setBookOpen] = useState(false)
  const [loud, setLoud] = useState(true)
  const [calm] = useState(() => matchMedia(REDUCED_MOTION).matches)
  const sprites = useMemo(() => loadSprites(packs), [packs])
  const [sound] = useState(makeSound)
  useEffect(() => () => sound.close(), [sound])

  const saveRef = useRef(onSave)
  saveRef.current = onSave
  useEffect(() => {
    if (save !== initial) saveRef.current(save)
  }, [save, initial])

  const pattern = towelCode(save)
  const towel = useMemo(() => judgeLand(placeOf("cloth"), pattern, { at: 0, free: true })[0]?.events.filter(isStitch) ?? [], [pattern])

  const go = (place: PlaceId, at: number, mode: Mode) => {
    setWhere({ place, at, mode })
    setVisit((n) => n + 1)
    setSave((s) => ({ ...s, last: { place, at } }))
  }
  const next = () => {
    const place = placeOf(where.place)
    if (where.at < place.stages.length - 1) return go(where.place, where.at + 1, "stage")
    const chapter = PLACES[PLACES.indexOf(place) + 1]
    if (chapter === undefined) return go("cloth", 0, "free")
    go(chapter.id, furthest(save, chapter), "stage")
  }

  return (
    <div className="l2-root">
      <header className="l2-head">
        <h1>Земля коду 2.0</h1>
        <button type="button" className="l2-btn l2-open-book" onClick={() => setBookOpen(true)}>
          Книга майстрів
        </button>
      </header>
      <Chapters save={save} where={where} onPlace={(place) => go(place.id, furthest(save, place), "stage")} />
      <Stages save={save} where={where} onGo={(at, mode) => go(where.place, at, mode)} />
      <StageScreen
        key={visit}
        place={placeOf(where.place)}
        at={where.at}
        mode={where.mode}
        save={save}
        sprites={sprites}
        sound={sound}
        calm={calm}
        loud={loud}
        towel={towel}
        onLoud={() => {
          sound.setLoud(!loud)
          setLoud(!loud)
        }}
        onCode={(key, code) => setSave((s) => ({ ...s, codes: { ...s.codes, [key]: code } }))}
        onWon={(key) => setSave((s) => ({ ...s, won: added(s.won, key) }))}
        onSeen={(key) => setSave((s) => ({ ...s, seen: added(s.seen, key) }))}
        onNext={next}
      />
      {review && !save.allOpen && (
        <button type="button" className="l2-btn l2-review" onClick={() => setSave((s) => ({ ...s, allOpen: true }))}>
          Відкрити всі рівні для перегляду
        </button>
      )}
      {bookOpen && (
        <Book
          save={save}
          onClose={() => setBookOpen(false)}
          onReread={(place, at) => {
            setBookOpen(false)
            go(place, at, "reread")
          }}
        />
      )}
    </div>
  )
}
