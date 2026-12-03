import { isEstateLevel } from "../core/estate.ts"
import { isFarmLevel } from "../core/farm.ts"
import type { Level } from "../core/level.ts"
import { heroLevelOf } from "../core/xp.ts"
import { chapterLabel, chapterOf } from "../levels/chapters.ts"
import { HEROES } from "../core/heroes.ts"
import { Coin } from "./Coin.tsx"
import { ArtIcon } from "./ArtIcon.tsx"
import { HERO_ART } from "./art.ts"
import type { Skin } from "./stage/draw.ts"

/** Stars of the levels the student has passed, by level id. The app knows them; the bar shows the chapter's. */
export type Progress = Readonly<Record<string, number>>

/**
 * The levels of the chapter as squares: passed, this one, still ahead. When the app can open a level, the other
 * squares are buttons that open it.
 */
const ChapterLevels = ({
  ids,
  current,
  progress,
  onLevel
}: {
  readonly ids: ReadonlyArray<string>
  readonly current: string
  readonly progress: Progress
  readonly onLevel: ((levelId: string) => void) | undefined
}) => {
  const place = ids.indexOf(current) + 1
  return (
    <ol className="eb-hud-levels" aria-label={`Рівень ${place} з ${ids.length}`}>
      {ids.map((id, i) => {
        const done = (progress[id] ?? 0) > 0
        const now = id === current
        const kind = now ? "eb-hud-dot eb-hud-dot-now" : done ? "eb-hud-dot eb-hud-dot-done" : "eb-hud-dot"
        if (onLevel === undefined || now) {
          return (
            <li key={id} className={kind} aria-hidden={onLevel === undefined ? true : undefined} aria-current={now ? "step" : undefined}>
              {i + 1}
            </li>
          )
        }
        return (
          <li key={id}>
            <button type="button" className={`${kind} eb-hud-dot-go`} onClick={() => onLevel(id)} aria-label={`Рівень ${i + 1}${done ? ", пройдено" : ""}`} title={`Рівень ${i + 1}`}>
              {i + 1}
            </button>
          </li>
        )
      })}
    </ol>
  )
}

/** The hero's portrait, level and XP to the next level, and the coins when the app keeps them. */
const HeroBadge = ({
  skin,
  total,
  coins,
  onPickHero
}: {
  readonly skin: Skin
  readonly total: number
  readonly coins: number | undefined
  readonly onPickHero: (() => void) | undefined
}) => {
  const hero = heroLevelOf(total)
  const share = hero.next === null ? 1 : (total - hero.from) / (hero.next - hero.from)
  const name = HEROES.find((h) => h.id === skin)?.name ?? ""
  const portrait = (
    <span className="eb-avatar" aria-hidden="true">
      <ArtIcon id={HERO_ART[skin]} size={36} />
    </span>
  )
  return (
    <div className="eb-hud-hero">
      {onPickHero === undefined ? (
        portrait
      ) : (
        <button type="button" className="eb-hud-pick" onClick={onPickHero} aria-label={`Герой: ${name}. Змінити героя`} title="Змінити героя">
          {portrait}
          <span className="eb-hud-pick-label" aria-hidden="true">
            Змінити
          </span>
        </button>
      )}
      <div className="eb-hud-xp">
        <div className="eb-hud-xp-line">
          <span>
            {name} · рівень {hero.level}
          </span>
          <b>
            {total}
            {hero.next === null ? "" : ` / ${hero.next}`} XP
          </b>
        </div>
        <div className="eb-bar" role="img" aria-label={`Рівень героя ${hero.level}, ${total} XP${hero.next === null ? "" : ` з ${hero.next}`}`}>
          <span style={{ width: `${Math.round(share * 100)}%` }} />
        </div>
      </div>
      {coins !== undefined && (
        <p className="eb-hud-coins" aria-label={`Монет: ${coins}`}>
          <Coin /> {coins}
        </p>
      )}
    </div>
  )
}

/**
 * The bar over the game: the way back to the map, the chapter with its levels, the hero with the XP, and at the right
 * end the button of the full screen. A level outside the course (a teacher's task) shows its title instead of the
 * chapter.
 */
export const Hud = ({
  level,
  skin,
  xpTotal,
  coinsTotal,
  progress,
  onMap,
  onLevel,
  onPickHero,
  full,
  onFull
}: {
  readonly level: Level
  readonly skin: Skin
  /** The hero's XP; without it the hero part is not shown. */
  readonly xpTotal: number | undefined
  /** The student's coins; without them no coins are shown. */
  readonly coinsTotal: number | undefined
  readonly progress: Progress
  readonly onMap: (() => void) | undefined
  /** Opens another level of the chapter; without it the squares of the levels are only a picture. */
  readonly onLevel: ((levelId: string) => void) | undefined
  /** Opens the choice of the hero; without it the portrait is only a picture. */
  readonly onPickHero: (() => void) | undefined
  /** The game covers the screen now. */
  readonly full: boolean
  /** Opens or leaves the full screen. */
  readonly onFull: () => void
}) => {
  const chapter = chapterOf(level.id)
  return (
    <header className="eb-hud">
      {onMap !== undefined && (
        <button type="button" className="eb-btn eb-btn-wood eb-btn-small" onClick={onMap}>
          ← Мапа
        </button>
      )}
      <div className="eb-hud-chapter">
        <p className="eb-hud-title">{chapter !== undefined ? `${chapterLabel(chapter)} · ${chapter.title}` : isEstateLevel(level.id) || isFarmLevel(level.id) ? level.title : "Завдання"}</p>
        {chapter !== undefined && <ChapterLevels ids={chapter.levels} current={level.id} progress={progress} onLevel={onLevel} />}
      </div>
      {xpTotal !== undefined && <HeroBadge skin={skin} total={xpTotal} coins={coinsTotal} onPickHero={onPickHero} />}
      <button
        type="button"
        className="eb-btn eb-btn-icon eb-btn-small eb-hud-full"
        onClick={onFull}
        aria-pressed={full}
        aria-label={full ? "Вийти з повного екрана" : "На весь екран"}
        title={full ? "Вийти з повного екрана (Esc)" : "На весь екран"}
      >
        <span aria-hidden="true">{full ? "⤡" : "⛶"}</span>
      </button>
    </header>
  )
}
