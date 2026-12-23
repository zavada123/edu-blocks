import { PyError } from "../python/errors.ts"
import { repr } from "../python/values.ts"
import { fail, oneArg, rulesFor } from "./kit.ts"
import type { BellDay, Place } from "./types.ts"

export const NOTES: ReadonlyArray<string> = ["до", "ре", "мі", "фа", "соль", "ля", "сі"]
const NOTE_LIST = `notes = ["до", "ре", "мі", "фа", "соль", "ля", "сі"]`
const PHRASE = ["до", "сі", "до", "ля"]
const CHORUS = ["мі", "соль", "ля", "соль"]
const ring = (note: string): string => `bell.ring("${note}")`
const tuneDay = (tune: ReadonlyArray<string>, high = false): ReadonlyArray<BellDay> => [{ kind: "bells", label: "Мелодія", tune, high }]

export const bells: Place = {
  id: "bells",
  name: "Дзвіниця",
  idea: "мелодії з коду",
  tools: { bell: ["ring"] },
  free: {
    start: `${NOTE_LIST}\nfor i in range(21):\n    bell.ring(notes[(i * 3) % 7])`,
    samples: [
      {
        name: "Машина мелодій",
        code: `# Зміни 3 на 2, 4 або 5: вийде інша мелодія\n${NOTE_LIST}\nstep = 3\nfor i in range(21):\n    bell.ring(notes[(i * step) % 7])`
      },
      { name: "Луна", code: `song = ["до", "мі", "соль", "сі"]\nfor note in song:\n    for i in range(3):\n        bell.ring(note)` },
      {
        name: "Сніжинки",
        code: `# Щоразу на одну ноту більше\n${NOTE_LIST}\nfor last in range(1, 8):\n    for i in range(last):\n        bell.ring(notes[i])`
      }
    ]
  },
  stages: [
    {
      name: "Щедрик",
      limit: 6,
      about: "Початок «Щедрика» це чотири ноти, які звучать 4 рази поспіль. Зараз дзвони грають їх лише раз.",
      hint: "Напиши першим рядком for i in range(4): і зсунь усі ноти праворуч.",
      start: PHRASE.map(ring).join("\n"),
      solution: `for i in range(4):\n${PHRASE.map((n) => "    " + ring(n)).join("\n")}`,
      chips: ["for i in range(4):"],
      won: "Дзвони знову дзвонять!",
      days: tuneDay(
        [0, 1, 2, 3].flatMap(() => PHRASE),
        true
      )
    },
    {
      name: "Сигнал",
      limit: 5,
      about: "Сигнал «усі додому»: сім нот угору, а потім ті самі сім униз. Перша половина вже є. Допиши другу.",
      hint: "Додай другий цикл. Тепер номери нот ідуть у зворотному порядку: 6, 5, 4… Це 6 - i.",
      start: `${NOTE_LIST}\nfor i in range(7):\n    bell.ring(notes[i])`,
      solution: `${NOTE_LIST}\nfor i in range(7):\n    bell.ring(notes[i])\nfor i in range(7):\n    bell.ring(notes[6 - i])`,
      chips: ["for i in range(7):", "bell.ring(notes[6 - i])"],
      won: "Сигнал готовий!",
      days: tuneDay([...NOTES, ...[...NOTES].reverse()])
    },
    {
      name: "Приспів",
      limit: 12,
      about:
        "Приспів уже записано у функції chorus, і щоб його зіграти, досить написати chorus(). У пісні він звучить 3 рази. Натисни «Послухати» й допиши її до кінця.",
      hint: "Порядок такий: chorus(), дві ноти «до», chorus(), дві ноти «ре», chorus().",
      start: `def chorus():\n${CHORUS.map((n) => "    " + ring(n)).join("\n")}\n\nchorus()\nbell.ring("до")\nbell.ring("до")`,
      solution: `def chorus():\n${CHORUS.map((n) => "    " + ring(n)).join("\n")}\n\nchorus()\nbell.ring("до")\nbell.ring("до")\nchorus()\nbell.ring("ре")\nbell.ring("ре")\nchorus()`,
      chips: ["chorus()", 'bell.ring("ре")'],
      won: "Пісня звучить чудово!",
      days: tuneDay([...CHORUS, "до", "до", ...CHORUS, "ре", "ре", ...CHORUS])
    },
    {
      name: "Формула",
      limit: 4,
      about: "Зіграй мелодію, яка йде через одну ноту: до, мі, соль, сі, а потім ре, фа, ля. Зараз програма зупиняється, бо номер стає завеликим.",
      hint: "У списку 7 нот. Остача від ділення на 7 завжди менша за 7, тому номер не вийде за межі: (i * 2) % 7.",
      start: `${NOTE_LIST}\nfor i in range(14):\n    bell.ring(notes[i * 2])`,
      solution: `${NOTE_LIST}\nfor i in range(14):\n    bell.ring(notes[(i * 2) % 7])`,
      chips: ["(i * 2) % 7"],
      won: "Формула працює!",
      days: tuneDay(Array.from({ length: 14 }, (_, i) => NOTES[(i * 2) % 7] ?? ""))
    }
  ],
  make: rulesFor("bells", (day, emit, { free }) => {
    let n = 0
    return {
      tool: ({ args }, line) => {
        const note = oneArg("bell.ring", args, line, 'bell.ring("до")')
        if (typeof note !== "string" || !NOTES.includes(note)) throw new PyError(`Немає дзвона ${repr(note)}. Є: ${NOTES.join(", ")}`, line)
        const good = free || day.tune[n] === note
        emit({ k: "ring", note, good })
        n += 1
        if (!free && n > day.tune.length) fail("Мелодія вже закінчилася, а програма грає далі.")
        if (!good) fail(`Нота номер ${n} має бути «${day.tune[n - 1]}», а прозвучала «${note}».`)
        return null
      },
      end: () => (free || n === day.tune.length ? null : `Мелодія не закінчена. Прозвучало нот: ${n} із ${day.tune.length}.`)
    }
  })
}
