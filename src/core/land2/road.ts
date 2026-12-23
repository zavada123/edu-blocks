import type { Dir, Place, Point, RoadDay } from "./types.ts"
import { fail, rulesFor } from "./kit.ts"

const DIRS: Readonly<Record<Dir, Point>> = { 0: [1, 0], 1: [0, 1], 2: [-1, 0], 3: [0, -1] }
const turned = (dir: Dir, by: number): Dir => ((dir + by + 4) % 4) as Dir

/** A path from legs: how to turn, then how many cells to go. */
const trail = (
  start: Point,
  dir: Dir,
  legs: ReadonlyArray<readonly [turn: number, steps: number]>
): Pick<RoadDay, "start" | "dir" | "cells" | "goal"> => {
  let [x, y] = start
  let to = dir
  const cells: Array<Point> = [start]
  for (const [turn, steps] of legs) {
    to = turned(to, turn)
    for (let i = 0; i < steps; i++) {
      x += DIRS[to][0]
      y += DIRS[to][1]
      cells.push([x, y])
    }
  }
  return { start, dir, cells, goal: [x, y] }
}

export const road: Place = {
  id: "road",
  name: "Дорога",
  idea: "кроки й повороти",
  stages: [
    {
      name: "Чоботи",
      chips: ["hero.move()", "hero.move(3)"],
      about: "Хтось застряг у заметі й кличе на допомогу. До нього 4 клітинки. Напиши, скільки кроків треба пройти.",
      hint: "Число в дужках означає кількість кроків: hero.move(4).",
      start: "hero.move()",
      solution: "hero.move(4)",
      won: "Чоботи слухаються!",
      days: [{ kind: "road", label: "Стежка", ...trail([1, 3], 0, [[0, 4]]), look: "robot" }]
    },
    {
      name: "Поворот",
      chips: ["hero.turn_left()", "hero.turn_right()"],
      about: "До дзвіниці треба пройти 4 кроки, повернути ліворуч і пройти ще 3. У програмі бракує повороту.",
      hint: "Напиши hero.turn_left() між двома рядками.",
      start: "hero.move(4)\nhero.move(3)",
      solution: "hero.move(4)\nhero.turn_left()\nhero.move(3)",
      won: "Дійшли до дзвіниці!",
      days: [
        {
          kind: "road",
          label: "Стежка",
          ...trail([1, 4], 0, [
            [0, 4],
            [-1, 3]
          ]),
          look: "tower"
        }
      ]
    },
    {
      name: "До міста",
      chips: ["steps = 4"],
      about: "Дорога до міста має три однакові частини. Скільки кроків у кожній, записано у змінній steps. Зараз там неправильне число.",
      hint: "Порахуй, скільки кроків до першого повороту, і запиши це число в steps.",
      start: "steps = 2\nhero.move(steps)\nhero.turn_right()\nhero.move(steps)\nhero.turn_left()\nhero.move(steps)",
      solution: "steps = 3\nhero.move(steps)\nhero.turn_right()\nhero.move(steps)\nhero.turn_left()\nhero.move(steps)",
      won: "Ти дійшов до міста!",
      days: [
        {
          kind: "road",
          label: "Стежка",
          ...trail([1, 1], 0, [
            [0, 3],
            [1, 3],
            [-1, 3]
          ]),
          look: "town"
        }
      ]
    }
  ],
  make: rulesFor("road", (day, emit) => {
    let [x, y] = day.start
    let dir = day.dir
    return {
      act: (action) => {
        if (action !== "move") {
          const from = dir
          dir = turned(dir, action === "turnRight" ? 1 : -1)
          emit({ k: "turn", x, y, dir, from })
          return
        }
        const [fx, fy] = [x, y]
        x += DIRS[dir][0]
        y += DIRS[dir][1]
        const good = day.cells.some(([a, b]) => a === x && b === y)
        emit({ k: "step", x, y, fx, fy, dir, good })
        if (!good) fail("Лицар зійшов зі стежки й потрапив у замет.")
      },
      end: () => (x === day.goal[0] && y === day.goal[1] ? null : "Лицар ще не дійшов. Потрібна позначена клітинка.")
    }
  })
}
