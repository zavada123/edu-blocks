import { type KeyboardEvent, useMemo, useRef, useState } from "react"
import { before, commandsOf, placeOf, stageOf, startOf } from "../../core/land2/places.ts"
import { freeKey, isWon, type Land2Save, stageKey } from "../../core/land2/save.ts"
import { type Line, STORY } from "../../core/land2/story.ts"
import type { ClothEvent, Place } from "../../core/land2/types.ts"
import { PYTHON_METHODS, type PythonMethod } from "../../core/python/api.ts"
import { type CodeEditorApi, CodeEditor } from "../code/CodeEditor.tsx"
import type { Sprites } from "./brush.ts"
import { Field } from "./Field.tsx"
import type { Sound } from "./sound.ts"
import { pictureAt, Talk } from "./Talk.tsx"
import { type Run, useRun } from "./useRun.ts"

/** One stage: the field with the talk or the messages under it, and the program beside it. */

/** What the player looks at: a stage, «Свій твір» of its place, or its talk once more from the Book. */
export type Mode = "stage" | "free" | "reread"

export interface StageScreenProps {
  readonly place: Place
  readonly at: number
  readonly mode: Mode
  readonly save: Land2Save
  readonly sprites: Sprites
  readonly sound: Sound
  readonly calm: boolean
  readonly loud: boolean
  readonly towel: ReadonlyArray<ClothEvent>
  readonly onLoud: () => void
  readonly onCode: (key: string, code: string) => void
  readonly onWon: (key: string) => void
  readonly onSeen: (key: string) => void
  /** The talk after the stage is over: the next stage, the next chapter, or free play at the end. */
  readonly onNext: () => void
}

const NO_METHODS: ReadonlyArray<PythonMethod> = []
/** The hero walks only on the road. */
const ROAD_METHODS = PYTHON_METHODS.filter((m) => ["move", "turn_left", "turn_right"].includes(m.name))
const MELODY: Line = ["robot", "А чуєте дзвони? Це та мелодія, яку колись склав ти."]

