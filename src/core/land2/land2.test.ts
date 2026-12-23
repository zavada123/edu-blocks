import { describe, expect, it } from "vitest"
import { PLACES, before, commandsOf, judgeLand, passes, placeOf, stageOf, startOf } from "./places.ts"
import { decodeLand2, encodeLand2, furthest, isPlaceOpen, isStageOpen, NEW_LAND2_SAVE, stageKey } from "./save.ts"
import { STORY } from "./story.ts"
import type { PlaceId } from "./types.ts"

const last = (id: PlaceId, at: number, source: string) => judgeLand(placeOf(id), source, { at, free: false }).at(-1)
const stages = PLACES.flatMap((place) => place.stages.map((stage, at) => ({ place, stage, at, title: `${place.id} ${at + 1} «${stage.name}»` })))

describe("stages of «Земля коду 2.0»", () => {
  it.each(stages)("$title: the solution passes and the opening program does not", ({ place, stage, at }) => {
    expect(last(place.id, at, stage.solution)).toMatchObject({ ok: true, text: null })
    expect(passes(place, at, startOf(place, at))).toBe(false)
  })

  it.each(stages)("$title: no program of an earlier stage of a growing game passes", ({ place, at }) => {
    for (let from = before(place, at); from !== null && stageOf(place, at).start === undefined; ) {
      const [id, n] = from
      expect(passes(place, at, stageOf(placeOf(id), n).solution)).toBe(false)
      from = stageOf(placeOf(id), n).start === undefined ? before(placeOf(id), n) : null
    }
  })

  it.each(stages)("$title: the solution fits the limit of commands", ({ stage }) => {
    expect(commandsOf(stage.solution)).toBeLessThanOrEqual(stage.limit ?? Infinity)
  })

  it("has a talk and a page of the Book for every stage", () => {
    for (const place of PLACES) {
      expect(STORY[place.id].stages).toHaveLength(place.stages.length)
      for (const s of STORY[place.id].stages) {
        expect(s.before.length).toBeGreaterThan(0)
        expect(s.after.length).toBeGreaterThan(0)
        expect(s.page).not.toBe("")
      }
    }
  })

  it("runs every free example to the end", () => {
    for (const place of PLACES) {
      for (const code of [place.free?.start, ...(place.free?.samples ?? []).map((s) => s.code)]) {
        if (code !== undefined) expect(judgeLand(place, code, { at: 0, free: true })).toMatchObject([{ ok: true }])
      }
    }
  })
})

describe("wrong programs", () => {
  it("names the customer and the numbers when the till counts wrong", () => {
    expect(last("shop", 0, "shop.total(12)")).toMatchObject({
      ok: false,
      inCode: false,
      text: "Каса ще не знає, скільки хлібин хоче покупець. Спершу спитай у нього."
    })
    expect(last("shop", 0, 'n = int(input("?"))\nshop.total(12)')?.text).toBe("Галя бере: хліб, 3 шт. по 12. Це коштує 36, а каса сказала 12.")
  })

  it("does not take the money before the price is known", () => {
    expect(last("shop", 1, 'n = int(input("?"))\nm = int(input("?"))')?.text).toContain("Спершу назви суму")
  })

  it("does not let the program guess the power of the catapult", () => {
    expect(last("fort", 0, "def defend(who, distance):\n    for p in range(30):\n        catapult.fire(p)")?.ok).toBe(false)
    expect(last("fort", 4, "def defend(who, distance):\n    for i in range(3):\n        catapult.fire(distance * 2)")?.ok).toBe(false)
  })

  it("asks for the function of the tower and keeps its things inside it", () => {
    expect(last("fort", 0, "catapult.fire(3)")?.text).toContain("немає функції defend")
    expect(last("fort", 0, "catapult.fire(3)\ndef defend(who, distance):\n    pass")).toMatchObject({ ok: false, line: 1 })
    expect(last("fort", 0, "def defend(who):\n    pass")?.text).toContain("чекає 1 значень")
  })

  it("stops a program without an end", () => {
    expect(last("own", 0, "while True:\n    x = 1")?.text).toContain("без кінця")
  })

  it("counts commands, so a pattern needs a loop", () => {
    const byHand = Array.from({ length: 9 }, (_, i) => `needle.stitch(${i}, 4, "червона")`).join("\n")
    expect(last("cloth", 1, byHand)?.text).toContain("не більше ніж 3 команд")
  })

  it("suggests the closest thing or method", () => {
    expect(last("bells", 0, 'bel.ring("до")')?.text).toContain("може, bell?")
    expect(last("bells", 0, 'bell.rin("до")')?.text).toContain("може, bell.ring()?")
    expect(last("bells", 0, "bell.ring")?.text).toContain("додай дужки: bell.ring()")
  })
})

describe("save", () => {
  it("opens a stage after the one before it, and a chapter after the last stage of the one before", () => {
    const save = { ...NEW_LAND2_SAVE, won: [0, 1, 2].map((at) => stageKey("road", at)) }
    expect(isStageOpen(save, "shop", 0)).toBe(true)
    expect(isStageOpen(save, "shop", 1)).toBe(false)
    expect(isPlaceOpen(save, placeOf("shop"))).toBe(true)
    expect(isPlaceOpen(save, placeOf("bells"))).toBe(false)
    expect(furthest(save, placeOf("road"))).toBe(2)
  })

  it("reads what it wrote, and starts anew from broken text", () => {
    const save = { ...NEW_LAND2_SAVE, codes: { "road-0": "hero.move(4)" }, won: ["road-0"], last: { place: "road", at: 1 } } as const
    expect(decodeLand2(encodeLand2(save))).toEqual(save)
    for (const text of [null, "", "{", "[]", "1", '{"won":5,"codes":{"a":1},"last":{"place":"x","at":0}}'])
      expect(decodeLand2(text)).toEqual(NEW_LAND2_SAVE)
  })
})
