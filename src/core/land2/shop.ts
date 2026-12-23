import { PyError } from "../python/errors.ts"
import { fail, noArgs, oneArg, rulesFor, wholeNumber } from "./kit.ts"
import { PEOPLE } from "./people.ts"
import type { Emit, Goods, Guest, Place, ShopDay, World } from "./types.ts"

export const PRICES: Readonly<Record<Goods, number>> = { білий: 12, житній: 10, бублик: 5, мед: 30 }

const guest = (who: Guest["who"], money: number, count = 1, goods: Goods = "білий"): Guest => ({ who, money, count, goods })

const shopDays = (...queues: ReadonlyArray<ReadonlyArray<Guest>>): ReadonlyArray<ShopDay> =>
  queues.map((queue, i) => ({ kind: "shop", label: `День ${i + 1}`, queue, line: queue.map((x) => x.who) }))

/** One morning, one queue: the till runs the program again for each customer. */
const inLine = (...guests: ReadonlyArray<Guest>): ReadonlyArray<ShopDay> =>
  guests.map((one, i) => ({ kind: "shop", label: PEOPLE[one.who].name, queue: [one], line: guests.slice(i).map((x) => x.who) }))

/** What the till can ask at this stage. In the first stage Panas takes the money himself. */
interface Till {
  readonly asksKind: boolean
  readonly takesMoney: boolean
}

/** The till of the shop. One program grows here stage by stage, and 20 years later it goes on in the player's own shop. */
export const shop: Place = {
  id: "shop",
  name: "Крамниця Панаса",
  idea: "програма для каси",
  stages: [
    {
      name: "Каса",
      tools: { shop: ["total"] },
      about:
        "Каса питає покупця, скільки хлібин він хоче, і каже, скільки платити. Одна хлібина коштує 12. Зараз каса всім каже 12, навіть якщо беруть три.",
      hint: "Відповідь покупця записано в count. Кожна хлібина коштує 12, отже, усі разом count * 12.",
      start: `count = int(input("Скільки штук?"))\nshop.total(12)`,
      solution: `count = int(input("Скільки штук?"))\nshop.total(count * 12)`,
      chips: ["count * 12", "shop.total(count)"],
      won: "Каса правильно рахує!",
      days: inLine(guest("kyrylo", 12), guest("halia", 36, 3), guest("taras", 60, 5))
    },
    {
      name: "Решта",
      tools: { shop: ["total", "change"] },
      about: "Каса вже каже, скільки платити. Тепер хай спитає, скільки грошей дає покупець, і поверне йому решту.",
      hint: 'Допиши два рядки: money = int(input("Скільки даєте?")) і shop.change(…). Решта це гроші покупця мінус ціна всіх хлібин: money - count * 12.',
      solution: `count = int(input("Скільки штук?"))\nshop.total(count * 12)\nmoney = int(input("Скільки даєте?"))\nshop.change(money - count * 12)`,
      chips: ['money = int(input("Скільки даєте?"))', "shop.change(money - count * 12)"],
      won: "Решта правильна!",
      days: inLine(guest("halia", 20), guest("kyrylo", 50, 3), guest("solomia", 100, 5))
    },
    {
      name: "Різний хліб",
      tools: { shop: ["total", "change"] },
      about: "Білий хліб коштує 12, а житній 10. Хай каса спитає, що саме бере покупець, і сама вибере ціну.",
      hint: 'Після count додай питання: kind = input("Що саме?"). Потім умова: якщо kind == "житній", то price = 10, інакше price = 12. Далі рахуй з price замість 12.',
      solution: `count = int(input("Скільки штук?"))\nkind = input("Що саме?")\nif kind == "житній":\n    price = 10\nelse:\n    price = 12\nshop.total(count * price)\nmoney = int(input("Скільки даєте?"))\nshop.change(money - count * price)`,
      chips: ['kind = input("Що саме?")', 'if kind == "житній":', "price = 10", "else:", "price = 12", "count * price"],
      won: "Каса розрізняє хліб!",
      days: inLine(guest("stepan", 20), guest("kyrylo", 50, 3, "житній"), guest("ostap", 40, 2))
    },
    {
      name: "Бублики",
      tools: { shop: ["total", "change"] },
      about: "Тепер є ще й бублики по 5. Додай у касу третю ціну.",
      hint: 'Між if та else встав ще одну умову: elif kind == "бублик": і під нею price = 5.',
      solution: `count = int(input("Скільки штук?"))\nkind = input("Що саме?")\nif kind == "житній":\n    price = 10\nelif kind == "бублик":\n    price = 5\nelse:\n    price = 12\nshop.total(count * price)\nmoney = int(input("Скільки даєте?"))\nshop.change(money - count * price)`,
      chips: ['elif kind == "бублик":', "price = 5"],
      won: "Вистачило всім!",
      days: inLine(guest("marichka", 50, 6, "бублик"), guest("baba", 50, 4, "житній"), guest("taras", 20, 4, "бублик"), guest("halia", 50, 2))
    }
  ],
  make: rulesFor("shop", (day, emit, { at }) => selling(day, emit, { takesMoney: at >= 1, asksKind: at >= 2 }))
}