/** A chip that is a whole command stands on a line of its own; any other goes where the cursor is. */
const isCommand = (chip: string): boolean => /:$|^\w+ = |^\w+\.\w+\(|^\w+\(\)$/.test(chip)

const helloOf = (place: Place, at: number, free: boolean): string => {
  if (free) return "Натисни «Запустити»."
  if (place.id === "bells") return "Спершу натисни «Послухати», а потім запусти свою програму."
  if (place.id === "cloth" && at === 0) return "Запусти програму й порівняй два малюнки."
  return "Запусти програму й подивись, що не так."
}

interface TalkNow {
  readonly lines: ReadonlyArray<Line>
  readonly endLabel: string
  readonly then: () => void
}

/** The talk of the stage and the one after it. */
const useTalk = ({ place, at, mode, save, onSeen, onNext }: StageScreenProps, key: string, endLabel: string) => {
  const story = STORY[place.id].stages[at]
  const [line, setLine] = useState(0)
  const hush = () => setTalk(null)
  const opening = (): TalkNow => ({
    lines: [...(story?.before ?? []), ...(place.id === "own" && at === 0 && save.codes[freeKey("bells")] !== undefined ? [MELODY] : [])],
    endLabel: "Почати рівень",
    then: () => {
      onSeen(key)
      hush()
    }
  })
  const first = (): TalkNow | null => {
    if (mode === "free") return null
    if (mode === "reread") return { lines: [...(story?.before ?? []), ...(story?.after ?? [])], endLabel: "Закрити", then: hush }
    return save.seen.includes(key) ? null : opening()
  }
  const [talk, setTalk] = useState<TalkNow | null>(first)
  const show = (next: TalkNow) => {
    setLine(0)
    setTalk(next)
  }
  return {
    talk,
    picture: talk === null ? null : pictureAt(talk.lines, line),
    setLine,
    hush,
    greet: () => show(opening()),
    finish: () => show({ lines: story?.after ?? [], endLabel, then: onNext })
  }
}

const nextLabel = (place: Place, at: number): string => {
  if (at < place.stages.length - 1) return "Наступний рівень"
  return place.id === "own" ? "До свого твору" : "Наступна глава"
}

/** In a growing game the next stage opens with the program that the player already wrote. */
const programOf = ({ place, at, save, mode }: StageScreenProps): string => {
  if (mode === "free") return place.free?.start ?? ""
  const from = before(place, at)
  const own = from === null || !isWon(save, from[0], from[1]) ? undefined : save.codes[stageKey(from[0], from[1])]
  return stageOf(place, at).start ?? own ?? startOf(place, at)
}

/** The days, the variables and the message of the run. */
const Report = ({ run, days }: { readonly run: Run; readonly days: ReadonlyArray<string> }) => {
  const { view } = run
  const dayClass = (i: number): string => {
    const mark = view.marks[i]
    if (mark !== undefined) return mark ? "l2-day l2-ok" : "l2-day l2-no"
    return i === view.day ? "l2-day l2-on" : "l2-day"
  }
  return (
    <>
      <div className="l2-info">
        {days.length > 1 && (
          <div className="l2-row" role="list" aria-label="Дні">
            {days.map((label, i) => (
              <span key={i} role="listitem" className={dayClass(i)}>
                {label}
                {view.marks[i] === undefined ? "" : view.marks[i] ? " ✓" : " ×"}
              </span>
            ))}
          </div>
        )}
        {view.boxes.length > 0 && (
          <div className="l2-row" role="list" aria-label="Змінні">
            {view.boxes.map((box) => (
              <span key={box.name} role="listitem" className={`l2-box l2-box-${box.kind}`}>
                {box.name} = {box.value}
              </span>
            ))}
          </div>
        )}
      </div>
      <p className={`l2-say l2-say-${view.message.tone}`} role="status">
        {view.message.text}
      </p>
    </>
  )
}

const Size = ({ code, limit }: { readonly code: string; readonly limit: number }) => {
  const size = commandsOf(code)
  if (size === null) return null
  return (
    <p className={size > limit ? "l2-size l2-size-over" : "l2-size"}>
      Команд: {size} із {limit}
    </p>
  )
}

export const StageScreen = (props: StageScreenProps) => {
  const { place, at, mode, save, sound, calm, onCode, onWon } = props
  const free = mode === "free"
  const stage = stageOf(place, at)
  const key = free ? freeKey(place.id) : stageKey(place.id, at)
  const start = programOf(props)
  const [code, setCode] = useState(() => save.codes[key] ?? start)
  const editor = useRef<CodeEditorApi | null>(null)
  const talking = useTalk(props, key, nextLabel(place, at))
  const [done, setDone] = useState(false)
  const run = useRun({
    place,
    at,
    free,
    calm,
    sound,
    hello: helloOf(place, at, free),
    onDone: () => {
      if (free) return "Готово. Зміни щось і запусти ще раз."
      onWon(key)
      setDone(true)
      return `${stage.won} У тебе нова сторінка Книги.`
    }
  })
  const { view } = run
  const day = stage.days[view.day] ?? stage.days[0]
  const tools = useMemo(() => stage.tools ?? place.tools ?? {}, [stage, place])

  const change = (next: string) => {
    setCode(next)
    onCode(key, next)
    run.forget()
  }
  const write = (next: string, message: string) => {
    setDone(false)
    run.stop(message)
    editor.current?.replace(next)
  }
  const toggle = () => {
    if (view.running) return run.stop("Зупинено.")
    talking.hush()
    setDone(false)
    run.start(code)
  }
  const onKeys = (e: KeyboardEvent) => {
    if (e.key !== "Enter" || !(e.ctrlKey || e.metaKey)) return
    e.preventDefault()
    e.stopPropagation()
    toggle()
  }
  const line = view.line === null ? null : (code.split("\n")[view.line - 1]?.trim() ?? null)
  if (day === undefined) return null

  return (
    <div className="l2-play">
      <section className="l2-stage" aria-label="Поле">
        <Field
          place={place}
          at={at}
          free={free}
          day={day}
          won={isWon(save, place.id, at)}
          motion={run.motion}
          picture={talking.picture}
          towel={props.towel}
          sprites={props.sprites}
          calm={calm}
        />
        {talking.talk !== null ? (
          <Talk
            key={talking.talk.endLabel}
            lines={talking.talk.lines}
            sprites={props.sprites}
            endLabel={talking.talk.endLabel}
            onLine={talking.setLine}
            onEnd={talking.talk.then}
          />
        ) : (
          <div className="l2-under">
            {line !== null && (
              <code className="l2-now">
                {view.line}: {line}
              </code>
            )}
            <Report run={run} days={free ? [] : stage.days.map((d) => d.label)} />
            {done && (
              <button type="button" className="l2-btn l2-next" onClick={talking.finish}>
                Що було далі?
              </button>
            )}
          </div>
        )}
      </section>
      <section className="l2-side" aria-label="Програма" onKeyDownCapture={onKeys}>
        <p className="l2-about">
          {free ? "Тут немає правильної відповіді. Візьми готовий приклад, зміни в ньому числа й подивись, що вийде." : stage.about}
        </p>
        <div className="l2-editor">
          <CodeEditor
            initial={code}
            methods={place.id === "road" ? ROAD_METHODS : NO_METHODS}
            tools={tools}
            large={false}
            runLine={view.wrong ? null : view.line}
            errorLine={view.wrong ? view.line : null}
            onChange={change}
            onReady={(api) => {
              editor.current = api
            }}
          />
        </div>
        {!free && stage.limit !== undefined && <Size code={code} limit={stage.limit} />}
        <div className="l2-row" role="group" aria-label={free ? "Приклади" : "Готові шматочки коду"}>
          {free
            ? place.free?.samples.map((sample) => (
                <button
                  key={sample.name}
                  type="button"
                  className="l2-btn l2-chip"
                  onClick={() => write(sample.code, "Запусти приклад, а потім зміни його.")}
                >
                  {sample.name}
                </button>
              ))
            : stage.chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className="l2-btn l2-chip"
                  onClick={() => (isCommand(chip) ? editor.current?.insert(chip) : editor.current?.insertInline(chip))}
                >
                  {chip}
                </button>
              ))}
        </div>
        <div className="l2-row">
          <button type="button" className="l2-btn l2-go" onClick={toggle}>
            {view.running ? "Стоп" : "Запустити"}
          </button>
          {!free && place.id === "bells" && (
            <button type="button" className="l2-btn" onClick={run.listen}>
              Послухати
            </button>
          )}
          {!free && (
            <button
              type="button"
              className="l2-btn"
              onClick={() => {
                talking.hush()
                run.say({ text: stage.hint, tone: "plain" })
              }}
            >
              Підказка
            </button>
          )}
          {!free && (
            <button type="button" className="l2-btn" onClick={() => write(stage.solution, "Це готова програма. Запусти її.")}>
              Розв'язок
            </button>
          )}
          {!free && (
            <button
              type="button"
              className="l2-btn"
              onClick={() => {
                run.stop(helloOf(place, at, free))
                talking.greet()
              }}
            >
              Розмова
            </button>
          )}
          <button type="button" className="l2-btn" title="Зсунути рядок або вибрані рядки праворуч" onClick={() => editor.current?.indent()}>
            Зсунути →
          </button>
          <button type="button" className="l2-btn" onClick={() => write(start, "Повернув початкову програму.")}>
            Спочатку
          </button>
          <button type="button" className="l2-btn" aria-pressed={props.loud} onClick={props.onLoud}>
            {props.loud ? "Звук є" : "Без звуку"}
          </button>
        </div>
      </section>
    </div>
  )
}

/** The pattern that hangs in the player's shop: their own one, or the diamond until there is one. */
export const towelCode = (save: Land2Save): string => save.codes[freeKey("cloth")] ?? placeOf("cloth").free?.start ?? ""
