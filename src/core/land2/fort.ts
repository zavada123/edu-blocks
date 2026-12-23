import { PyError } from "../python/errors.ts"
import type { PyToolCall } from "../python/interpreter.ts"
import type { Value } from "../python/values.ts"
import { fail, noArgs, oneArg, rulesFor, wholeNumber } from "./kit.ts"
import type { Emit, Foe, FortDay, Place, Shot, World } from "./types.ts"

/** The archer shoots to this distance, and the catapult only farther. */
const NEAR = 3
/** Hits that break the shield of the chief. */
export const SHIELD = 3

const wave = (label: string, ...list: ReadonlyArray<readonly [Foe, number]>): FortDay => ({
  kind: "fort",
  label,
  wave: list.map(([who, distance]) => ({ who, distance }))
})

/** The function that the tower calls each time somebody comes to the bridge. */
export const DEFEND = "defend"

export const fort: Place = {
  id: "fort",
  name: "Оборона",
  idea: "функція для вежі",
  stages: [
    {
      name: "Катапульта",
      tools: { catapult: ["fire"] },
      about:
        "Коли до мосту хтось підходить, вежа виконує твою функцію defend. Камінь має впасти біля гобліна. Для цього сила пострілу має бути вдвічі більша за відстань.",
      hint: "Відстань до гобліна записано в distance. Отже, сила пострілу: distance * 2.",
      start: `def defend(who, distance):\n    catapult.fire(12)`,
      solution: `def defend(who, distance):\n    catapult.fire(distance * 2)`,
      chips: ["distance * 2", "catapult.fire(distance)"],
      won: "Вежа сама цілиться!",
      days: [wave("Хвиля 1", ["гоблін", 6], ["гоблін", 9]), wave("Хвиля 2", ["гоблін", 4], ["гоблін", 7], ["гоблін", 5])]
    },
    {
      name: "Лучник",
      tools: { catapult: ["fire"], archer: ["shoot"] },
      about: `Катапульта не може стріляти ближче ніж на 4. А лучник стріляє не далі ніж на ${NEAR}. Напиши умову, щоб вежа сама обирала, хто стріляє.`,
      hint: "Якщо distance <= 3, має стріляти archer.shoot(). Інакше, після else:, стріляє катапульта.",
      solution: `def defend(who, distance):\n    if distance <= 3:\n        archer.shoot()\n    else:\n        catapult.fire(distance * 2)`,
      chips: ["if distance <= 3:", "archer.shoot()", "else:"],
      won: "Вежа сама обирає зброю!",
      days: [wave("Хвиля 1", ["гоблін", 7], ["гоблін", 2]), wave("Хвиля 2", ["гоблін", 3], ["гоблін", 4], ["гоблін", 1])]
    },
    {
      name: "Вода",
      tools: { catapult: ["fire"], archer: ["shoot"], water: ["pour"] },
      about: "Якщо прийшов гоблін із факелом, загаси факел водою: water.pour(). Хто саме прийшов, записано в who.",
      hint: 'Спершу перевір if who == "факел": і вилий воду: water.pour(). А умову лучника почни з elif.',
      solution: `def defend(who, distance):\n    if who == "факел":\n        water.pour()\n    elif distance <= 3:\n        archer.shoot()\n    else:\n        catapult.fire(distance * 2)`,
      chips: ['if who == "факел":', "water.pour()", "elif distance <= 3:"],
      won: "Міст урятовано!",
      days: [wave("Хвиля 1", ["гоблін", 5], ["факел", 5]), wave("Хвиля 2", ["факел", 2], ["гоблін", 2], ["факел", 8], ["гоблін", 8])]
    },
    {
      name: "Вівці",
      tools: { catapult: ["fire"], archer: ["shoot"], water: ["pour"], gate: ["open"] },
      about: "Серед гоблінів ідуть вівці. У них не можна стріляти. Відчини їм ворота: gate.open().",
      hint: 'Додай ще одну умову elif who == "вівця": і напиши під нею gate.open().',
      solution: `def defend(who, distance):\n    if who == "факел":\n        water.pour()\n    elif who == "вівця":\n        gate.open()\n    elif distance <= 3:\n        archer.shoot()\n    else:\n        catapult.fire(distance * 2)`,
      chips: ['elif who == "вівця":', "gate.open()"],
      won: "Вівці вдома!",
      days: [wave("Хвиля 1", ["вівця", 6], ["гоблін", 6]), wave("Хвиля 2", ["вівця", 2], ["факел", 3], ["вівця", 9], ["гоблін", 1])]
    },
    {
      name: "Ватажок",
      tools: { catapult: ["fire"], archer: ["shoot"], water: ["pour"], gate: ["open"] },
      about: "Щит ватажка трісне, якщо влучити в нього каменем 3 рази. Для інших гоблінів вистачає одного.",
      hint: 'Додай умову elif who == "ватажок": а під нею цикл for i in range(3): з пострілом катапульти.',
      solution: `def defend(who, distance):\n    if who == "факел":\n        water.pour()\n    elif who == "вівця":\n        gate.open()\n    elif who == "ватажок":\n        for i in range(3):\n            catapult.fire(distance * 2)\n    elif distance <= 3:\n        archer.shoot()\n    else:\n        catapult.fire(distance * 2)`,
      chips: ['elif who == "ватажок":', "for i in range(3):"],
      won: "Твоя функція керує всією вежею!",
      days: [wave("Хвиля 1", ["гоблін", 4], ["ватажок", 6]), wave("Хвиля 2", ["вівця", 5], ["ватажок", 8], ["факел", 4], ["гоблін", 2])]
    }
  ],
  make: rulesFor("fort", (_day, emit) => guarding(emit))
}

