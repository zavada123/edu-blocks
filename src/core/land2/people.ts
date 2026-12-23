/** The customers: each one has a name, a temper, and own words for a right and a wrong count. */
export interface Person {
  readonly name: string
  /** The folder of the character in the Ninja Adventure pack, or null for a goblin. */
  readonly face: string | null
  readonly want: (count: string) => string
  readonly pay: (money: string) => string
  readonly ok: string
  readonly bad: string
  /** When there is not enough money. */
  readonly poor: string
}

export type PersonId = "kyrylo" | "taras" | "halia" | "ostap" | "stepan" | "solomia" | "baba" | "marichka" | "grum" | "zuzia"

export const PEOPLE: Readonly<Record<PersonId, Person>> = {
  kyrylo: {
    name: "Пан Кирило",
    face: "noble",
    want: (n) => `${n}! І швидше!`,
    pay: (m) => `${m}. Ну?`,
    ok: "Гм. Правильно.",
    bad: "Дурити мене?!",
    poor: "Обурливо!"
  },
  taras: {
    name: "Тарасик",
    face: "child",
    want: (n) => `Мама казала ${n}!`,
    pay: (m) => `Тут ${m}, я рахував!`,
    ok: "Ура, я сам купив!",
    bad: "Мама не так казала…",
    poor: "Ой, я одну загубив…"
  },
  halia: {
    name: "Галя",
    face: "princess",
    want: (n) => `Ой, до мене ж гості! ${n}!`,
    pay: (m) => `Ось вам ${m}!`,
    ok: "Усім вас похвалю!",
    bad: "Усім розкажу, як тут рахують!",
    poor: "Тільки нікому не кажіть!"
  },
  ostap: { name: "Остап", face: "hunter", want: (n) => `${n}.`, pay: (m) => `${m}.`, ok: "Угу.", bad: "Не те.", poor: "Ясно." },
  stepan: {
    name: "Степан",
    face: "villager3",
    want: (n) => `Еее… ${n}. Точно, ${n}.`,
    pay: (m) => `Знайшов! ${m}.`,
    ok: "А куди я йшов?",
    bad: "Навіть я так не рахую!",
    poor: "Мабуть, удома забув…"
  },
  solomia: {
    name: "Соломія",
    face: "woman",
    want: (n) => `${n}, будь ласка`,
    pay: (m) => `Прошу, ${m}`,
    ok: "Дуже дякую!",
    bad: "Здається, тут помилка",
    poor: "Вибачте, я зайду завтра"
  },
  baba: {
    name: "Бабуся Орина",
    face: "old-woman",
    want: (n) => `${n}, онучку`,
    pay: (m) => `Тримай ${m}`,
    ok: "Золота дитина!",
    bad: "Онучку, перерахуй",
    poor: "Ой, гаманець не той!"
  },
  marichka: {
    name: "Марічка",
    face: "boy",
    want: (n) => `${n}! На всіх друзів!`,
    pay: (m) => `Ми склалися: ${m}!`,
    ok: "Ви найкращі!",
    bad: "А нас учили інакше…",
    poor: "Ми ще назбираємо!"
  },
  grum: {
    name: "Гоблін Грум",
    face: null,
    want: (n) => `${n}! Гр-р… будь ласка`,
    pay: (m) => `Гр-р! ${m}!`,
    ok: "Гр-р! Смачно!",
    bad: "Гр-р?!",
    poor: "Гр-р… сумно"
  },
  zuzia: {
    name: "Гоблінка Зузя",
    face: null,
    want: (n) => `${n}, і загорніть гарно!`,
    pay: (m) => `${m}, блискучі!`,
    ok: "Яка краса!",
    bad: "Я гоблінка, а не дурна!",
    poor: "А якщо я заспіваю?"
  }
}