export const own: Place = {
  id: "own",
  name: "Своя крамниця",
  idea: "програма росте щодня",
  after: ["shop", 3],
  stages: [
    {
      name: "Черга",
      tools: { shop: ["total", "change", "has_customer"] },
      about: "Щодня приходить різна кількість людей. Зроби так, щоб програма працювала, поки в черзі хтось є.",
      hint: "Напиши першим рядком while shop.has_customer(): і зсунь решту рядків праворуч.",
      solution: `while shop.has_customer():\n    count = int(input("Скільки штук?"))\n    kind = input("Що саме?")\n    if kind == "житній":\n        price = 10\n    elif kind == "бублик":\n        price = 5\n    else:\n        price = 12\n    shop.total(count * price)\n    money = int(input("Скільки даєте?"))\n    shop.change(money - count * price)`,
      chips: ["while shop.has_customer():"],
      won: "Ти обслужив усю чергу!",
      days: shopDays(
        [guest("kyrylo", 20), guest("grum", 40, 3, "житній")],
        [guest("stepan", 24, 2), guest("zuzia", 15, 2, "бублик"), guest("halia", 50, 4), guest("ostap", 12)],
        [guest("ostap", 60, 5), guest("grum", 30, 1), guest("halia", 36, 3)]
      )
    },
    {
      name: "Бракує грошей",
      tools: { shop: ["total", "change", "has_customer", "refuse"] },
      about: "Декому не вистачає грошей. Таким покупцям чемно відмов: shop.refuse(). Усім іншим поверни решту.",
      hint: "Перевір умову if money < count * price: Якщо вона правдива, відмов. А решту рахуй після else:",
      solution: `while shop.has_customer():\n    count = int(input("Скільки штук?"))\n    kind = input("Що саме?")\n    if kind == "житній":\n        price = 10\n    elif kind == "бублик":\n        price = 5\n    else:\n        price = 12\n    shop.total(count * price)\n    money = int(input("Скільки даєте?"))\n    if money < count * price:\n        shop.refuse()\n    else:\n        shop.change(money - count * price)`,
      chips: ["if money < count * price:", "shop.refuse()", "else:"],
      won: "Ніхто не образився!",
      days: shopDays(
        [guest("grum", 20), guest("ostap", 20, 2), guest("kyrylo", 50, 3)],
        [guest("solomia", 10), guest("zuzia", 24, 2)],
        [guest("halia", 100, 9), guest("ostap", 48, 4), guest("stepan", 35, 3)]
      )
    },
    {
      name: "Мед",
      tools: { shop: ["total", "change", "has_customer", "refuse"] },
      about: "У крамниці з'явився мед по 30. Додай у касу ще одну ціну.",
      hint: 'Перед else встав ще одну умову: elif kind == "мед": і під нею price = 30.',
      solution: `while shop.has_customer():\n    count = int(input("Скільки штук?"))\n    kind = input("Що саме?")\n    if kind == "житній":\n        price = 10\n    elif kind == "бублик":\n        price = 5\n    elif kind == "мед":\n        price = 30\n    else:\n        price = 12\n    shop.total(count * price)\n    money = int(input("Скільки даєте?"))\n    if money < count * price:\n        shop.refuse()\n    else:\n        shop.change(money - count * price)`,
      chips: ['elif kind == "мед":', "price = 30"],
      won: "Твоя програма виросла з двох рядків до цілої крамниці!",
      days: shopDays(
        [guest("ostap", 20), guest("grum", 50, 1, "мед"), guest("kyrylo", 50, 2, "мед")],
        [guest("zuzia", 30, 1, "мед"), guest("stepan", 40, 3), guest("ostap", 20, 1, "мед")],
        [guest("grum", 100, 3, "мед"), guest("kyrylo", 100, 8), guest("solomia", 36, 3), guest("halia", 29, 1, "мед")]
      )
    }
  ],
  make: rulesFor("shop", (day, emit) => selling(day, emit, { takesMoney: true, asksKind: true }))
}