/** What the tower does by itself around each call of `defend`. */
export interface Gate extends World {
  readonly come: (i: number, who: Foe, distance: number) => void
  readonly leave: () => void
}
export const isGate = (world: World): world is Gate => "come" in world

interface Visitor {
  readonly i: number
  readonly who: Foe
  readonly distance: number
  hits: number
  done: boolean
}

const SHOTS: Readonly<Record<string, Shot>> = { catapult: "fire", archer: "shoot", water: "pour", gate: "open" }

const guarding = (emit: Emit): Gate => {
  let foe: Visitor | null = null

  const tell = (v: Visitor, k: Shot, power: number, good: boolean) =>
    emit({ k, power, land: power / 2, i: v.i, who: v.who, distance: v.distance, hits: v.hits, good })
  const hit = (v: Visitor, k: Shot, power: number, last: boolean) => {
    v.hits += 1
    if (last) v.done = true
    tell(v, k, power, true)
  }
  const miss = (v: Visitor, k: Shot, power: number, text: string): never => {
    tell(v, k, power, false)
    return fail(text)
  }

  const powerOf = ({ tool, method, args }: PyToolCall, line: number): number => {
    if (tool !== "catapult") {
      noArgs(`${tool}.${method}`, args, line)
      return 0
    }
    const power = wholeNumber("catapult.fire", oneArg("catapult.fire", args, line, "catapult.fire(8)"), line)
    if (power < 0) throw new PyError("Сила не може бути меншою за нуль", line)
    return power
  }

  const use = (v: Visitor, tool: string, power: number) => {
    const { who, distance } = v
    const k = SHOTS[tool] ?? "idle"
    if (tool === "gate") {
      if (who !== "вівця") miss(v, k, power, `Не можна відчиняти ворота, коли там «${who}». Відчиняй їх лише вівцям.`)
      return hit(v, k, power, true)
    }
    if (who === "вівця") miss(v, k, power, "Це ж вівця! Їй треба відчинити ворота.")
    if (tool === "water") {
      if (who !== "факел") miss(v, k, power, `Вода потрібна лише проти факела, а там «${who}».`)
      return hit(v, k, power, true)
    }
    if (who === "факел") miss(v, k, power, "Там гоблін із факелом. Проти нього потрібна вода.")
    if (tool === "archer") {
      if (distance > NEAR) miss(v, k, power, `Стріла не долетіла. Відстань ${distance}, а лучник стріляє не далі ніж на ${NEAR}.`)
      return hit(v, k, power, true)
    }
    if (distance <= NEAR) miss(v, k, power, `Відстань ${distance}. Катапульта не може стріляти так близько.`)
    if (power / 2 !== distance) miss(v, k, power, `Камінь упав на відстані ${power / 2}, а гоблін на відстані ${distance}.`)
    return hit(v, k, power, who !== "ватажок" || v.hits === SHIELD - 1)
  }

  return {
    come: (i, who, distance) => {
      foe = { i, who, distance, hits: 0, done: false }
      emit({ k: "come", i, who, distance })
    },
    leave: () => {
      if (foe === null || foe.done) return
      miss(
        foe,
        "idle",
        0,
        foe.hits > 0 ? `Щит ще цілий. Влучань було ${foe.hits}, а треба ${SHIELD}.` : `До вежі підійшли («${foe.who}»), а функція нічого не зробила.`
      )
    },
    tool: (call, line): Value => {
      if (foe === null) throw new PyError(`Ця команда має бути всередині функції ${DEFEND}`, line)
      const power = powerOf(call, line)
      if (foe.done) fail("Гоблін уже відступив, стріляти більше не треба.")
      use(foe, call.tool, power)
      return null
    },
    end: () => null
  }
}
