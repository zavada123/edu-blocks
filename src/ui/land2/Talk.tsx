import { useEffect, useRef, useState } from "react"
import { type Line, type PictureId, type Speaker, SPEAKERS } from "../../core/land2/story.ts"
import type { Shape, Sprites, SpriteName } from "./brush.ts"

/** Somebody speaks: the face, the name and the words, one line at a time. */

/** The part of a picture that shows the face. A voice without a face has none. */
const FACES: Readonly<Record<Speaker, readonly [SpriteName, Shape] | null>> = {
  baba: ["face-baba", [0, 0, 38, 38]],
  robot: ["face-robot", [0, 0, 38, 38]],
  panas: ["face-panas", [0, 0, 38, 38]],
  solomia: ["face-solomia", [0, 0, 38, 38]],
  child: ["face-child", [0, 0, 38, 38]],
  knight: ["knight", [50, 40, 88, 88]],
  chief: ["chief", [50, 48, 88, 88]],
  buts: ["goblin", [50, 54, 84, 84]],
  kyrylo: ["person-noble", [0, 0, 16, 16]],
  halia: ["person-princess", [0, 0, 16, 16]],
  tale: null,
  who: null,
  book: null
}
const FACE_SIZE = 88

const Face = ({ who, sprites }: { readonly who: Speaker; readonly sprites: Sprites }) => {
  const ref = useRef<HTMLCanvasElement>(null)
  const face = FACES[who]
  useEffect(() => {
    const g = ref.current?.getContext("2d") ?? null
    const img = face === null ? undefined : sprites.get(face[0])
    if (g === null || face === null || img === undefined) return
    const paint = () => {
      g.imageSmoothingEnabled = false
      g.clearRect(0, 0, FACE_SIZE, FACE_SIZE)
      g.drawImage(img, ...face[1], 0, 0, FACE_SIZE, FACE_SIZE)
    }
    if (img.complete) return paint()
    img.addEventListener("load", paint, { once: true })
    return () => img.removeEventListener("load", paint)
  }, [face, sprites])
  return face === null ? null : <canvas ref={ref} className="l2-face" width={FACE_SIZE} height={FACE_SIZE} aria-hidden="true" />
}

/** The picture of a line: its own, or the one of the last line before it that names one. */
export const pictureAt = (lines: ReadonlyArray<Line>, i: number): PictureId | null =>
  lines.slice(0, i + 1).findLast((line) => line.length === 3)?.[2] ?? null

export const Talk = ({
  lines,
  sprites,
  endLabel,
  onLine,
  onEnd
}: {
  readonly lines: ReadonlyArray<Line>
  readonly sprites: Sprites
  /** The button of the last line. */
  readonly endLabel: string
  readonly onLine: (i: number) => void
  readonly onEnd: () => void
}) => {
  const [i, setI] = useState(0)
  const nextRef = useRef<HTMLButtonElement>(null)
  useEffect(() => nextRef.current?.focus({ preventScroll: true }), [])
  const line = lines[i]
  if (line === undefined) return null
  const last = i === lines.length - 1
  const next = () => {
    if (last) return onEnd()
    setI(i + 1)
    onLine(i + 1)
  }
  return (
    <div className="l2-talk">
      <Face who={line[0]} sprites={sprites} />
      <div className="l2-speech" aria-live="polite">
        <b className="l2-who">{SPEAKERS[line[0]]}</b>
        <p className="l2-words">{line[1]}</p>
      </div>
      <div className="l2-row l2-talk-buttons">
        <button ref={nextRef} type="button" className="l2-btn l2-go" onClick={next}>
          {last ? endLabel : "Далі"}
        </button>
        {!last && (
          <button type="button" className="l2-btn l2-quiet" onClick={onEnd}>
            Пропустити
          </button>
        )}
      </div>
    </div>
  )
}
