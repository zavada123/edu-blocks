import { useEffect, useRef } from "react"
import { PLACES } from "../../core/land2/places.ts"
import { isWon, type Land2Save } from "../../core/land2/save.ts"
import { STORY } from "../../core/land2/story.ts"
import type { PlaceId } from "../../core/land2/types.ts"

/** «Книга майстрів»: the pages the player has brought back, each with its talk to read again. */
export const Book = ({
  save,
  onReread,
  onClose
}: {
  readonly save: Land2Save
  readonly onReread: (place: PlaceId, at: number) => void
  readonly onClose: () => void
}) => {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => ref.current?.showModal(), [])
  const pages = PLACES.flatMap((place) => place.stages.map((_, at) => isWon(save, place.id, at)))
  return (
    <dialog ref={ref} className="l2-book" aria-labelledby="l2-book-title" onClose={onClose}>
      <header className="l2-head">
        <h2 id="l2-book-title">Книга майстрів</h2>
        <button type="button" className="l2-btn l2-quiet" onClick={() => ref.current?.close()}>
          Закрити
        </button>
      </header>
      <p className="l2-count">
        Сторінок знайдено: {pages.filter(Boolean).length} із {pages.length}
      </p>
      {PLACES.map((place) => (
        <section key={place.id}>
          <h3>{STORY[place.id].title}</h3>
          <p className="l2-question">{STORY[place.id].question}</p>
          <ol>
            {STORY[place.id].stages.map((story, at) =>
              isWon(save, place.id, at) ? (
                <li key={at}>
                  {story.page}{" "}
                  <button type="button" className="l2-btn l2-quiet l2-small" onClick={() => onReread(place.id, at)}>
                    Перечитати
                  </button>
                </li>
              ) : (
                <li key={at} className="l2-lost">
                  Сторінку ще не знайдено
                </li>
              )
            )}
          </ol>
        </section>
      ))}
    </dialog>
  )
}