const selling = (day: ShopDay, emit: Emit, till: Till): World => {
  let at = 0
  let told = 0
  let named = false
  let earned = 0
  /** What the customer says, in this order. */
  const answersOf = (g: Guest): ReadonlyArray<string> => [
    String(g.count),
    ...(till.asksKind ? [g.goods] : []),
    ...(till.takesMoney ? [String(g.money)] : [])
  ]
  const isMoney = (g: Guest, i: number): boolean => till.takesMoney && i === answersOf(g).length - 1
  const now = (line: number): Guest => {
    const g = day.queue[at]
    if (g === undefined) throw new PyError("У черзі вже нікого немає", line)
    return g
  }
  const next = () => {
    at += 1
    told = 0
    named = false
  }

  const total = (g: Guest, sum: number) => {
    const { name } = PEOPLE[g.who]
    const cost = g.count * PRICES[g.goods]
    if (told < answersOf(g).length - (till.takesMoney ? 1 : 0)) {
      fail(
        told === 0
          ? "Каса ще не знає, скільки хлібин хоче покупець. Спершу спитай у нього."
          : "Каса не спитала, що саме бере покупець. Білий і житній коштують по-різному."
      )
    }
    const good = sum === cost
    const last = !till.takesMoney
    if (last && good) earned += cost
    emit({ k: "total", at, sum, good, last, earned })
    if (!good)
      fail(`${name} бере: ${till.asksKind ? g.goods : "хліб"}, ${g.count} шт. по ${PRICES[g.goods]}. Це коштує ${cost}, а каса сказала ${sum}.`)
    named = true
    if (last) next()
  }

  const refuse = (g: Guest) => {
    const cost = g.count * PRICES[g.goods]
    const good = g.money < cost
    emit({ k: "refuse", at, good, earned })
    if (!good) fail(`${PEOPLE[g.who].name}: треба заплатити ${cost}, а дали ${g.money}. Грошей вистачає, відмовляти не треба.`)
    next()
  }

  const giveChange = (g: Guest, change: number) => {
    const { name } = PEOPLE[g.who]
    const cost = g.count * PRICES[g.goods]
    const good = change === g.money - cost && g.money >= cost
    if (good) earned += cost
    emit({ k: "change", at, change, good, earned })
    if (g.money < cost) fail(`${name}: треба заплатити ${cost}, а дали лише ${g.money}. Грошей не вистачає, а каса рахує решту.`)
    if (!good) fail(`${name}: треба заплатити ${cost}, а дали ${g.money}. Решта має бути ${g.money - cost}, а каса дала ${change}.`)
    next()
  }

  return {
    input: (prompt, line) => {
      const g = now(line)
      const answer = answersOf(g)[told]
      const money = isMoney(g, told)
      if (answer === undefined) throw new PyError("Цей покупець уже все сказав, більше питати не треба", line)
      if (money && !named) fail("Покупець ще не знає, скільки платити. Спершу назви суму: shop.total(…).")
      emit({ k: "ask", at, prompt, answer, part: money ? "pay" : told === 0 ? "want" : "kind", coins: money ? g.money : 0, earned })
      told += 1
      return answer
    },
    tool: ({ method, args }, line) => {
      if (method === "has_customer") {
        noArgs("shop.has_customer", args, line)
        return at < day.queue.length
      }
      const g = now(line)
      if (method === "total") {
        total(g, wholeNumber("shop.total", oneArg("shop.total", args, line, "shop.total(12)"), line))
        return null
      }
      if (told < answersOf(g).length) fail("Покупець ще не дав грошей. Спершу спитай, скільки він дає.")
      if (method === "refuse") {
        noArgs("shop.refuse", args, line)
        refuse(g)
      } else giveChange(g, wholeNumber("shop.change", oneArg("shop.change", args, line, "shop.change(8)"), line))
      return null
    },
    end: () => {
      const g = day.queue[at]
      if (g === undefined) return null
      if (named) return told === answersOf(g).length ? "Покупець заплатив і чекає на решту." : "Каса сказала, скільки платити, але не взяла грошей."
      return `Обслужено покупців: ${at} із ${day.queue.length}. Інші ще чекають.`
    }
  }
}
