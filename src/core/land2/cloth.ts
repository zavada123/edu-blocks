import { PyError } from "../python/errors.ts"
import { repr, type Value } from "../python/values.ts"
import { fail, rulesFor, wholeNumber } from "./kit.ts"
import type { ClothDay, Place, Thread } from "./types.ts"

/** Threads and how they look. */
export const THREADS: Readonly<Record<Thread, string>> = {
  червона: "#c8202f",
  чорна: "#22222a",
  синя: "#2459b3",
  жовта: "#e6a817",
  зелена: "#2f8f4e"
}
const isThread = (v: Value): v is Thread => typeof v === "string" && Object.hasOwn(THREADS, v)

/** Cells on one side of the cloth. */
export const CLOTH = 9

const clothDay = (test: (x: number, y: number) => boolean): ReadonlyArray<ClothDay> => {
  const target = new Map<string, Thread>()
  for (let x = 0; x < CLOTH; x++) for (let y = 0; y < CLOTH; y++) if (test(x, y)) target.set(`${x},${y}`, "червона")
  return [{ kind: "cloth", label: "Замовлення", target }]
}

export const cloth: Place = {
  id: "cloth",
  name: "Вишивальниця",
  idea: "координати й цикли",
  tools: { needle: ["stitch"] },
  free: {
    start: `for x in range(9):\n    for y in range(9):\n        if abs(x - 4) + abs(y - 4) == 4:\n            needle.stitch(x, y, "червона")`,
    samples: [
      {
        name: "Ромб",
        code: `for x in range(9):\n    for y in range(9):\n        if abs(x - 4) + abs(y - 4) == 4:\n            needle.stitch(x, y, "червона")\n        if abs(x - 4) + abs(y - 4) == 2:\n            needle.stitch(x, y, "чорна")`
      },
      {
        name: "Зірка",
        code: `for i in range(9):\n    needle.stitch(i, i, "червона")\n    needle.stitch(8 - i, i, "червона")\n    needle.stitch(i, 4, "жовта")\n    needle.stitch(4, i, "жовта")`
      },
      {
        name: "Смуги",
        code: `for x in range(9):\n    for y in range(9):\n        if y % 3 == 0:\n            needle.stitch(x, y, "синя")\n        else:\n            needle.stitch(x, y, "жовта")`
      }
    ]
  },
  stages: [
    {
      name: "Усмішка",
      about:
        "Виший те саме, що намальовано ліворуч. Не вистачає одного ока. У кожного стібка є два числа: перше показує, де він по горизонталі, друге по вертикалі.",
      hint: "Наведи мишку на клітинку зразка або торкнись її, і побачиш обидва числа. Для другого ока це 6 і 2.",
      start: `needle.stitch(2, 2, "червона")\nneedle.stitch(2, 5, "червона")\nneedle.stitch(3, 6, "червона")\nneedle.stitch(4, 6, "червона")\nneedle.stitch(5, 6, "червона")\nneedle.stitch(6, 5, "червона")`,
      solution: `needle.stitch(2, 2, "червона")\nneedle.stitch(2, 5, "червона")\nneedle.stitch(3, 6, "червона")\nneedle.stitch(4, 6, "червона")\nneedle.stitch(5, 6, "червона")\nneedle.stitch(6, 5, "червона")\nneedle.stitch(6, 2, "червона")`,
      chips: ['needle.stitch(0, 0, "червона")'],
      won: "Усміхається!",
      days: clothDay((x, y) => ["2,2", "6,2", "2,5", "3,6", "4,6", "5,6", "6,5"].includes(`${x},${y}`))
    },
    {
      name: "Річка",
      limit: 3,
      about: "Виший річку: 9 стібків у рядку 4. Можна написати лише 3 команди, тому використай цикл.",
      hint: "Цикл for i in range(9): перебирає числа від 0 до 8. Перше число стібка має бути i.",
      start: `for i in range(3):\n    needle.stitch(i, 4, "червона")`,
      solution: `for i in range(9):\n    needle.stitch(i, 4, "червона")`,
      chips: ["for i in range(9):", 'needle.stitch(i, 4, "червона")'],
      won: "Річку вишито!",
      days: clothDay((_x, y) => y === 4)
    },
    {
      name: "Стежка",
      limit: 3,
      about: "Виший стежку з верхнього лівого кута в нижній правий. Числа її клітинок: 0 і 0, 1 і 1, 2 і 2.",
      hint: "Обидва числа в клітинці однакові, тому обидва мають бути i.",
      start: `for i in range(9):\n    needle.stitch(i, 4, "червона")`,
      solution: `for i in range(9):\n    needle.stitch(i, i, "червона")`,
      chips: ["for i in range(9):", 'needle.stitch(i, i, "червона")'],
      won: "Стежку вишито!",
      days: clothDay((x, y) => x === y)
    },
    {
      name: "Хрест",
      limit: 4,
      about: "Додай другу лінію з верхнього правого кута. Числа її клітинок: 8 і 0, 7 і 1, 6 і 2.",
      hint: "Перше число щоразу менше на один: 8 - i. Додай другий стібок у той самий цикл.",
      start: `for i in range(9):\n    needle.stitch(i, i, "червона")`,
      solution: `for i in range(9):\n    needle.stitch(i, i, "червона")\n    needle.stitch(8 - i, i, "червона")`,
      chips: ["8 - i", 'needle.stitch(8 - i, i, "червона")'],
      won: "Хрест вишито!",
      days: clothDay((x, y) => x === y || x + y === 8)
    },
    {
      name: "Шахівниця",
      limit: 5,
      about: "Виший шахову дошку. Програма вже перебирає всі клітинки. Додай умову, щоб вона вишивала через одну.",
      hint: "Додай числа клітинки. Там, де є стібок, сума парна. Перевірка парності: (x + y) % 2 == 0.",
      start: `for x in range(9):\n    for y in range(9):\n        needle.stitch(x, y, "червона")`,
      solution: `for x in range(9):\n    for y in range(9):\n        if (x + y) % 2 == 0:\n            needle.stitch(x, y, "червона")`,
      chips: ["for y in range(9):", "if (x + y) % 2 == 0:"],
      won: "Мапу закінчено!",
      days: clothDay((x, y) => (x + y) % 2 === 0)
    }
  ],
  make: rulesFor("cloth", (day, emit, { free }) => {
    const done = new Set<string>()
    return {
      tool: ({ args }, line) => {
        const [first = null, second = null, color = null] = args
        if (args.length !== 3) throw new PyError('У дужках мають бути три значення: needle.stitch(4, 4, "червона")', line)
        const x = wholeNumber("needle.stitch", first, line)
        const y = wholeNumber("needle.stitch", second, line)
        if (!isThread(color)) throw new PyError(`Немає нитки ${repr(color)}. Є: ${Object.keys(THREADS).join(", ")}`, line)
        if (x < 0 || y < 0 || x >= CLOTH || y >= CLOTH)
          throw new PyError(`Клітинки ${x}, ${y} немає на полотні. Числа можуть бути від 0 до ${CLOTH - 1}`, line)
        const good = free || day.target.get(`${x},${y}`) === color
        emit({ k: "stitch", x, y, color, good })
        if (!good) fail(`На зразку в клітинці ${x}, ${y} немає стібка.`)
        done.add(`${x},${y}`)
        return null
      },
      end: () =>
        free || done.size === day.target.size ? null : `Готово стібків: ${done.size} із ${day.target.size}. Ті, яких не вистачає, обведено жовтим.`
    }
  })
}
