import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { a as boxesOf, l as typeName, n as Halt, p as PYTHON_METHODS, r as execute, s as repr, t as parse, u as PyError } from "./theme-DN9WymFe.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { t as CodeEditor } from "./python-B9lJLY9T.js";
// src/core/land2/kit.ts
/** The run stops because the day went wrong, not because the program has a mistake in its code. */
var Stop = class {
	text;
	constructor(text) {
		this.text = text;
	}
};
var fail = (text) => {
	throw new Stop(text);
};
var oneArg = (call, args, line, sample) => {
	if (args.length !== 1) throw new PyError(`У дужках ${call}() має бути одне значення: ${sample}`, line);
	return args[0] ?? null;
};
var noArgs = (call, args, line) => {
	if (args.length > 0) throw new PyError(`У дужках ${call}() нічого писати не треба`, line);
};
var wholeNumber = (call, value, line) => {
	if (typeof value === "string") throw new PyError(`Для ${call}() потрібне число, а ${repr(value)} це текст. Перетвори його на число: int(…)`, line);
	if (typeof value !== "number" || !Number.isInteger(value)) throw new PyError(`Для ${call}() потрібне ціле число, а тут ${typeName(value)}`, line);
	return value;
};
/** The rules of a place get only the days of their own kind. */
var rulesFor = (kind, make) => (day, emit, run) => {
	if (day.kind !== kind) throw new Error(`A day of ${day.kind} in the place of ${kind}`);
	return make(day, emit, run);
};
// src/core/land2/bells.ts
var NOTES = [
	"до",
	"ре",
	"мі",
	"фа",
	"соль",
	"ля",
	"сі"
];
var NOTE_LIST = `notes = ["до", "ре", "мі", "фа", "соль", "ля", "сі"]`;
var PHRASE$1 = [
	"до",
	"сі",
	"до",
	"ля"
];
var CHORUS = [
	"мі",
	"соль",
	"ля",
	"соль"
];
var ring = (note) => `bell.ring("${note}")`;
var tuneDay = (tune, high = false) => [{
	kind: "bells",
	label: "Мелодія",
	tune,
	high
}];
var bells = {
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
			{
				name: "Луна",
				code: `song = ["до", "мі", "соль", "сі"]\nfor note in song:\n    for i in range(3):\n        bell.ring(note)`
			},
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
			start: PHRASE$1.map(ring).join("\n"),
			solution: `for i in range(4):\n${PHRASE$1.map((n) => "    " + ring(n)).join("\n")}`,
			chips: ["for i in range(4):"],
			won: "Дзвони знову дзвонять!",
			days: tuneDay([
				0,
				1,
				2,
				3
			].flatMap(() => PHRASE$1), true)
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
			about: "Приспів уже записано у функції chorus, і щоб його зіграти, досить написати chorus(). У пісні він звучить 3 рази. Натисни «Послухати» й допиши її до кінця.",
			hint: "Порядок такий: chorus(), дві ноти «до», chorus(), дві ноти «ре», chorus().",
			start: `def chorus():\n${CHORUS.map((n) => "    " + ring(n)).join("\n")}\n\nchorus()\nbell.ring("до")\nbell.ring("до")`,
			solution: `def chorus():\n${CHORUS.map((n) => "    " + ring(n)).join("\n")}\n\nchorus()\nbell.ring("до")\nbell.ring("до")\nchorus()\nbell.ring("ре")\nbell.ring("ре")\nchorus()`,
			chips: ["chorus()", "bell.ring(\"ре\")"],
			won: "Пісня звучить чудово!",
			days: tuneDay([
				...CHORUS,
				"до",
				"до",
				...CHORUS,
				"ре",
				"ре",
				...CHORUS
			])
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
			days: tuneDay(Array.from({ length: 14 }, (_, i) => NOTES[i * 2 % 7] ?? ""))
		}
	],
	make: rulesFor("bells", (day, emit, { free }) => {
		let n = 0;
		return {
			tool: ({ args }, line) => {
				const note = oneArg("bell.ring", args, line, "bell.ring(\"до\")");
				if (typeof note !== "string" || !NOTES.includes(note)) throw new PyError(`Немає дзвона ${repr(note)}. Є: ${NOTES.join(", ")}`, line);
				const good = free || day.tune[n] === note;
				emit({
					k: "ring",
					note,
					good
				});
				n += 1;
				if (!free && n > day.tune.length) fail("Мелодія вже закінчилася, а програма грає далі.");
				if (!good) fail(`Нота номер ${n} має бути «${day.tune[n - 1]}», а прозвучала «${note}».`);
				return null;
			},
			end: () => free || n === day.tune.length ? null : `Мелодія не закінчена. Прозвучало нот: ${n} із ${day.tune.length}.`
		};
	})
};
// src/core/land2/cloth.ts
/** Threads and how they look. */
var THREADS = {
	червона: "#c8202f",
	чорна: "#22222a",
	синя: "#2459b3",
	жовта: "#e6a817",
	зелена: "#2f8f4e"
};
var isThread = (v) => typeof v === "string" && Object.hasOwn(THREADS, v);
var clothDay = (test) => {
	const target = /* @__PURE__ */ new Map();
	for (let x = 0; x < 9; x++) for (let y = 0; y < 9; y++) if (test(x, y)) target.set(`${x},${y}`, "червона");
	return [{
		kind: "cloth",
		label: "Замовлення",
		target
	}];
};
var cloth = {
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
			about: "Виший те саме, що намальовано ліворуч. Не вистачає одного ока. У кожного стібка є два числа: перше показує, де він по горизонталі, друге по вертикалі.",
			hint: "Наведи мишку на клітинку зразка або торкнись її, і побачиш обидва числа. Для другого ока це 6 і 2.",
			start: `needle.stitch(2, 2, "червона")\nneedle.stitch(2, 5, "червона")\nneedle.stitch(3, 6, "червона")\nneedle.stitch(4, 6, "червона")\nneedle.stitch(5, 6, "червона")\nneedle.stitch(6, 5, "червона")`,
			solution: `needle.stitch(2, 2, "червона")\nneedle.stitch(2, 5, "червона")\nneedle.stitch(3, 6, "червона")\nneedle.stitch(4, 6, "червона")\nneedle.stitch(5, 6, "червона")\nneedle.stitch(6, 5, "червона")\nneedle.stitch(6, 2, "червона")`,
			chips: ["needle.stitch(0, 0, \"червона\")"],
			won: "Усміхається!",
			days: clothDay((x, y) => [
				"2,2",
				"6,2",
				"2,5",
				"3,6",
				"4,6",
				"5,6",
				"6,5"
			].includes(`${x},${y}`))
		},
		{
			name: "Річка",
			limit: 3,
			about: "Виший річку: 9 стібків у рядку 4. Можна написати лише 3 команди, тому використай цикл.",
			hint: "Цикл for i in range(9): перебирає числа від 0 до 8. Перше число стібка має бути i.",
			start: `for i in range(3):\n    needle.stitch(i, 4, "червона")`,
			solution: `for i in range(9):\n    needle.stitch(i, 4, "червона")`,
			chips: ["for i in range(9):", "needle.stitch(i, 4, \"червона\")"],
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
			chips: ["for i in range(9):", "needle.stitch(i, i, \"червона\")"],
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
			chips: ["8 - i", "needle.stitch(8 - i, i, \"червона\")"],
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
		const done = /* @__PURE__ */ new Set();
		return {
			tool: ({ args }, line) => {
				const [first = null, second = null, color = null] = args;
				if (args.length !== 3) throw new PyError("У дужках мають бути три значення: needle.stitch(4, 4, \"червона\")", line);
				const x = wholeNumber("needle.stitch", first, line);
				const y = wholeNumber("needle.stitch", second, line);
				if (!isThread(color)) throw new PyError(`Немає нитки ${repr(color)}. Є: ${Object.keys(THREADS).join(", ")}`, line);
				if (x < 0 || y < 0 || x >= 9 || y >= 9) throw new PyError(`Клітинки ${x}, ${y} немає на полотні. Числа можуть бути від 0 до 8`, line);
				const good = free || day.target.get(`${x},${y}`) === color;
				emit({
					k: "stitch",
					x,
					y,
					color,
					good
				});
				if (!good) fail(`На зразку в клітинці ${x}, ${y} немає стібка.`);
				done.add(`${x},${y}`);
				return null;
			},
			end: () => free || done.size === day.target.size ? null : `Готово стібків: ${done.size} із ${day.target.size}. Ті, яких не вистачає, обведено жовтим.`
		};
	})
};
// src/core/land2/fort.ts
/** The archer shoots to this distance, and the catapult only farther. */
var NEAR = 3;
var wave = (label, ...list) => ({
	kind: "fort",
	label,
	wave: list.map(([who, distance]) => ({
		who,
		distance
	}))
});
/** The function that the tower calls each time somebody comes to the bridge. */
var DEFEND = "defend";
var fort = {
	id: "fort",
	name: "Оборона",
	idea: "функція для вежі",
	stages: [
		{
			name: "Катапульта",
			tools: { catapult: ["fire"] },
			about: "Коли до мосту хтось підходить, вежа виконує твою функцію defend. Камінь має впасти біля гобліна. Для цього сила пострілу має бути вдвічі більша за відстань.",
			hint: "Відстань до гобліна записано в distance. Отже, сила пострілу: distance * 2.",
			start: `def defend(who, distance):\n    catapult.fire(12)`,
			solution: `def defend(who, distance):\n    catapult.fire(distance * 2)`,
			chips: ["distance * 2", "catapult.fire(distance)"],
			won: "Вежа сама цілиться!",
			days: [wave("Хвиля 1", ["гоблін", 6], ["гоблін", 9]), wave("Хвиля 2", ["гоблін", 4], ["гоблін", 7], ["гоблін", 5])]
		},
		{
			name: "Лучник",
			tools: {
				catapult: ["fire"],
				archer: ["shoot"]
			},
			about: `Катапульта не може стріляти ближче ніж на 4. А лучник стріляє не далі ніж на ${NEAR}. Напиши умову, щоб вежа сама обирала, хто стріляє.`,
			hint: "Якщо distance <= 3, має стріляти archer.shoot(). Інакше, після else:, стріляє катапульта.",
			solution: `def defend(who, distance):\n    if distance <= 3:\n        archer.shoot()\n    else:\n        catapult.fire(distance * 2)`,
			chips: [
				"if distance <= 3:",
				"archer.shoot()",
				"else:"
			],
			won: "Вежа сама обирає зброю!",
			days: [wave("Хвиля 1", ["гоблін", 7], ["гоблін", 2]), wave("Хвиля 2", ["гоблін", 3], ["гоблін", 4], ["гоблін", 1])]
		},
		{
			name: "Вода",
			tools: {
				catapult: ["fire"],
				archer: ["shoot"],
				water: ["pour"]
			},
			about: "Якщо прийшов гоблін із факелом, загаси факел водою: water.pour(). Хто саме прийшов, записано в who.",
			hint: "Спершу перевір if who == \"факел\": і вилий воду: water.pour(). А умову лучника почни з elif.",
			solution: `def defend(who, distance):\n    if who == "факел":\n        water.pour()\n    elif distance <= 3:\n        archer.shoot()\n    else:\n        catapult.fire(distance * 2)`,
			chips: [
				"if who == \"факел\":",
				"water.pour()",
				"elif distance <= 3:"
			],
			won: "Міст урятовано!",
			days: [wave("Хвиля 1", ["гоблін", 5], ["факел", 5]), wave("Хвиля 2", ["факел", 2], ["гоблін", 2], ["факел", 8], ["гоблін", 8])]
		},
		{
			name: "Вівці",
			tools: {
				catapult: ["fire"],
				archer: ["shoot"],
				water: ["pour"],
				gate: ["open"]
			},
			about: "Серед гоблінів ідуть вівці. У них не можна стріляти. Відчини їм ворота: gate.open().",
			hint: "Додай ще одну умову elif who == \"вівця\": і напиши під нею gate.open().",
			solution: `def defend(who, distance):\n    if who == "факел":\n        water.pour()\n    elif who == "вівця":\n        gate.open()\n    elif distance <= 3:\n        archer.shoot()\n    else:\n        catapult.fire(distance * 2)`,
			chips: ["elif who == \"вівця\":", "gate.open()"],
			won: "Вівці вдома!",
			days: [wave("Хвиля 1", ["вівця", 6], ["гоблін", 6]), wave("Хвиля 2", ["вівця", 2], ["факел", 3], ["вівця", 9], ["гоблін", 1])]
		},
		{
			name: "Ватажок",
			tools: {
				catapult: ["fire"],
				archer: ["shoot"],
				water: ["pour"],
				gate: ["open"]
			},
			about: "Щит ватажка трісне, якщо влучити в нього каменем 3 рази. Для інших гоблінів вистачає одного.",
			hint: "Додай умову elif who == \"ватажок\": а під нею цикл for i in range(3): з пострілом катапульти.",
			solution: `def defend(who, distance):\n    if who == "факел":\n        water.pour()\n    elif who == "вівця":\n        gate.open()\n    elif who == "ватажок":\n        for i in range(3):\n            catapult.fire(distance * 2)\n    elif distance <= 3:\n        archer.shoot()\n    else:\n        catapult.fire(distance * 2)`,
			chips: ["elif who == \"ватажок\":", "for i in range(3):"],
			won: "Твоя функція керує всією вежею!",
			days: [wave("Хвиля 1", ["гоблін", 4], ["ватажок", 6]), wave("Хвиля 2", ["вівця", 5], ["ватажок", 8], ["факел", 4], ["гоблін", 2])]
		}
	],
	make: rulesFor("fort", (_day, emit) => guarding(emit))
};
var isGate = (world) => "come" in world;
var SHOTS = {
	catapult: "fire",
	archer: "shoot",
	water: "pour",
	gate: "open"
};
var guarding = (emit) => {
	let foe = null;
	const tell = (v, k, power, good) => emit({
		k,
		power,
		land: power / 2,
		i: v.i,
		who: v.who,
		distance: v.distance,
		hits: v.hits,
		good
	});
	const hit = (v, k, power, last) => {
		v.hits += 1;
		if (last) v.done = true;
		tell(v, k, power, true);
	};
	const miss = (v, k, power, text) => {
		tell(v, k, power, false);
		return fail(text);
	};
	const powerOf = ({ tool, method, args }, line) => {
		if (tool !== "catapult") {
			noArgs(`${tool}.${method}`, args, line);
			return 0;
		}
		const power = wholeNumber("catapult.fire", oneArg("catapult.fire", args, line, "catapult.fire(8)"), line);
		if (power < 0) throw new PyError("Сила не може бути меншою за нуль", line);
		return power;
	};
	const use = (v, tool, power) => {
		const { who, distance } = v;
		const k = SHOTS[tool] ?? "idle";
		if (tool === "gate") {
			if (who !== "вівця") miss(v, k, power, `Не можна відчиняти ворота, коли там «${who}». Відчиняй їх лише вівцям.`);
			return hit(v, k, power, true);
		}
		if (who === "вівця") miss(v, k, power, "Це ж вівця! Їй треба відчинити ворота.");
		if (tool === "water") {
			if (who !== "факел") miss(v, k, power, `Вода потрібна лише проти факела, а там «${who}».`);
			return hit(v, k, power, true);
		}
		if (who === "факел") miss(v, k, power, "Там гоблін із факелом. Проти нього потрібна вода.");
		if (tool === "archer") {
			if (distance > NEAR) miss(v, k, power, `Стріла не долетіла. Відстань ${distance}, а лучник стріляє не далі ніж на ${NEAR}.`);
			return hit(v, k, power, true);
		}
		if (distance <= NEAR) miss(v, k, power, `Відстань ${distance}. Катапульта не може стріляти так близько.`);
		if (power / 2 !== distance) miss(v, k, power, `Камінь упав на відстані ${power / 2}, а гоблін на відстані ${distance}.`);
		return hit(v, k, power, who !== "ватажок" || v.hits === 2);
	};
	return {
		come: (i, who, distance) => {
			foe = {
				i,
				who,
				distance,
				hits: 0,
				done: false
			};
			emit({
				k: "come",
				i,
				who,
				distance
			});
		},
		leave: () => {
			if (foe === null || foe.done) return;
			miss(foe, "idle", 0, foe.hits > 0 ? `Щит ще цілий. Влучань було ${foe.hits}, а треба 3.` : `До вежі підійшли («${foe.who}»), а функція нічого не зробила.`);
		},
		tool: (call, line) => {
			if (foe === null) throw new PyError(`Ця команда має бути всередині функції ${DEFEND}`, line);
			const power = powerOf(call, line);
			if (foe.done) fail("Гоблін уже відступив, стріляти більше не треба.");
			use(foe, call.tool, power);
			return null;
		},
		end: () => null
	};
};
// src/core/land2/road.ts
var DIRS = {
	0: [1, 0],
	1: [0, 1],
	2: [-1, 0],
	3: [0, -1]
};
var turned = (dir, by) => (dir + by + 4) % 4;
/** A path from legs: how to turn, then how many cells to go. */
var trail = (start, dir, legs) => {
	let [x, y] = start;
	let to = dir;
	const cells = [start];
	for (const [turn, steps] of legs) {
		to = turned(to, turn);
		for (let i = 0; i < steps; i++) {
			x += DIRS[to][0];
			y += DIRS[to][1];
			cells.push([x, y]);
		}
	}
	return {
		start,
		dir,
		cells,
		goal: [x, y]
	};
};
var road = {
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
			days: [{
				kind: "road",
				label: "Стежка",
				...trail([1, 3], 0, [[0, 4]]),
				look: "robot"
			}]
		},
		{
			name: "Поворот",
			chips: ["hero.turn_left()", "hero.turn_right()"],
			about: "До дзвіниці треба пройти 4 кроки, повернути ліворуч і пройти ще 3. У програмі бракує повороту.",
			hint: "Напиши hero.turn_left() між двома рядками.",
			start: "hero.move(4)\nhero.move(3)",
			solution: "hero.move(4)\nhero.turn_left()\nhero.move(3)",
			won: "Дійшли до дзвіниці!",
			days: [{
				kind: "road",
				label: "Стежка",
				...trail([1, 4], 0, [[0, 4], [-1, 3]]),
				look: "tower"
			}]
		},
		{
			name: "До міста",
			chips: ["steps = 4"],
			about: "Дорога до міста має три однакові частини. Скільки кроків у кожній, записано у змінній steps. Зараз там неправильне число.",
			hint: "Порахуй, скільки кроків до першого повороту, і запиши це число в steps.",
			start: "steps = 2\nhero.move(steps)\nhero.turn_right()\nhero.move(steps)\nhero.turn_left()\nhero.move(steps)",
			solution: "steps = 3\nhero.move(steps)\nhero.turn_right()\nhero.move(steps)\nhero.turn_left()\nhero.move(steps)",
			won: "Ти дійшов до міста!",
			days: [{
				kind: "road",
				label: "Стежка",
				...trail([1, 1], 0, [
					[0, 3],
					[1, 3],
					[-1, 3]
				]),
				look: "town"
			}]
		}
	],
	make: rulesFor("road", (day, emit) => {
		let [x, y] = day.start;
		let dir = day.dir;
		return {
			act: (action) => {
				if (action !== "move") {
					const from = dir;
					dir = turned(dir, action === "turnRight" ? 1 : -1);
					emit({
						k: "turn",
						x,
						y,
						dir,
						from
					});
					return;
				}
				const [fx, fy] = [x, y];
				x += DIRS[dir][0];
				y += DIRS[dir][1];
				const good = day.cells.some(([a, b]) => a === x && b === y);
				emit({
					k: "step",
					x,
					y,
					fx,
					fy,
					dir,
					good
				});
				if (!good) fail("Лицар зійшов зі стежки й потрапив у замет.");
			},
			end: () => x === day.goal[0] && y === day.goal[1] ? null : "Лицар ще не дійшов. Потрібна позначена клітинка."
		};
	})
};
// src/core/land2/people.ts
var PEOPLE = {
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
	ostap: {
		name: "Остап",
		face: "hunter",
		want: (n) => `${n}.`,
		pay: (m) => `${m}.`,
		ok: "Угу.",
		bad: "Не те.",
		poor: "Ясно."
	},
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
};
// src/core/land2/shop.ts
var PRICES = {
	білий: 12,
	житній: 10,
	бублик: 5,
	мед: 30
};
var guest = (who, money, count = 1, goods = "білий") => ({
	who,
	money,
	count,
	goods
});
var shopDays = (...queues) => queues.map((queue, i) => ({
	kind: "shop",
	label: `День ${i + 1}`,
	queue,
	line: queue.map((x) => x.who)
}));
/** One morning, one queue: the till runs the program again for each customer. */
var inLine = (...guests) => guests.map((one, i) => ({
	kind: "shop",
	label: PEOPLE[one.who].name,
	queue: [one],
	line: guests.slice(i).map((x) => x.who)
}));
/** The till of the shop. One program grows here stage by stage, and 20 years later it goes on in the player's own shop. */
var shop = {
	id: "shop",
	name: "Крамниця Панаса",
	idea: "програма для каси",
	stages: [
		{
			name: "Каса",
			tools: { shop: ["total"] },
			about: "Каса питає покупця, скільки хлібин він хоче, і каже, скільки платити. Одна хлібина коштує 12. Зараз каса всім каже 12, навіть якщо беруть три.",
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
			hint: "Допиши два рядки: money = int(input(\"Скільки даєте?\")) і shop.change(…). Решта це гроші покупця мінус ціна всіх хлібин: money - count * 12.",
			solution: `count = int(input("Скільки штук?"))\nshop.total(count * 12)\nmoney = int(input("Скільки даєте?"))\nshop.change(money - count * 12)`,
			chips: ["money = int(input(\"Скільки даєте?\"))", "shop.change(money - count * 12)"],
			won: "Решта правильна!",
			days: inLine(guest("halia", 20), guest("kyrylo", 50, 3), guest("solomia", 100, 5))
		},
		{
			name: "Різний хліб",
			tools: { shop: ["total", "change"] },
			about: "Білий хліб коштує 12, а житній 10. Хай каса спитає, що саме бере покупець, і сама вибере ціну.",
			hint: "Після count додай питання: kind = input(\"Що саме?\"). Потім умова: якщо kind == \"житній\", то price = 10, інакше price = 12. Далі рахуй з price замість 12.",
			solution: `count = int(input("Скільки штук?"))\nkind = input("Що саме?")\nif kind == "житній":\n    price = 10\nelse:\n    price = 12\nshop.total(count * price)\nmoney = int(input("Скільки даєте?"))\nshop.change(money - count * price)`,
			chips: [
				"kind = input(\"Що саме?\")",
				"if kind == \"житній\":",
				"price = 10",
				"else:",
				"price = 12",
				"count * price"
			],
			won: "Каса розрізняє хліб!",
			days: inLine(guest("stepan", 20), guest("kyrylo", 50, 3, "житній"), guest("ostap", 40, 2))
		},
		{
			name: "Бублики",
			tools: { shop: ["total", "change"] },
			about: "Тепер є ще й бублики по 5. Додай у касу третю ціну.",
			hint: "Між if та else встав ще одну умову: elif kind == \"бублик\": і під нею price = 5.",
			solution: `count = int(input("Скільки штук?"))\nkind = input("Що саме?")\nif kind == "житній":\n    price = 10\nelif kind == "бублик":\n    price = 5\nelse:\n    price = 12\nshop.total(count * price)\nmoney = int(input("Скільки даєте?"))\nshop.change(money - count * price)`,
			chips: ["elif kind == \"бублик\":", "price = 5"],
			won: "Вистачило всім!",
			days: inLine(guest("marichka", 50, 6, "бублик"), guest("baba", 50, 4, "житній"), guest("taras", 20, 4, "бублик"), guest("halia", 50, 2))
		}
	],
	make: rulesFor("shop", (day, emit, { at }) => selling(day, emit, {
		takesMoney: at >= 1,
		asksKind: at >= 2
	}))
};
var own = {
	id: "own",
	name: "Своя крамниця",
	idea: "програма росте щодня",
	after: ["shop", 3],
	stages: [
		{
			name: "Черга",
			tools: { shop: [
				"total",
				"change",
				"has_customer"
			] },
			about: "Щодня приходить різна кількість людей. Зроби так, щоб програма працювала, поки в черзі хтось є.",
			hint: "Напиши першим рядком while shop.has_customer(): і зсунь решту рядків праворуч.",
			solution: `while shop.has_customer():\n    count = int(input("Скільки штук?"))\n    kind = input("Що саме?")\n    if kind == "житній":\n        price = 10\n    elif kind == "бублик":\n        price = 5\n    else:\n        price = 12\n    shop.total(count * price)\n    money = int(input("Скільки даєте?"))\n    shop.change(money - count * price)`,
			chips: ["while shop.has_customer():"],
			won: "Ти обслужив усю чергу!",
			days: shopDays([guest("kyrylo", 20), guest("grum", 40, 3, "житній")], [
				guest("stepan", 24, 2),
				guest("zuzia", 15, 2, "бублик"),
				guest("halia", 50, 4),
				guest("ostap", 12)
			], [
				guest("ostap", 60, 5),
				guest("grum", 30, 1),
				guest("halia", 36, 3)
			])
		},
		{
			name: "Бракує грошей",
			tools: { shop: [
				"total",
				"change",
				"has_customer",
				"refuse"
			] },
			about: "Декому не вистачає грошей. Таким покупцям чемно відмов: shop.refuse(). Усім іншим поверни решту.",
			hint: "Перевір умову if money < count * price: Якщо вона правдива, відмов. А решту рахуй після else:",
			solution: `while shop.has_customer():\n    count = int(input("Скільки штук?"))\n    kind = input("Що саме?")\n    if kind == "житній":\n        price = 10\n    elif kind == "бублик":\n        price = 5\n    else:\n        price = 12\n    shop.total(count * price)\n    money = int(input("Скільки даєте?"))\n    if money < count * price:\n        shop.refuse()\n    else:\n        shop.change(money - count * price)`,
			chips: [
				"if money < count * price:",
				"shop.refuse()",
				"else:"
			],
			won: "Ніхто не образився!",
			days: shopDays([
				guest("grum", 20),
				guest("ostap", 20, 2),
				guest("kyrylo", 50, 3)
			], [guest("solomia", 10), guest("zuzia", 24, 2)], [
				guest("halia", 100, 9),
				guest("ostap", 48, 4),
				guest("stepan", 35, 3)
			])
		},
		{
			name: "Мед",
			tools: { shop: [
				"total",
				"change",
				"has_customer",
				"refuse"
			] },
			about: "У крамниці з'явився мед по 30. Додай у касу ще одну ціну.",
			hint: "Перед else встав ще одну умову: elif kind == \"мед\": і під нею price = 30.",
			solution: `while shop.has_customer():\n    count = int(input("Скільки штук?"))\n    kind = input("Що саме?")\n    if kind == "житній":\n        price = 10\n    elif kind == "бублик":\n        price = 5\n    elif kind == "мед":\n        price = 30\n    else:\n        price = 12\n    shop.total(count * price)\n    money = int(input("Скільки даєте?"))\n    if money < count * price:\n        shop.refuse()\n    else:\n        shop.change(money - count * price)`,
			chips: ["elif kind == \"мед\":", "price = 30"],
			won: "Твоя програма виросла з двох рядків до цілої крамниці!",
			days: shopDays([
				guest("ostap", 20),
				guest("grum", 50, 1, "мед"),
				guest("kyrylo", 50, 2, "мед")
			], [
				guest("zuzia", 30, 1, "мед"),
				guest("stepan", 40, 3),
				guest("ostap", 20, 1, "мед")
			], [
				guest("grum", 100, 3, "мед"),
				guest("kyrylo", 100, 8),
				guest("solomia", 36, 3),
				guest("halia", 29, 1, "мед")
			])
		}
	],
	make: rulesFor("shop", (day, emit) => selling(day, emit, {
		takesMoney: true,
		asksKind: true
	}))
};
var selling = (day, emit, till) => {
	let at = 0;
	let told = 0;
	let named = false;
	let earned = 0;
	/** What the customer says, in this order. */
	const answersOf = (g) => [
		String(g.count),
		...till.asksKind ? [g.goods] : [],
		...till.takesMoney ? [String(g.money)] : []
	];
	const isMoney = (g, i) => till.takesMoney && i === answersOf(g).length - 1;
	const now = (line) => {
		const g = day.queue[at];
		if (g === void 0) throw new PyError("У черзі вже нікого немає", line);
		return g;
	};
	const next = () => {
		at += 1;
		told = 0;
		named = false;
	};
	const total = (g, sum) => {
		const { name } = PEOPLE[g.who];
		const cost = g.count * PRICES[g.goods];
		if (told < answersOf(g).length - (till.takesMoney ? 1 : 0)) fail(told === 0 ? "Каса ще не знає, скільки хлібин хоче покупець. Спершу спитай у нього." : "Каса не спитала, що саме бере покупець. Білий і житній коштують по-різному.");
		const good = sum === cost;
		const last = !till.takesMoney;
		if (last && good) earned += cost;
		emit({
			k: "total",
			at,
			sum,
			good,
			last,
			earned
		});
		if (!good) fail(`${name} бере: ${till.asksKind ? g.goods : "хліб"}, ${g.count} шт. по ${PRICES[g.goods]}. Це коштує ${cost}, а каса сказала ${sum}.`);
		named = true;
		if (last) next();
	};
	const refuse = (g) => {
		const cost = g.count * PRICES[g.goods];
		const good = g.money < cost;
		emit({
			k: "refuse",
			at,
			good,
			earned
		});
		if (!good) fail(`${PEOPLE[g.who].name}: треба заплатити ${cost}, а дали ${g.money}. Грошей вистачає, відмовляти не треба.`);
		next();
	};
	const giveChange = (g, change) => {
		const { name } = PEOPLE[g.who];
		const cost = g.count * PRICES[g.goods];
		const good = change === g.money - cost && g.money >= cost;
		if (good) earned += cost;
		emit({
			k: "change",
			at,
			change,
			good,
			earned
		});
		if (g.money < cost) fail(`${name}: треба заплатити ${cost}, а дали лише ${g.money}. Грошей не вистачає, а каса рахує решту.`);
		if (!good) fail(`${name}: треба заплатити ${cost}, а дали ${g.money}. Решта має бути ${g.money - cost}, а каса дала ${change}.`);
		next();
	};
	return {
		input: (prompt, line) => {
			const g = now(line);
			const answer = answersOf(g)[told];
			const money = isMoney(g, told);
			if (answer === void 0) throw new PyError("Цей покупець уже все сказав, більше питати не треба", line);
			if (money && !named) fail("Покупець ще не знає, скільки платити. Спершу назви суму: shop.total(…).");
			emit({
				k: "ask",
				at,
				prompt,
				answer,
				part: money ? "pay" : told === 0 ? "want" : "kind",
				coins: money ? g.money : 0,
				earned
			});
			told += 1;
			return answer;
		},
		tool: ({ method, args }, line) => {
			if (method === "has_customer") {
				noArgs("shop.has_customer", args, line);
				return at < day.queue.length;
			}
			const g = now(line);
			if (method === "total") {
				total(g, wholeNumber("shop.total", oneArg("shop.total", args, line, "shop.total(12)"), line));
				return null;
			}
			if (told < answersOf(g).length) fail("Покупець ще не дав грошей. Спершу спитай, скільки він дає.");
			if (method === "refuse") {
				noArgs("shop.refuse", args, line);
				refuse(g);
			} else giveChange(g, wholeNumber("shop.change", oneArg("shop.change", args, line, "shop.change(8)"), line));
			return null;
		},
		end: () => {
			const g = day.queue[at];
			if (g === void 0) return null;
			if (named) return told === answersOf(g).length ? "Покупець заплатив і чекає на решту." : "Каса сказала, скільки платити, але не взяла грошей.";
			return `Обслужено покупців: ${at} із ${day.queue.length}. Інші ще чекають.`;
		}
	};
};
// src/core/land2/places.ts
/** The places in the order of the story. */
var PLACES = [
	road,
	shop,
	bells,
	cloth,
	fort,
	own
];
var BY_ID = {
	road,
	shop,
	bells,
	cloth,
	fort,
	own
};
var placeOf$1 = (id) => BY_ID[id];
var isPlaceId = (id) => Object.hasOwn(BY_ID, id);
var stageOf = (place, at) => {
	const stage = place.stages[at];
	if (stage === void 0) throw new Error(`No stage ${at} in ${place.id}`);
	return stage;
};
/** The stage whose program the next one goes on with: in a growing game it can be in an earlier place. */
var before = (place, at) => at > 0 ? [place.id, at - 1] : place.after ?? null;
/** The program a stage opens with: its own, or the solution of the stage before. */
var startOf = (place, at) => {
	const { start } = stageOf(place, at);
	if (start !== void 0) return start;
	const from = before(place, at);
	return from === null ? "" : stageOf(placeOf$1(from[0]), from[1]).solution;
};
var count = (body) => body.reduce((n, s) => n + 1 + ("body" in s ? count(s.body) : 0) + ("orelse" in s ? count(s.orelse) : 0), 0);
/** How many commands a program has: a loop or an `if` is one, and so is each command inside it. Null: it has a mistake. */
var commandsOf = (source) => {
	try {
		return count(parse(source));
	} catch {
		return null;
	}
};
var MAX_EVENTS = 300;
var MAX_PRINTED = 40;
var ENDLESS = "Програма працює без кінця. Перевір, чи цикл може закінчитися.";
var ROAD_METHODS$1 = [
	"move",
	"turn_left",
	"turn_right"
];
var TOWER = "<вежа>";
var name = (id) => ({
	k: "name",
	id,
	line: 0
});
var literal = (value) => typeof value === "string" ? {
	k: "string",
	value,
	line: 0
} : {
	k: "number",
	value,
	line: 0
};
var callOf = (fn, ...args) => ({
	k: "expr",
	expr: {
		k: "call",
		fn,
		args: args.map(literal),
		line: 0
	},
	line: 0
});
var towerCall = (method, ...args) => callOf({
	k: "attribute",
	object: name(TOWER),
	name: method,
	line: 0
}, ...args);
var defending = (day) => day.wave.flatMap(({ who, distance }, i) => [
	towerCall("come", i),
	callOf(name(DEFEND), who, distance),
	towerCall("leave")
]);
var visitorBoxes = (day, i) => {
	const visitor = day.wave[i];
	return visitor === void 0 ? [] : [{
		name: "who",
		value: `"${visitor.who}"`,
		kind: "str"
	}, {
		name: "distance",
		value: String(visitor.distance),
		kind: "int"
	}];
};
var drive = (place, day, program, run) => {
	const events = [];
	const printed = [];
	let boxes = [];
	let visitor = null;
	let line = 0;
	let globals = /* @__PURE__ */ new Map();
	const world = place.make(day, (event) => {
		if (events.length >= MAX_EVENTS) fail(ENDLESS);
		events.push({
			...event,
			line,
			boxes: visitor ?? boxesOf(globals)
		});
	}, run);
	const result = (ok, text, at, inCode) => ({
		ok,
		text,
		line: at,
		inCode,
		events,
		boxes,
		printed
	});
	const tower = (gate, fortDay, method, i) => {
		const who = typeof i === "number" ? fortDay.wave[i] : void 0;
		line = 0;
		if (method === "come" && who !== void 0 && typeof i === "number") {
			visitor = visitorBoxes(fortDay, i);
			gate.come(i, who.who, who.distance);
		} else gate.leave();
		return null;
	};
	const host = {
		act: (action, at, g) => {
			globals = g;
			line = at;
			world.act?.(action);
		},
		sense: () => false,
		allows: (method) => place.id === "road" && ROAD_METHODS$1.includes(method.name),
		print: (text) => {
			if (printed.length < MAX_PRINTED) printed.push(text);
		},
		input: (prompt, at) => {
			line = at;
			if (world.input === void 0) throw new PyError("Тут ніхто не відповідає на input()", at);
			return world.input(prompt, at);
		},
		stopped: (g) => {
			if (visitor === null) boxes = boxesOf(g);
		},
		tools: {
			...stageOf(place, run.at).tools ?? place.tools,
			...isGate(world) ? { [TOWER]: ["come", "leave"] } : {}
		},
		tool: (call, at, g) => {
			globals = g;
			if (call.tool === TOWER && isGate(world) && day.kind === "fort") return tower(world, day, call.method, call.args[0] ?? null);
			line = at;
			return world.tool?.(call, at) ?? null;
		}
	};
	const calls = day.kind === "fort" ? defending(day) : [];
	try {
		const steps = execute([...program, ...calls], host);
		while (steps.next(false).done !== true);
		const missing = world.end();
		return result(missing === null, missing, null, false);
	} catch (e) {
		if (e instanceof Stop) return result(false, e.text, line === 0 ? null : line, false);
		if (e instanceof PyError) return result(false, e.message, e.line === 0 ? null : e.line, true);
		if (e instanceof Halt) return result(false, ENDLESS, null, true);
		throw e;
	}
};
var refused = (text, line) => [{
	ok: false,
	text,
	line,
	inCode: true,
	events: [],
	boxes: [],
	printed: []
}];
var parsed = (source) => {
	try {
		return parse(source);
	} catch (e) {
		if (e instanceof PyError) return e;
		throw e;
	}
};
/** Runs a program on every day of a stage. It stops at the first day that the program does not pass. */
var judgeLand = (place, source, run) => {
	const program = parsed(source);
	if (program instanceof PyError) return refused(program.message, program.line);
	if (program.length === 0) return refused("Програма порожня.", null);
	const stage = stageOf(place, run.at);
	const size = count(program);
	if (!run.free && stage.limit !== void 0 && size > stage.limit) return refused(`Тут можна написати не більше ніж ${stage.limit} команд, а в тебе ${size}. Використай цикл.`, null);
	if (place.id === "fort" && !program.some((s) => s.k === "def" && s.name === "defend")) return refused(`У програмі немає функції ${DEFEND}. Почни її так: def ${DEFEND}(who, distance):`, null);
	const results = [];
	for (const day of run.free ? stage.days.slice(0, 1) : stage.days) {
		const result = drive(place, day, program, run);
		results.push(result);
		if (!result.ok) break;
	}
	return results;
};
// src/core/land2/save.ts
var NEW_LAND2_SAVE = {
	codes: {},
	won: [],
	seen: [],
	last: null,
	allOpen: false
};
var stageKey = (place, at) => `${place}-${at}`;
var freeKey = (place) => `${place}-free`;
var isWon = (save, place, at) => save.won.includes(stageKey(place, at));
var isStageOpen = (save, place, at) => save.allOpen || at === 0 || isWon(save, place, at - 1);
/** A chapter opens after the one before it, so nobody starts in the middle of the story. */
var isPlaceOpen = (save, place) => {
	const previous = PLACES[PLACES.indexOf(place) - 1];
	return save.allOpen || previous === void 0 || isWon(save, previous.id, previous.stages.length - 1) || place.stages.some((_, i) => isWon(save, place.id, i));
};
/** The first stage of the place that is not done yet, or its last one. */
var furthest = (save, place) => {
	const n = place.stages.findIndex((_, i) => !isWon(save, place.id, i));
	return n < 0 ? place.stages.length - 1 : n;
};
var isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var texts = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
var lastOf = (v) => {
	if (!isRecord(v) || typeof v.place !== "string" || !isPlaceId(v.place) || typeof v.at !== "number") return null;
	return placeOf$1(v.place).stages[v.at] === void 0 ? null : {
		place: v.place,
		at: v.at
	};
};
/** Reads a kept save. Text that is not a save, or a part of it that is broken, counts as a new one. */
var decodeLand2 = (text) => {
	if (text === null) return NEW_LAND2_SAVE;
	let raw;
	try {
		raw = JSON.parse(text);
	} catch {
		return NEW_LAND2_SAVE;
	}
	if (!isRecord(raw)) return NEW_LAND2_SAVE;
	return {
		codes: isRecord(raw.codes) ? Object.fromEntries(Object.entries(raw.codes).filter((e) => typeof e[1] === "string")) : {},
		won: texts(raw.won),
		seen: texts(raw.seen),
		last: lastOf(raw.last),
		allOpen: raw.allOpen === true
	};
};
var encodeLand2 = (save) => JSON.stringify(save);
// src/core/land2/story.ts
var SPEAKERS = {
	baba: "Бабуся Орина",
	robot: "Залізко",
	knight: "Лицар",
	panas: "Панас, крамар",
	solomia: "Соломія",
	child: "Марічка",
	chief: "Ватажок",
	buts: "Буц",
	kyrylo: "Пан Кирило",
	halia: "Галя",
	tale: "Земля коду",
	who: "Хтось",
	book: "Книга майстрів"
};
var STORY = {
	road: {
		title: "Глава 1. Ніч, коли замовкли дзвони",
		question: "Чиї це маленькі сліди?",
		stages: [
			{
				before: [
					[
						"tale",
						"Це Земля коду. Дзвони тут дзвонять самі, млин сам меле борошно, а печі самі гріють хати.",
						"village"
					],
					[
						"tale",
						"Колись давно майстри написали для кожної речі, що їй робити. Усі ці записи зібрано в одній великій Книзі. І кожна річ робить саме те, що про неї написано.",
						"book"
					],
					[
						"tale",
						"Книга лежала на самій верхівці дзвіниці, і стеріг її старий робот Залізко.",
						"guard"
					],
					[
						"tale",
						"Минулої ночі була страшна заметіль. Хтось маленький схопив Книгу й побіг, а вітер вирвав із неї сторінки. І дзвони замовкли посеред мелодії.",
						"night"
					],
					[
						"tale",
						"У хаті на краю села прокинулася від холоду бабуся Орина. Вона пішла будити свого онука, лицаря.",
						"morning"
					],
					[
						"baba",
						"Вставай, біда! Піч згасла, млин не крутиться, дзвони мовчать. Мабуть, щось сталося з Книгою.",
						"morning"
					],
					[
						"knight",
						"Піду на дзвіницю й подивлюся. Тільки дорогу так замело, що нічого не видно.",
						"morning"
					],
					[
						"baba",
						"Візьми чоботи майстрів, вони не грузнуть у снігу. Раніше дорогу їм підказувала Книга, а тепер підкажи ти. Скільки кроків напишеш, стільки вони й пройдуть.",
						null
					],
					["who", "Допоможіть! Я тут, у заметі!"],
					["knight", "Хтось кличе на допомогу! Спершу піду до нього."]
				],
				after: [
					["robot", "Дякую! Мене звати Залізко, я охороняв Книгу. Погано охороняв: її вкрали."],
					["knight", "То ти бачив злодія? А чому не зупинив?"],
					[
						"robot",
						"У моєму записі було: «Стій і охороняй». А «дожени» там не було. Я все одно побіг, упав із дзвіниці й покотився аж сюди.",
						"night"
					],
					[
						"knight",
						"Ходімо разом на дзвіницю. Може, злодій лишив якісь сліди.",
						null
					]
				],
				page: "Хтось маленький забрав Книгу майстрів. Робот Залізко, який її охороняв, упав у замет, і лицар його врятував."
			},
			{
				before: [
					["robot", "Дзвіниця он там, за поворотом. Звідти я й упав."],
					["knight", "А чоботи самі повернуть, де треба?"],
					["robot", "Ні. Якщо не написати «поверни», вони підуть прямо в замет. Я вже там був, мені не сподобалось."]
				],
				after: [
					[
						"knight",
						"Порожньо. Книги немає, навіть обкладинки не лишилося.",
						"stand"
					],
					[
						"robot",
						"Сторінки розніс вітер. Якщо ми їх знайдемо й допишемо те, що стерлося, усе знову запрацює.",
						"stand"
					],
					[
						"knight",
						"Дивись, сліди! У селі скажуть, що Книгу вкрав ватажок гоблінів. Але він величезний, а ці сліди маленькі.",
						null
					],
					["robot", "Двадцять дев'ятий розмір. Або це дитина, або дуже обережний велетень."]
				],
				page: "Біля дзвіниці знайшли маленькі сліди. Якщо зібрати й дописати сторінки, усе в селі знову запрацює."
			},
			{
				before: [["knight", "Сліди ведуть до міста. Швидше, поки їх не замело!"], ["robot", "Дорога двічі повертає, але всі три її частини однакові. Чоботам досить одного числа."]],
				after: [["knight", "Ми в місті! А сліди закінчуються біля дверей крамниці."], ["robot", "Може, він зголоднів. Ходімо спитаємо."]],
				page: "Сліди привели до міста й закінчилися біля дверей крамниці."
			}
		]
	},
	shop: {
		title: "Глава 2. День за прилавком",
		question: "Що Панас знає про злодія?",
		stages: [
			{
				before: [
					["knight", "Добридень! Ми шукаємо злодія. Він маленький, а з ним велика Книга. Сліди привели до ваших дверей."],
					["panas", "Дещо я про нього знаю. Але мені терміново треба на млин по борошно, а крамницю лишити ні на кого."],
					["panas", "Попрацюй за мене до вечора, і я все розповім. Домовились?"],
					["knight", "Домовились! Тільки чому каса мовчить?"],
					["robot", "Її запис теж був у Книзі. Доведеться написати новий, бо покупці вже тут."]
				],
				after: [
					["kyrylo", "Гм. Порахували правильно. У Панаса я чекав би до обіду."],
					["knight", "Скажіть, а ви не бачили вночі злодія з великою Книгою?"],
					["kyrylo", "Я бачу тільки, що в мене замерзла піч! Знайдіть ту Книгу, і швидше!"]
				],
				page: "Лицар погодився попрацювати день у крамниці, а Панас за це розповість, що знає про злодія."
			},
			{
				before: [["robot", "Дивись, наступні покупці дають більше грошей, ніж треба. А давати решту каса ще не вміє."]],
				after: [
					["solomia", "Дякую, усе правильно! То ви шукаєте злодія? Я вишиваю допізна й бачила вночі маленьку тінь. Вона несла щось велике під пахвою."],
					["knight", "Це він! Куди він побіг?"],
					["solomia", "Не розгледіла, дуже мело. Спитайте ще когось."]
				],
				page: "Вишивальниця Соломія бачила вночі маленьку тінь. Під пахвою вона несла щось велике."
			},
			{
				before: [["knight", "Людей усе більше, і всі хочуть різного хліба!"], ["robot", "Білий коштує 12, а житній 10. А каса рахує кожну хлібину по 12. Ой, зараз будуть сердитися."]],
				after: [
					["halia", "Ой, а ви чули новину? Діти щось знайшли в снігу за крамницею! Кажуть, скарб! Або сторінку. Я не розчула."],
					["knight", "Сторінку?! Де ці діти?"],
					["halia", "Та надворі стоять. Чекають, поки спечуться бублики!"]
				],
				page: "Галя розповіла, що діти щось знайшли в снігу за крамницею."
			},
			{
				before: [["robot", "Бублики готові! Вони по 5, і діти вже біжать."], ["knight", "Тоді каса має знати вже три ціни."]],
				after: [
					["child", "Дякую за бублики, лицарю! Ви нам допомогли, тому і я вам допоможу. Дивіться, що я знайшла в снігу за крамницею."],
					["robot", "Це ж сторінка з Книги! На ній запис для дзвонів!"],
					["panas", "А ось і я з борошном! Каса працює, усі з хлібом. Тепер слухайте: уночі зникла одна хлібина, а на полиці лежала монета."],
					["knight", "Злодій, який платить? Дивно."],
					["child", "А дзвони тепер задзвонять? Мій тато пішов шукати наших овець і заблукав. Він завжди знаходив дорогу за дзвонами!"],
					["knight", "Тоді біжімо на дзвіницю. Спершу тато, а потім злодій."]
				],
				page: "Марічка віддала сторінку для дзвонів. А злодій, виявляється, лишив за хлібину монету."
			}
		]
	},
	bells: {
		title: "Глава 3. Щоб усі знайшли дорогу",
		question: "Хто співає на горі?",
		stages: [
			{
				before: [["robot", "На сторінці мелодія «Щедрика». Але сніг розмив її, і видно лише перші чотири ноти."], ["knight", "«Щедрика» знають усі, далі ноти ті самі. Допишемо, і тато Марічки піде на звук."]],
				after: [
					["child", "Тато! Он тато йде! Він почув дзвони! Тільки овець не знайшов."],
					["knight", "Тихо, чуєте? На горі хтось співає разом із дзвонами!"],
					["robot", "Тоненьким голосом. І трохи не потрапляє в ноти."]
				],
				page: "Тато Марічки почув дзвони й повернувся. А на горі хтось тихенько співав «Щедрика»."
			},
			{
				before: [
					["baba", "Онучку, заметіль сильнішає! А люди з крамниці ще йдуть додому, і дороги зовсім не видно."],
					["knight", "Тоді пісня зачекає. Залізку, дзвони вміють кликати додому?"],
					["robot", "Так, для цього є особливий сигнал: ноти йдуть угору, а потім униз. Половина запису вціліла."]
				],
				after: [["baba", "Усі вдома! Йшли просто на дзвін, і ніхто не заблукав."], ["child", "Послухайте! На горі знову співають!"]],
				page: "Дзвони провели людей із крамниці додому крізь заметіль."
			},
			{
				before: [["knight", "Гора велика. Треба зрозуміти, звідки саме чути голос."], ["robot", "Зіграймо пісню з приспівом. Приспів легко запам'ятати, і він щоразу його підхопить."]],
				after: [
					["child", "Чую! Голос іде з самої верхівки!"],
					["child", "А ось що лежало під дзвіницею. Рукавичка, маленька й зелена. У селі такої ні в кого немає."],
					["knight", "Отже, він приходив сюди слухати дзвони."]
				],
				page: "Голос чути з верхівки гори. А під дзвіницею знайшли маленьку зелену рукавичку."
			},
			{
				before: [
					["robot", "А якщо там нікого немає? Може, це просто луна."],
					["knight", "Перевірмо. Зіграймо мелодію, якої він ніколи не чув."],
					["robot", "На звороті сторінки якраз є така. Замість нот там формула, яка рахує, що грати далі."]
				],
				after: [
					["knight", "Він повторив! І двічі помилився."],
					["robot", "Луна не помиляється. Отже, там хтось живий."],
					["knight", "Маленькі сліди, маленька рукавичка, тоненький голос… Мабуть, Книга в нього. Ідемо на гору!"],
					["baba", "Стежку туди давно забули. Але в Соломії є стара мапа. Зайдіть спершу до неї."]
				],
				page: "На горі не луна, а хтось живий. Дорогу туди показує стара мапа, вона в Соломії."
			}
		]
	},
	cloth: {
		title: "Глава 4. Мапа на рушнику",
		question: "Що сховано на горі?",
		stages: [
			{
				before: [
					["knight", "Соломіє, ми знаємо, де твоя тінь із Книгою. Вона на горі. Бабуся каже, що в тебе є мапа."],
					["solomia", "Є, але вона на папері. У таку заметіль папір розмокне, щойно ви вийдете."],
					["solomia", "Перенесімо її на рушник, йому сніг не страшний. А я поясню, що означає кожен знак."],
					["knight", "Але я не вмію вишивати!"],
					["solomia", "Голка майстрів вишиє все сама, тільки напиши їй, де робити стібки. Спробуй на чомусь простому."]
				],
				after: [["solomia", "Бачиш, усе вийшло! Тепер можна братися за мапу."]],
				page: "Соломія навчила лицаря вишивати."
			},
			{
				before: [["solomia", "Перший знак: смуга через усю мапу. Як гадаєш, що це?"]],
				after: [["knight", "Це ж наша річка! Отже, спершу треба перейти міст. А далі?"]],
				page: "Перший знак мапи: річка. Дорога на гору йде через міст."
			},
			{
				before: [["solomia", "Далі коса лінія. Це стежка на гору."]],
				after: [["robot", "Стежка веде туди, звідки ми чули спів."], ["knight", "А що в кінці стежки?"]],
				page: "Другий знак: стежка на гору. Саме звідти чули спів."
			},
			{
				before: [["solomia", "На мапі є ще одна коса лінія. Там, де вони перетнуться, і закінчується твоя дорога."]],
				after: [
					["knight", "Хрест! Там закопаний скарб?"],
					["solomia", "Ні. На старих рушниках хрест означає піч. А де піч, там чийсь дім."],
					["knight", "То на горі хтось живе? А хто?"]
				],
				page: "Хрест на мапі означає не скарб, а піч."
			},
			{
				before: [["solomia", "Про це розповідає останній знак. Він схожий на шахову дошку."]],
				after: [
					["solomia", "Вишиті клітинки означають гоблінів, а порожні людей. Колись ми дружили й грілися біля однієї печі, а потім про це забули."],
					["knight", "Отже, Книга в гоблінів. Збирайся, Залізку, ідемо до них!"],
					["baba", "Стійте! Гобліни самі йдуть до села! Їх багато, і вони вже біля мосту!"]
				],
				page: "На горі живуть гобліни. Колись вони дружили з людьми."
			}
		]
	},
	fort: {
		title: "Глава 5. Вежа біля мосту",
		question: "Що ватажок ховає за щитом?",
		stages: [
			{
				before: [
					["knight", "Гей, чого ви хочете? Ні, крізь заметіль вони мене не чують. А за нами все село."],
					["robot", "Раніше вежа сама вирішувала, що робити, коли хтось підходить. Її сторінку ми не знайшли, тож напишімо нову."],
					["knight", "Тільки нікого не ранимо. Камінь має впасти в сніг біля них, щоб вони зупинилися."]
				],
				after: [["knight", "Вони відступили! Але чому вони прийшли в такий мороз?"], ["robot", "Може, у них удома ще холодніше."]],
				page: "Вежа знову захищає міст. Гобліни прийшли в сильний мороз, і ніхто не знає чому."
			},
			{
				before: [["knight", "Знову йдуть! І деякі прокралися під самі стіни."], ["robot", "Катапульта не може стріляти так близько. Але нам допоможе тато Марічки, у нього є лук."]],
				after: [["knight", "Один гоблін загубив торбу. Я думав, там зброя, а там порожня миска."]],
				page: "Гоблін загубив торбу. У ній була не зброя, а порожня миска."
			},
			{
				before: [["baba", "Тепер вони йдуть із факелами! Вони спалять міст!"], ["knight", "На вежі є бочка з водою. Але поливати треба лише тих, хто з факелом."]],
				after: [["robot", "Дивно. Вони не хотіли палити міст. Вони гріли руки біля факелів."], ["knight", "Порожня миска, замерзлі руки… Може, їм просто потрібна допомога?"]],
				page: "Гобліни несли факели, щоб гріти руки."
			},
			{
				before: [["child", "Не стріляйте! Там наші вівці! Ті, що втекли!"], ["robot", "Вежа не розрізняє, хто це. Для неї всі, хто йде, чужі."]],
				after: [["child", "Усі вівці цілі й ситі! Хтось на горі їх годував."], ["knight", "Гобліни самі голодні, а наших овець годували. Вони не злі! Треба з ними поговорити."]],
				page: "Вівці повернулися цілі й ситі. Гобліни годували їх, хоча самі були голодні."
			},
			{
				before: [
					["chief", "ВІДДАЙТЕ НАМ ТЕПЛО!"],
					["knight", "Яке тепло? Гей, поговорімо! Ні, за таким щитом він нічого не чує."],
					["robot", "Тоді спершу щит. Він міцний, одного каменя замало."]
				],
				after: [
					["robot", "Щит тріснув! Зачекайте, та це ж обкладинка від Книги!"],
					["buts", "Не чіпайте мого тата! Це я взяв Книгу. Я чув, що завдяки їй у вас горять печі."],
					[
						"buts",
						"А наша піч згасла, і всі дуже мерзнуть. Я хотів дізнатися з Книги, як її розпалити, але не вмію читати. А сторінки порозліталися.",
						"cave"
					],
					[
						"chief",
						"Я зробив з обкладинки щит, щоб ніхто не дізнався, що Книгу взяв мій син.",
						null
					],
					["knight", "То це ти лишив монету за хліб і співав на горі! Ходімо, Буце, прочитаємо Книгу разом."],
					[
						"tale",
						"Тієї ночі люди й гобліни разом написали новий запис для печі: «Поки холодно, підкладай дрова». І вона загорілася. А вранці ожили печі в селі.",
						"stove"
					]
				],
				page: "Книгу взяв малий Буц, бо його родина мерзла. Люди допомогли гоблінам, і їхня піч знову горить."
			}
		]
	},
	own: {
		title: "Глава 6. Двадцять років потому",
		question: "Що буде на останній сторінці?",
		stages: [
			{
				before: [
					[
						"tale",
						"Минуло двадцять років. Лицар багато подорожував, багато кого врятував і посивів.",
						"years"
					],
					[
						"knight",
						"Досить із мене пригод, час відпочити. Колись я торгував замість Панаса лише один день, а тепер відкрию власну крамницю!",
						null
					],
					["buts", "А я пектиму хліб! Я ж тепер умію читати рецепти."],
					["robot", "Я зберіг твою програму для Панасової каси. Тільки її доводилося запускати для кожного покупця окремо, а в нас уже черга."]
				],
				after: [["buts", "Ми обслужили всіх, і людей, і гоблінів!"], ["knight", "Не всіх. Двоє пішли без хліба, бо їм не вистачило грошей."]],
				page: "Лицар відкрив крамницю. У черзі поруч стоять люди й гобліни."
			},
			{
				before: [["buts", "Сьогодні вони знову в черзі. Що їм сказати?"], ["knight", "Скажемо чемно. Хай каса спершу перевірить, чи вистачає грошей."]],
				after: [["knight", "А ввечері віддамо їм хліб, який лишився. Просто так."], ["buts", "О, мій тато йде! І щось несе."]],
				page: "Кому не вистачило грошей, той отримує хліб увечері просто так."
			},
			{
				before: [["chief", "Я приніс вам мед. Дякую, що колись допомогли нам із піччю."], ["knight", "Дякую! Будемо його продавати. Тільки каса ще не знає, скільки він коштує."]],
				after: [
					[
						"buts",
						"Лицарю, ми нарешті зібрали всі сторінки Книги! Але остання чомусь порожня.",
						"book"
					],
					[
						"knight",
						"Вона для того, хто пройшов із нами весь цей шлях.",
						"book"
					],
					[
						"tale",
						"Це ти! Відкрий «Свій твір», виший власний рушник, і він висітиме в крамниці. Або склади свою мелодію для дзвонів.",
						"book"
					]
				],
				page: "Остання сторінка порожня. Її напишеш ти."
			}
		]
	}
};
// src/ui/land2/Book.tsx
/** «Книга майстрів»: the pages the player has brought back, each with its talk to read again. */
var Book = ({ save, onReread, onClose }) => {
	const ref = useRef(null);
	useEffect(() => ref.current?.showModal(), []);
	const pages = PLACES.flatMap((place) => place.stages.map((_, at) => isWon(save, place.id, at)));
	return /* @__PURE__ */ jsxs("dialog", {
		ref,
		className: "l2-book",
		"aria-labelledby": "l2-book-title",
		onClose,
		children: [
			/* @__PURE__ */ jsxs("header", {
				className: "l2-head",
				children: [/* @__PURE__ */ jsx("h2", {
					id: "l2-book-title",
					children: "Книга майстрів"
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					className: "l2-btn l2-quiet",
					onClick: () => ref.current?.close(),
					children: "Закрити"
				})]
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "l2-count",
				children: [
					"Сторінок знайдено: ",
					pages.filter(Boolean).length,
					" із ",
					pages.length
				]
			}),
			PLACES.map((place) => /* @__PURE__ */ jsxs("section", { children: [
				/* @__PURE__ */ jsx("h3", { children: STORY[place.id].title }),
				/* @__PURE__ */ jsx("p", {
					className: "l2-question",
					children: STORY[place.id].question
				}),
				/* @__PURE__ */ jsx("ol", { children: STORY[place.id].stages.map((story, at) => isWon(save, place.id, at) ? /* @__PURE__ */ jsxs("li", { children: [
					story.page,
					" ",
					/* @__PURE__ */ jsx("button", {
						type: "button",
						className: "l2-btn l2-quiet l2-small",
						onClick: () => onReread(place.id, at),
						children: "Перечитати"
					})
				] }, at) : /* @__PURE__ */ jsx("li", {
					className: "l2-lost",
					children: "Сторінку ще не знайдено"
				}, at)) })
			] }, place.id))
		]
	});
};
var SWORDS = "tiny-swords";
var NINJA = "ninja-adventure";
var character = (folder) => `${NINJA}/actor/character/${folder}/sprite-sheet.png`;
var face = (folder) => `${NINJA}/actor/character/${folder}/faceset.png`;
/** Every picture of the game by its name here. The files are in the public (CC0) packs of `assets/`. */
var FILES = {
	knight: `${SWORDS}/units/warrior/blue.png`,
	archer: `${SWORDS}/units/archer/blue.png`,
	goblin: `${SWORDS}/units/goblin-tnt/red.png`,
	torch: `${SWORDS}/units/goblin-torch/red.png`,
	chief: `${SWORDS}/units/goblin-torch/purple.png`,
	sheep: `${SWORDS}/resources/sheep.png`,
	tree: `${SWORDS}/resources/tree.png`,
	tower: `${SWORDS}/buildings/tower-blue.png`,
	"house-blue": `${SWORDS}/buildings/house-blue.png`,
	"house-yellow": `${SWORDS}/buildings/house-yellow.png`,
	explosion: `${SWORDS}/effects/explosion.png`,
	fire: `${SWORDS}/effects/fire.png`,
	book: `${NINJA}/items/object/book.png`,
	honey: `${NINJA}/items/food/honey.png`,
	coin: `${NINJA}/items/treasure/gold-coin.png`,
	cat: `${NINJA}/actor/animal/cat/sprite-sheet.png`,
	robot: character("robot-grey"),
	"face-baba": face("old-woman"),
	"face-robot": face("robot-grey"),
	"face-panas": face("old-man2"),
	"face-solomia": face("woman"),
	"face-child": face("villager4")
};
var PERSON_FILES = Object.values(PEOPLE).flatMap((p) => p.face === null ? [] : [[`person-${p.face}`, character(p.face)]]);
/** Starts loading every picture. `packs` is where the asset packs are. */
var loadSprites = (packs) => new Map([...Object.entries(FILES), ...PERSON_FILES].map(([name, file]) => {
	const img = new Image();
	img.src = packs + file;
	return [name, img];
}));
var ready = (img) => img !== void 0 && img.complete && img.naturalWidth > 0;
var FONT = "\"Edu Text\", \"Segoe UI\", system-ui, sans-serif";
var INK = "#17262b";
var makeBrush = (g, sprites, calm) => {
	const shape = (color, draw) => {
		g.fillStyle = color;
		g.beginPath();
		draw(g);
		g.fill();
	};
	const rect = (color, x, y, w, h, r = 0) => shape(color, () => g.roundRect(x, y, w, h, r));
	const disc = (color, x, y, r) => shape(color, () => g.arc(x, y, r, 0, Math.PI * 2));
	const oval = (color, x, y, rx, ry) => shape(color, () => g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2));
	const text = (words, x, y, size = 16, color = INK, align = "center", weight = 600) => {
		g.font = `${weight} ${size}px ${FONT}`;
		g.textAlign = align;
		g.textBaseline = "middle";
		g.fillStyle = color;
		g.fillText(String(words), x, y);
	};
	const bubble = (words, x, y, color = "#fff") => {
		g.font = `600 20px ${FONT}`;
		const w = g.measureText(words).width + 24;
		const left = Math.min(720 - w - 6, Math.max(6, x - w / 2));
		rect(color, left, y - 34, w, 34, 8);
		shape(color, () => {
			g.moveTo(x - 7, y - 1);
			g.lineTo(x + 7, y - 1);
			g.lineTo(x, y + 9);
		});
		text(words, left + w / 2, y - 16, 20);
	};
	const part = (name, from, [x, y, w, h], flip = false) => {
		const img = sprites.get(name);
		if (!ready(img)) return;
		g.imageSmoothingEnabled = false;
		g.save();
		g.translate(flip ? x + w : x, y);
		if (flip) g.scale(-1, 1);
		g.drawImage(img, ...from, 0, 0, w, h);
		g.restore();
	};
	const frame = (name, cell, n, x, y, size, flip = false) => {
		const img = sprites.get(name);
		if (!ready(img)) return;
		const columns = Math.max(1, Math.floor(img.naturalWidth / cell));
		part(name, [
			n % columns * cell,
			Math.floor(n / columns) * cell,
			cell,
			cell
		], [
			x - size / 2,
			y - size / 2,
			size,
			size
		], flip);
	};
	const whole = (name, x, y, scale) => {
		const img = sprites.get(name);
		if (ready(img)) part(name, [
			0,
			0,
			img.naturalWidth,
			img.naturalHeight
		], [
			x,
			y,
			img.naturalWidth * scale,
			img.naturalHeight * scale
		]);
	};
	const snow = (t, flakes, slowness) => {
		for (let i = 0; i < flakes; i++) disc("#fff", (i * 97 + (calm ? 0 : t / slowness)) % 720, (i * 53 + (calm ? 0 : t / (slowness + 4))) % 420, 1.5 + i % 3);
	};
	return {
		g,
		calm,
		rect,
		disc,
		oval,
		text,
		bubble,
		part,
		frame,
		whole,
		shape,
		snow
	};
};
var ease = (p) => p * p * (3 - 2 * p);
var lerp = (a, b, p) => a + (b - a) * p;
/** The frame of a loop of `length` pictures that change every `ms`. */
var beat = (t, ms, length) => Math.floor(t / ms) % length;
// src/ui/land2/sound.ts
var PITCH = [
	523.25,
	587.33,
	659.25,
	698.46,
	783.99,
	880,
	987.77
];
var HIGH_DO = 1046.5;
var QUIET = 1e-4;
/** A bell is a few tones at once: how much higher, how loud and how long each is. */
var BELL_TONES = [
	[
		1,
		.22,
		1.6
	],
	[
		2,
		.1,
		1
	],
	[
		2.76,
		.06,
		.6
	],
	[
		5.4,
		.03,
		.3
	]
];
var makeSound = () => {
	let audio = null;
	let loud = true;
	const tone = (pitch, length, volume, delay = 0, type = "sine") => {
		if (!loud || audio === null) return;
		const oscillator = audio.createOscillator();
		const gain = audio.createGain();
		const start = audio.currentTime + delay;
		oscillator.type = type;
		oscillator.frequency.value = pitch;
		gain.gain.setValueAtTime(volume, start);
		gain.gain.exponentialRampToValueAtTime(QUIET, start + length);
		oscillator.connect(gain).connect(audio.destination);
		oscillator.start(start);
		oscillator.stop(start + length);
	};
	const chime = (note, high) => {
		const pitch = high && note === "до" ? HIGH_DO : PITCH[NOTES.indexOf(note)] ?? HIGH_DO;
		for (const [times, volume, length] of BELL_TONES) tone(pitch * times, length, volume);
	};
	const play = (e, high) => {
		switch (e.k) {
			case "ring": return chime(e.note, high);
			case "stitch": return tone(e.good ? 500 + e.x * 40 : 140, .08, .08, 0, "triangle");
			case "step": return tone(e.good ? 240 : 110, .07, .1, .1, "triangle");
			case "turn": return tone(420, .08, .06, 0, "triangle");
			case "ask": return tone(1200, .15, .1, .7);
			case "total":
			case "change": return tone(e.good ? 1500 : 180, .3, .12, .2);
			case "refuse": return tone(e.good ? 420 : 160, .3, .12, .2);
			case "come": return tone(220, .25, .1, .1, "triangle");
			case "fire":
				tone(160, .2, .2, .2, "square");
				return tone(70, .5, .3, 1.2, "sawtooth");
			case "shoot":
				tone(900, .08, .1, .48, "triangle");
				return e.good ? tone(200, .25, .16, .84, "square") : void 0;
			case "pour":
				for (const delay of [
					.2,
					.35,
					.5
				]) tone(700 - delay * 500, .2, .08, delay);
				return;
			case "open":
				tone(180, .3, .12, .1, "sawtooth");
				return e.good ? tone(520, .3, .1, .8, "triangle") : void 0;
			case "idle": return tone(110, .7, .16, .2, "sawtooth");
		}
	};
	return {
		wake: () => {
			if (typeof AudioContext === "undefined") return;
			audio ??= new AudioContext();
			audio.resume();
		},
		setLoud: (next) => {
			loud = next;
		},
		play,
		win: () => [
			0,
			2,
			4
		].forEach((n, i) => tone(PITCH[n] ?? HIGH_DO, .5, .12, i * .12)),
		close: () => {
			audio?.close();
			audio = null;
		}
	};
};
// src/ui/land2/scenery.ts
/** Parts of the village that more than one picture shows. */
var drawBelfry = (b, x, y, ringing, t) => {
	const { g, rect, shape, disc } = b;
	rect("#8a5a34", x - 34, y - 190, 68, 190);
	for (let i = 0; i < 6; i++) rect("#7a4d2a", x - 34, y - 30 - i * 26, 68, 3);
	rect("#22304a", x - 26, y - 182, 52, 58, 4);
	rect("#3c2613", x - 9, y - 40, 18, 40, 3);
	shape("#5e2f27", () => {
		g.moveTo(x - 48, y - 188);
		g.lineTo(x, y - 238);
		g.lineTo(x + 48, y - 188);
	});
	shape("#eef4fb", () => {
		g.moveTo(x - 48, y - 192);
		g.lineTo(x, y - 244);
		g.lineTo(x + 48, y - 192);
		g.lineTo(x + 34, y - 196);
		g.lineTo(x, y - 230);
		g.lineTo(x - 34, y - 196);
	});
	g.save();
	g.translate(x, y - 180);
	g.rotate(ringing && !b.calm ? Math.sin(t / 220) * .35 : 0);
	shape("#d99a2b", () => {
		g.moveTo(-8, 4);
		g.quadraticCurveTo(0, -4, 8, 4);
		g.quadraticCurveTo(9, 28, 18, 38);
		g.lineTo(-18, 38);
		g.quadraticCurveTo(-9, 28, -8, 4);
	});
	disc("#5b3a12", 0, 41, 4);
	g.restore();
};
var drawWindmill = (b, x, y, turn, lit) => {
	const { g, rect, shape } = b;
	shape("#7a5636", () => {
		g.moveTo(x - 26, y);
		g.lineTo(x - 16, y - 92);
		g.lineTo(x + 16, y - 92);
		g.lineTo(x + 26, y);
	});
	shape("#5e2f27", () => {
		g.moveTo(x - 24, y - 90);
		g.lineTo(x, y - 118);
		g.lineTo(x + 24, y - 90);
	});
	rect(lit ? "#ffd766" : "#2b2f3a", x - 7, y - 60, 14, 16, 2);
	g.save();
	g.translate(x, y - 88);
	g.rotate(turn);
	for (let i = 0; i < 4; i++) {
		g.rotate(Math.PI / 2);
		rect("#d9c9a8", 4, -8, 58, 15);
		rect("#6b4423", 0, -2, 64, 4);
	}
	g.restore();
};
var HOUSES = [
	[
		"house-yellow",
		40,
		196
	],
	[
		"house-blue",
		170,
		214
	],
	[
		"house-yellow",
		590,
		206
	]
];
/** Three houses. A lit house has light in it and smoke over the chimney. */
var drawHouses = (b, lit, t) => {
	HOUSES.forEach(([name, x, y], k) => {
		b.whole(name, x, y, .8);
		if (!lit) return;
		b.disc("rgba(255,206,84,.4)", x + 51, y + 118, 44);
		for (let i = 0; i < 4; i++) {
			const rise = b.calm ? 0 : (t / 60 + k * 5) % 16;
			b.disc(`rgba(255,255,255,${.5 - i * .1})`, x + 74 + i * 7, y + 18 - i * 16 - rise, 6 + i * 3);
		}
	});
};
/** The sky from `top` to `low`, and two hills. */
var drawLand = (b, top, low, hills) => {
	const sky = b.g.createLinearGradient(0, 0, 0, 420);
	sky.addColorStop(0, top);
	sky.addColorStop(1, low);
	b.g.fillStyle = sky;
	b.g.fillRect(0, 0, 720, 420);
	b.oval(hills, 180, 440, 420, 130);
	b.oval(hills, 600, 440, 360, 120);
};
// src/ui/land2/pictures.ts
/** The pictures of the story. They take the place of the field while someone tells it. */
var SNOW_HILLS = "#e6eef7";
var PERSON_CELL = 16;
var robot = (b, x, y, size) => b.part("robot", [
	0,
	0,
	PERSON_CELL,
	PERSON_CELL
], [
	x,
	y,
	size,
	size
]);
var baba = (b, x, y, size) => b.part("person-old-woman", [
	0,
	0,
	PERSON_CELL,
	PERSON_CELL
], [
	x,
	y,
	size,
	size
]);
var bookAt = (b, x, y, size) => b.part("book", [
	0,
	0,
	16,
	16
], [
	x,
	y,
	size,
	size
]);
var page = ({ g, rect }, x, y, turn) => {
	g.save();
	g.translate(x, y);
	g.rotate(turn);
	rect("#fbf3dc", -11, -14, 22, 28, 2);
	for (let i = 0; i < 4; i++) rect("#8a7a55", -7, -9 + i * 6, 14, 2);
	g.restore();
};
/** The room on the top of the belfry, with the Book on its stand or without it. */
var shelf = (b, full) => {
	b.rect("#3a2a1e", 0, 0, 720, 420);
	for (let i = 0; i < 10; i++) b.rect("#46331f", i * 76, 0, 70, 420);
	b.rect(full ? "#17305c" : "#a9c0d3", 250, 40, 220, 170, 8);
	for (let i = 0; i < 24; i++) b.disc("#fff", 258 + i * 71 % 204, 48 + i * 37 % 154, 2);
	b.rect("#7a5636", 300, 290, 120, 130, 4);
	b.rect("#94633a", 270, 268, 180, 26, 6);
	if (full) bookAt(b, 312, 176, 96);
};
var cavern = ({ g, rect, shape }) => {
	rect("#23202b", 0, 0, 720, 420);
	for (let i = 0; i < 12; i++) shape(i % 2 === 1 ? "#2d2937" : "#37323f", () => {
		g.moveTo(i * 66 - 20, 0);
		g.lineTo(i * 66 + 60, 0);
		g.lineTo(i * 66 + 16, 60 + i * 37 % 70);
	});
	rect("#3b3644", 0, 340, 720, 80);
};
var oven = (b, hot, t) => {
	b.rect("#8d5a48", 276, 170, 168, 176, 12);
	b.rect("#74473a", 316, 60, 88, 116);
	b.rect("#15121a", 306, 240, 108, 90, 40);
	if (!hot) return;
	b.disc("rgba(255,170,60,.22)", 360, 280, 230);
	for (const [i, dx] of [
		-26,
		0,
		26
	].entries()) b.frame("fire", 128, beat(t + i * 200, 100, 7), 360 + dx, 284, 100);
};
var openBook = (b, t, emptyPage) => {
	const { g, rect, text } = b;
	rect("#3a2a1e", 0, 0, 720, 420);
	const glow = g.createRadialGradient(360, 210, 40, 360, 210, 380);
	glow.addColorStop(0, "rgba(255,206,110,.55)");
	glow.addColorStop(1, "rgba(255,206,110,0)");
	g.fillStyle = glow;
	g.fillRect(0, 0, 720, 420);
	rect("#6e2f22", 84, 52, 552, 320, 12);
	rect("#fbf3dc", 98, 62, 258, 298, 6);
	rect("#fbf3dc", 364, 62, 258, 298, 6);
	rect("#d8c79b", 352, 62, 16, 298);
	const record = (x, title, rows) => {
		text(title, x, 96, 27, "#8e2028", "left", 700);
		rows.forEach((row, i) => text(row, x, 142 + i * 42, 23, "#3a2a1e", "left"));
	};
	record(116, "Дзвони", [
		"задзвони: до",
		"задзвони: сі",
		"повтори 4 рази"
	]);
	if (!emptyPage) return record(382, "Млин", [
		"поки є зерно:",
		"крути колесо",
		"сип борошно"
	]);
	g.globalAlpha = b.calm ? .6 : .5 + Math.sin(t / 500) * .3;
	text("Твоя сторінка", 493, 210, 26, "#8a7a55");
	g.globalAlpha = 1;
};
var night = (b, t) => {
	drawLand(b, "#0b1428", "#26375c", SNOW_HILLS);
	b.g.globalAlpha = .55;
	drawHouses(b, false, t);
	b.g.globalAlpha = 1;
	drawBelfry(b, 360, 372, false, t);
	const x = b.calm ? 520 : 440 + t / 14 % 330;
	const y = 372 - Math.abs(Math.sin(t / 110)) * 8;
	b.oval("#070b15", x, y - 14, 17, 21);
	b.disc("#070b15", x + 5, y - 38, 13);
	b.shape("#070b15", (g) => {
		g.moveTo(x - 6, y - 42);
		g.lineTo(x - 18, y - 52);
		g.lineTo(x - 2, y - 50);
	});
	bookAt(b, x + 8, y - 36, 32);
	for (let i = 0; i < 9; i++) {
		const q = b.calm ? i / 9 : (t / 2600 + i / 9) % 1;
		page(b, x - 20 - q * 420, y - 50 - Math.sin(q * 5 + i) * 70 - q * 90, q * 9 + i);
	}
	b.snow(t, 150, 5);
};
var PAINT = {
	village: (b, t) => {
		drawLand(b, "#2a4a7d", "#d99a6a", SNOW_HILLS);
		drawHouses(b, true, t);
		drawBelfry(b, 360, 372, true, t);
		drawWindmill(b, 500, 372, b.calm ? 0 : t / 900, true);
		b.snow(t, 40, 30);
	},
	book: openBook,
	guard: (b) => {
		shelf(b, true);
		robot(b, 500, 236, 150);
	},
	stand: (b) => {
		shelf(b, false);
		b.frame("knight", 192, 0, 160, 300, 330);
		robot(b, 500, 236, 150);
	},
	night,
	morning: (b, t) => {
		drawLand(b, "#9fb4c6", "#d5e0e9", SNOW_HILLS);
		drawHouses(b, false, t);
		drawBelfry(b, 360, 372, false, t);
		drawWindmill(b, 500, 372, .5, false);
		b.frame("knight", 192, beat(t, 140, 6), 268, 350, 170, true);
		baba(b, 160, 322, 60);
		b.snow(t, 70, 14);
	},
	cave: (b, t) => {
		cavern(b);
		oven(b, false, t);
		for (const [x, size] of [
			[170, 150],
			[236, 110],
			[520, 130],
			[590, 100]
		]) b.frame("goblin", 192, beat(t + x * 90, 90, 2), x, 330, size, x > 360);
		b.rect("rgba(90,140,200,.22)", 0, 0, 720, 420);
	},
	stove: (b, t) => {
		cavern(b);
		oven(b, true, t);
		for (const [x, size] of [
			[120, 150],
			[236, 110],
			[600, 100]
		]) b.frame("goblin", 192, beat(t, 150, 6), x, 332, size, x > 360);
		b.frame("knight", 192, beat(t, 140, 6), 500, 320, 200, true);
		baba(b, 156, 304, 62);
		robot(b, 552, 304, 62);
	},
	years: (b, t) => {
		drawLand(b, "#8cc9e8", "#eaf6e0", "#7bbf5a");
		drawHouses(b, true, t);
		drawBelfry(b, 360, 372, true, t);
		drawWindmill(b, 500, 372, b.calm ? 0 : t / 900, true);
		b.frame("knight", 192, beat(t, 140, 6), 268, 350, 170, true);
		b.frame("goblin", 192, beat(t, 150, 6), 420, 366, 130, true);
	}
};
/** `emptyPage`: the last page of the Book, which the player writes. */
var paintPicture = (b, id, t, emptyPage) => PAINT[id](b, t, emptyPage);
// src/ui/land2/scenes/bells.ts
/** Notes of one phrase: a line stands between phrases. */
var PHRASE = 4;
var belfry = (b, t, guest) => {
	const { g, rect, disc, shape, oval } = b;
	const sky = g.createLinearGradient(0, 0, 0, 420);
	sky.addColorStop(0, "#17305c");
	sky.addColorStop(1, "#4a6a9a");
	g.fillStyle = sky;
	g.fillRect(0, 0, 720, 420);
	disc("#f4eec4", 640, 56, 26);
	disc("#24406f", 629, 48, 22);
	for (let i = 0; i < 60; i++) disc("#fff", (i * 97 + (b.calm ? 0 : Math.sin(t / 900 + i) * 8)) % 720, (i * 53 + (b.calm ? 0 : t / 40)) % 330, 1 + i % 3 * .6);
	oval("#e6eef7", 180, 430, 330, 110);
	oval("#e6eef7", 600, 440, 300, 105);
	b.whole("house-yellow", 6, 200, .8);
	b.whole("house-blue", 612, 214, .8);
	if (guest) b.frame("goblin", 192, beat(t, 160, 6), 566, 352, 100, true);
	shape("#5e2f27", () => {
		g.moveTo(90, 66);
		g.lineTo(360, 2);
		g.lineTo(630, 66);
	});
	shape("#eef4fb", () => {
		g.moveTo(90, 60);
		g.lineTo(360, -4);
		g.lineTo(630, 60);
		g.lineTo(610, 62);
		g.lineTo(360, 12);
		g.lineTo(110, 62);
	});
	rect("#8a5a34", 112, 64, 496, 18);
	rect("#6c4426", 120, 82, 16, 238);
	rect("#6c4426", 584, 82, 16, 238);
	rect("#8a5a34", 112, 300, 496, 20);
};
/** A bell with its rope at `x`. `p` is how much of its ring has gone, or null when it is quiet. */
var bell = (b, x, scale, p) => {
	const { g, rect, disc, shape } = b;
	g.save();
	g.translate(x, 82);
	g.rotate(p === null ? 0 : Math.sin(p * 16) * .42 * (1 - p));
	g.scale(scale, scale);
	rect("#4b3320", -3, 0, 6, 34);
	shape(p === null ? "#d99a2b" : "#ffe08a", () => {
		g.moveTo(-12, 34);
		g.quadraticCurveTo(0, 22, 12, 34);
		g.quadraticCurveTo(14, 72, 27, 86);
		g.lineTo(-27, 86);
		g.quadraticCurveTo(-14, 72, -12, 34);
	});
	shape("#a96d18", () => {
		g.moveTo(4, 30);
		g.quadraticCurveTo(14, 34, 13, 44);
		g.quadraticCurveTo(15, 74, 27, 86);
		g.lineTo(12, 86);
		g.quadraticCurveTo(6, 60, 4, 30);
	});
	disc("#5b3a12", 0, 90, 6);
	g.restore();
	if (p === null) return;
	g.strokeStyle = `rgba(255,232,150,${1 - p})`;
	g.lineWidth = 3;
	g.beginPath();
	g.arc(x, 150, 34 + p * 46, 0, Math.PI * 2);
	g.stroke();
};
/** Notes as dots: higher notes are higher. In a stage the dots of the tune wait for the program. */
var score = (b, { day, past, now, free }) => {
	const rung = now === null ? past : [...past, now];
	(free ? rung.slice(-16).map((r) => r.note) : day.tune).forEach((note, i) => {
		const mine = free ? { good: true } : rung[i];
		const step = day.high && !free && note === "до" ? NOTES.length : NOTES.indexOf(note);
		const x = 146 + i * 28.5;
		b.disc(mine === void 0 ? "#7c8fb0" : mine.good ? "#ffc93c" : "#e0434c", x, 288 - step * 7, 8);
		if (!free && i % PHRASE === 0 && i > 0) b.rect("#6d81a6", x - 15, 240, 2, 54);
	});
};
var drawBells = (b, look) => {
	belfry(b, look.t, look.won);
	NOTES.forEach((note, i) => {
		const x = 172 + i * 63;
		bell(b, x, 1.18 - i * .075, look.now?.note === note ? look.p : null);
		b.text(note, x, 216, 17, "#fff");
	});
	score(b, look);
};
// src/ui/land2/scenes/cloth.ts
/** Two cloths on a table: the sample and the player's own. In free play there is only the own one. */
var CELL = 32;
var TOP = 62;
var SIDE = CELL * 9;
var SAMPLE_X = 38;
var OWN_X = 394;
var FREE_X = 216;
var cellOf = (key) => {
	const [x = 0, y = 0] = key.split(",").map(Number);
	return [x, y];
};
/** A cross stitch in the cloth at `left`. `p` is how much of it is sewn. */
var stitch = ({ g }, left, [x, y], color, p) => {
	g.strokeStyle = color;
	g.lineWidth = 7;
	g.lineCap = "round";
	const u = left + x * CELL + 8;
	const v = TOP + y * CELL + 8;
	const d = 16;
	const first = Math.min(1, p * 2);
	const second = Math.max(0, p * 2 - 1);
	g.beginPath();
	g.moveTo(u, v + d);
	g.lineTo(u + d * first, v + d - d * first);
	g.stroke();
	if (second === 0) return;
	g.beginPath();
	g.moveTo(u, v);
	g.lineTo(u + d * second, v + d * second);
	g.stroke();
};
var mark = ({ g }, left, [x, y], color) => {
	g.strokeStyle = color;
	g.lineWidth = 4;
	g.strokeRect(left + x * CELL + 1, TOP + y * CELL + 1, 30, 30);
};
var canvas = (b, left, title, wood) => {
	b.rect("#4e2d1a", left - 26, 38, SIDE + 36, SIDE + 34, 10);
	b.rect(wood, left - 22, 42, SIDE + 28, SIDE + 26, 8);
	b.rect("#fbf8f0", left, TOP, SIDE, SIDE);
	for (let i = 0; i <= 9; i++) {
		b.rect("#d6cfbd", left + i * CELL - .5, TOP, 1, SIDE);
		b.rect("#d6cfbd", left, TOP + i * CELL - .5, SIDE, 1);
	}
	for (let i = 0; i < 9; i++) {
		b.text(i, left + i * CELL + CELL / 2, 53, 15, "#fff", "center", 700);
		b.text(i, left - 11, TOP + i * CELL + CELL / 2, 15, "#fff", "center", 700);
	}
	b.text(title, left + SIDE / 2, 20, 21, "#fff", "center", 700);
};
var needle = ({ g }, left, [x, y], p) => {
	const u = left + x * CELL + 8 + 16 * (p * 2 % 1);
	const v = TOP + y * CELL + CELL / 2;
	g.strokeStyle = "#6d7b80";
	g.lineWidth = 4;
	g.beginPath();
	g.moveTo(u, v);
	g.lineTo(u + 36, v - 46);
	g.stroke();
};
var spools = (b) => Object.entries(THREADS).forEach(([name, color], i) => {
	const x = 60 + i * 130;
	b.rect("#c89a63", x, 376, 8, 32, 2);
	b.rect(color, x + 8, 380, 24, 24);
	b.rect("#c89a63", x + 32, 376, 8, 32, 2);
	b.text(name, x + 48, 393, 18, "#fff", "left");
});
/** The two numbers of the cell under the pointer. */
var numbers = (b, lefts, [px, py]) => {
	const left = lefts.find((x) => px >= x && px < x + SIDE);
	if (left === void 0 || py < TOP || py >= TOP + SIDE) return;
	const cell = [Math.floor((px - left) / CELL), Math.floor((py - TOP) / CELL)];
	for (const x of lefts) mark(b, x, cell, "#2459b3");
	b.bubble(`${cell[0]}, ${cell[1]}`, left + cell[0] * CELL + CELL / 2, Math.max(44, TOP + cell[1] * CELL - 8), "#ffe9b0");
};
var drawCloth = (b, { day, past, now, p, free, over, pointer }) => {
	b.rect("#7b4a2c", 0, 0, 720, 420);
	for (let i = 0; i < 6; i++) b.rect("#6d4026", 0, i * 70, 720, 3);
	const own = free ? FREE_X : OWN_X;
	if (!free) {
		canvas(b, SAMPLE_X, "Зразок", "#c89a63");
		for (const [key, thread] of day.target) stitch(b, SAMPLE_X, cellOf(key), THREADS[thread], 1);
	}
	canvas(b, own, "Твоя вишивка", "#a86f40");
	for (const s of past) stitch(b, own, [s.x, s.y], THREADS[s.color], 1);
	if (now !== null) {
		const cell = [now.x, now.y];
		stitch(b, own, cell, THREADS[now.color], p);
		needle(b, own, cell, p);
		if (!free) mark(b, SAMPLE_X, cell, now.good ? "#2c8a4b" : "#e0434c");
		if (!now.good) mark(b, own, cell, "#e0434c");
	}
	if (!free && over) {
		const done = new Set(past.map((s) => `${s.x},${s.y}`));
		for (const key of day.target.keys()) if (!done.has(key)) mark(b, own, cellOf(key), "#e9a400");
	}
	const last = past.at(-1);
	if (!free && now === null && last?.good === false) for (const x of [own, SAMPLE_X]) mark(b, x, [last.x, last.y], "#e0434c");
	spools(b);
	if (pointer !== null) numbers(b, free ? [own] : [SAMPLE_X, own], pointer);
};
// src/ui/land2/scenes/fort.ts
var GROUND = 316;
var ZERO_X = 200;
var STEP = 50;
var placeOf = (distance) => ZERO_X + distance * STEP;
/** The part of a strike at which it reaches the one it is for. */
var LANDS = {
	fire: .7,
	shoot: .7,
	pour: .6,
	open: .15,
	idle: 1
};
var ARM_REST = -2.6;
var ARM_THROWN = -1.1;
var ARM = 54;
var BODIES = {
	гоблін: {
		sprite: "goblin",
		cell: 192,
		size: 160,
		lift: 14,
		walk: 7
	},
	факел: {
		sprite: "torch",
		cell: 192,
		size: 160,
		lift: 14,
		walk: 7
	},
	ватажок: {
		sprite: "chief",
		cell: 192,
		size: 220,
		lift: 32,
		walk: 7
	},
	вівця: {
		sprite: "sheep",
		cell: 128,
		size: 100,
		lift: -2,
		walk: 8
	}
};
var land = (b) => {
	b.rect("#e8f0f7", 0, 0, 720, 420);
	for (let i = 0; i < 40; i++) b.oval("#d8e4ee", i * 173 % 720, 200 + i * 97 % 220, 26, 7);
	b.rect("#a9c4d6", 0, 0, 720, 130);
	b.oval("#d3e0ea", 240, 142, 260, 52);
	b.oval("#d3e0ea", 620, 142, 260, 40);
	b.rect("#e8f0f7", 0, 138, 720, 50);
	for (const [x, y] of [
		[330, 180],
		[520, 170],
		[690, 196]
	]) b.frame("tree", 192, 0, x, y, 130);
	b.rect("#b7c7d4", 120, 326, 600, 34);
	for (let i = 1; i <= 10; i++) {
		b.rect("#5c7387", placeOf(i) - 1, 326, 2, 12);
		b.text(i, placeOf(i), 350, 19, "#17262b", "center", 700);
	}
};
var tower = (b, at, now, open, p, t) => {
	b.part("tower", [
		0,
		0,
		128,
		256
	], [
		6,
		104,
		128,
		256
	]);
	b.rect("#5e3a1e", 126, 270, 10, 84, 2);
	if (!open) {
		b.rect("#8a5a34", 134, 276, 16, 78, 2);
		b.rect("#5e3a1e", 134, 300, 16, 4);
		b.rect("#5e3a1e", 134, 330, 16, 4);
	}
	if (at >= 1) b.frame("archer", 192, now?.k === "shoot" && p < .5 ? 32 + Math.min(7, Math.floor(p * 16)) : beat(t, 130, 6), 70, 132, 150);
	if (at >= 2) {
		b.rect("#6b4423", 88, 200, 34, 30, 4);
		b.rect("#5bb7e6", 91, 198, 28, 7, 3);
		b.rect("#3c2613", 88, 210, 34, 4);
	}
};
var CATAPULT_X = 194;
var CATAPULT_Y = 308;
var AXLE_X = 195;
var AXLE_Y = 270;
var armAngle = (firing, p) => {
	if (!firing) return ARM_REST;
	if (p < .15) return lerp(ARM_REST, ARM_THROWN, p / .15);
	return p > .8 ? lerp(ARM_THROWN, ARM_REST, (p - .8) / .2) : ARM_THROWN;
};
var catapult = (b, firing, p) => {
	const { g } = b;
	b.rect("#6b4423", 158, CATAPULT_Y, 74, 11, 3);
	b.rect("#8a5a34", 190, 268, 10, 42);
	for (const d of [-26, 28]) {
		b.disc("#4b3018", CATAPULT_X + d, 322, 12);
		b.disc("#a87646", CATAPULT_X + d, 322, 5);
	}
	const angle = armAngle(firing, p);
	const tipX = AXLE_X + Math.cos(angle) * ARM;
	const tipY = AXLE_Y + Math.sin(angle) * ARM;
	g.strokeStyle = "#a87646";
	g.lineWidth = 8;
	g.lineCap = "round";
	g.beginPath();
	g.moveTo(AXLE_X - Math.cos(angle) * 18, AXLE_Y - Math.sin(angle) * 18);
	g.lineTo(tipX, tipY);
	g.stroke();
	if (!firing) b.disc("#5d6468", tipX, tipY - 6, 10);
};
var walker = (b, who, x, t, moves, toTower = true) => {
	const { sprite, cell, size, lift, walk } = BODIES[who];
	b.frame(sprite, cell, moves ? walk + beat(t, 100, 6) : beat(t, 100, 6), x, GROUND - lift, size, toTower);
};
/** The shield of the chief: each hit leaves a crack. */
var shield = ({ g, shape }, x, hits) => {
	if (hits >= 3) return;
	shape("#6d7f88", () => {
		g.moveTo(x - 58, 246);
		g.lineTo(x - 16, 246);
		g.lineTo(x - 16, 288);
		g.quadraticCurveTo(x - 20, 310, x - 37, 320);
		g.quadraticCurveTo(x - 54, 310, x - 58, 288);
		g.closePath();
	});
	g.strokeStyle = "#ffc93c";
	g.lineWidth = 4;
	g.stroke();
	g.strokeStyle = "#17262b";
	g.lineWidth = 3;
	for (let i = 0; i < hits; i++) {
		const y = 258 + i * 24;
		g.beginPath();
		g.moveTo(x - 54, y);
		g.lineTo(x - 40, y + 12);
		g.lineTo(x - 32, y + 2);
		g.lineTo(x - 18, y + 14);
		g.stroke();
	}
};
/** Wins the fight: the chief needs all hits, everybody else one. */
var defeated = (s) => s.good && (s.who !== "ватажок" || s.hits === 3);
var visitor = (b, s, playing, p, t) => {
	const x = placeOf(s.distance);
	if (s.k === "come") {
		walker(b, s.who, lerp(770, x, ease(Math.min(1, p * 1.5))), t, p < .66);
		if (s.who === "ватажок") shield(b, lerp(770, x, ease(Math.min(1, p * 1.5))), 0);
		if (p > .3) b.bubble(`${s.who}, відстань ${s.distance}`, Math.min(x, 590), 220, "#e6f0ff");
		return;
	}
	if (s.good && s.k === "pour") {
		if (playing) walker(b, s.who, p < LANDS.pour ? x : lerp(x, 790, ease((p - LANDS.pour) / (1 - LANDS.pour))), t, p >= LANDS.pour, p < LANDS.pour);
		return;
	}
	if (s.good && s.k === "open") {
		if (playing) walker(b, s.who, lerp(x, 120, ease(Math.max(0, (p - LANDS.open) / (1 - LANDS.open)))), t, true);
		return;
	}
	if (defeated(s) && !(playing && p < LANDS[s.k])) return;
	walker(b, s.who, x, t, false);
	if (s.who === "ватажок") shield(b, x, s.k === "fire" && s.good && playing && p < LANDS.fire ? s.hits - 1 : s.hits);
};
var complaint = (s) => {
	if (s.k === "idle") return "Можна заходити?";
	if (s.k === "open") return "Дякую, що відчинили!";
	if (s.who === "вівця") return s.k === "pour" ? "Бе-е! Мокро!" : "Бе-е! Я своя!";
	if (s.k === "pour") return "Дякую, освіжився!";
	if (s.who === "факел") return "Не влучив!";
	if (s.k === "shoot") return "Не долетіла!";
	return s.land < s.distance ? "Не долетів!" : s.land > s.distance ? "Перелетів!" : "Я вже тут!";
};
var boom = (b, x, p, from, size) => b.frame("explosion", 192, Math.min(8, Math.floor((p - from) / (1 - from) * 9)), x, 302, size);
var stone = (b, s, playing, p) => {
	const x = Math.min(780, placeOf(s.land));
	if (playing && p > .15 && p < LANDS.fire) {
		const q = (p - .15) / (LANDS.fire - .15);
		const u = lerp(AXLE_X + Math.cos(ARM_THROWN) * ARM, x, q);
		const v = lerp(AXLE_Y + Math.sin(ARM_THROWN) * ARM, GROUND, q) - Math.sin(q * Math.PI) * (70 + Math.min(12, s.land) * 9);
		b.disc("#5d6468", u, v, 11);
		b.disc("#858e93", u - 3, v - 3, 4);
	}
	if (playing && p >= LANDS.fire) boom(b, x, p, LANDS.fire, s.good ? 170 : 90);
	if (!s.good && (!playing || p > .75)) b.disc("#5d6468", Math.min(706, x), 322, 11);
	if (playing) b.text(`сила ${s.power}`, 204, 196, 20, "#17262b", "center", 700);
};
var arrow = (b, s, playing, p) => {
	const end = s.good ? placeOf(s.distance) : Math.min(placeOf(s.distance), placeOf(3));
	if (playing && p > .4 && p < LANDS.shoot || !s.good && (!playing || p >= LANDS.shoot)) {
		const q = Math.min(1, Math.max(0, (p - .4) / (LANDS.shoot - .4)));
		const u = lerp(100, end, playing ? q : 1);
		const v = lerp(134, GROUND + (s.good ? -14 : 14), playing ? q : 1);
		b.g.strokeStyle = "#5e3a1e";
		b.g.lineWidth = 4;
		b.g.beginPath();
		b.g.moveTo(u - 26, v - 20);
		b.g.lineTo(u, v);
		b.g.stroke();
	}
	if (playing && p >= LANDS.shoot && s.good) boom(b, placeOf(s.distance), p, LANDS.shoot, 110);
};
var water = (b, s, p) => {
	if (p <= .1 || p >= .75) return;
	for (let i = 0; i < 18; i++) {
		const q = ((p - .1) * 2.4 + i / 18) % 1;
		b.disc("#5bb7e6", lerp(112, placeOf(s.distance) + i * 17 % 50 - 25, q), lerp(200, GROUND, q * q), 6);
	}
};
var strike = (b, s, playing, p, t) => {
	if (s.k === "fire") stone(b, s, playing, p);
	if (s.k === "shoot") arrow(b, s, playing, p);
	if (s.k === "pour" && playing) water(b, s, p);
	if (s.k === "idle") for (const [x, y] of [
		[36, 230],
		[96, 260],
		[64, 180]
	]) b.frame("fire", 128, beat(t, 100, 7), x, y, 100);
	const said = s.k === "idle" ? 0 : s.k === "open" ? .3 : s.k === "pour" ? .6 : .75;
	if (!s.good && (!playing || p > said)) b.bubble(complaint(s), placeOf(s.distance), 232, "#ffd0d0");
};
/** One mark for each one of the wave: still to come, done, or missed. */
var marks = (b, { day, past, now, p }) => {
	const over = now !== null && p > .7 ? [...past, now] : past;
	day.wave.forEach((_, i) => {
		const last = over.filter((e) => e.i === i && e.k !== "come").at(-1);
		const x = 694 - (day.wave.length - 1 - i) * 36;
		const state = last === void 0 || last.good && !defeated(last) ? "?" : last.good ? "✓" : "×";
		b.disc(state === "×" ? "#c8323a" : state === "✓" ? "#2c8a4b" : "#f3efe0", x, 28, 14);
		b.text(state, x, 29, 18, state === "?" ? "#17262b" : "#fff", "center", 700);
	});
};
var drawFort = (b, look) => {
	const { past, now, p, t, at } = look;
	const s = now ?? past.at(-1) ?? null;
	land(b);
	tower(b, at, now, s?.k === "open" && (now === null || p > LANDS.open), p, t);
	catapult(b, now?.k === "fire", p);
	if (s === null) b.text("Хтось іде…", 600, 250, 21);
	else {
		visitor(b, s, now !== null, p, t);
		if (s.k !== "come") strike(b, s, now !== null, p, t);
	}
	b.snow(t, 50, 14);
	marks(b, look);
};
// src/ui/land2/scenes/road.ts
/** A snowy path in cells. */
var TILE = 72;
var COLUMNS = 10;
var ROWS = 6;
var middle = ([x, y]) => [x * TILE + TILE / 2 - 14, y * TILE + TILE / 2 - 6];
var ground = (b, day) => {
	b.rect("#e8f0f7", 0, 0, 720, 420);
	for (let i = 0; i < 40; i++) b.oval("#dbe6f0", i * 173 % 720, i * 97 % 420, 26, 7);
	for (const cell of day.cells) {
		const [u, v] = middle(cell);
		b.rect("#a9bccd", u - TILE / 2, v - TILE / 2, TILE, TILE);
		b.rect("#c3d2df", u - TILE / 2 + 3, v - TILE / 2 + 3, 66, 66, 6);
	}
	for (let x = 0; x < COLUMNS; x++) for (let y = 0; y < ROWS; y++) {
		if ((x * 7 + y * 5) % 4 !== 1 || day.cells.some(([a, c]) => Math.abs(a - x) + Math.abs(c - y) < 2)) continue;
		const [u, v] = middle([x, y]);
		b.frame("tree", 192, 0, u, v - 26, 116);
		b.oval("rgba(255,255,255,.85)", u, v + 22, 30, 7);
	}
};
/** Small footprints: the trace of the thief. */
var footprints = (b, x, y, count, step, sway) => {
	for (let i = 0; i < count; i++) b.oval("#7f95a8", x + i * step, y + i % 2 * sway, 6, 4);
};
var target = (b, day) => {
	const [gx, gy] = middle(day.goal);
	const [sx, sy] = middle(day.start);
	switch (day.look) {
		case "robot":
			b.whole("house-blue", sx - 84, sy - 150, .82);
			b.part("robot", [
				0,
				0,
				16,
				16
			], [
				gx - 28,
				gy - 34,
				56,
				56
			]);
			b.oval("#fff", gx, gy + 20, 38, 12);
			break;
		case "tower":
			b.g.save();
			b.g.translate(gx + 84, gy + 62);
			b.g.scale(.62, .62);
			drawBelfry(b, 0, 0, false, 0);
			b.g.restore();
			footprints(b, gx + 150, gy + 96, 6, 28, 12);
			break;
		case "town":
			b.whole("house-yellow", gx + 34, gy - 150, .9);
			b.whole("house-blue", gx + 22, gy - 60, .7);
			footprints(b, sx + 50, sy + 12, 5, 40, 10);
	}
	b.g.strokeStyle = "#ffc93c";
	b.g.lineWidth = 4;
	b.g.setLineDash([10, 7]);
	b.g.strokeRect(gx - TILE / 2 + 4, gy - TILE / 2 + 4, 64, 64);
	b.g.setLineDash([]);
};
var drawRoad = (b, { day, past, now, p, t }) => {
	ground(b, day);
	target(b, day);
	const state = now ?? past.at(-1) ?? {
		x: day.start[0],
		y: day.start[1],
		dir: day.dir
	};
	const to = middle([state.x, state.y]);
	const from = now?.k === "step" ? middle([now.fx, now.fy]) : to;
	const [u, v] = now?.k === "step" ? [lerp(from[0], to[0], p), lerp(from[1], to[1], p)] : to;
	const angle = lerp(now?.k === "turn" ? now.dir - ((now.dir - now.from + 4) % 4 === 1 ? 1 : -1) : state.dir, state.dir, now?.k === "turn" ? ease(p) : 1) * Math.PI / 2;
	b.g.save();
	b.g.translate(u, v + 4);
	b.g.rotate(angle);
	b.shape("#e9a400", (g) => {
		g.moveTo(40, 0);
		g.lineTo(22, -11);
		g.lineTo(22, 11);
	});
	b.g.restore();
	b.frame("knight", 192, now?.k === "step" ? 6 + beat(t, 80, 6) : beat(t, 140, 6), u, v - 12, 150, state.dir === 2);
	const last = past.at(-1);
	if (now === null && last?.k === "step" && !last.good) {
		b.oval("#fff", u, v + 14, 40, 17);
		b.bubble("Ой, замет!", u, v - 52, "#ffd0d0");
	}
	b.snow(t, 70, 14);
};
var HAS_RYE = 2;
var HAS_BAGELS = 3;
var HAS_CAT = 5;
var HAS_HONEY = 6;
var GOODS_WORDS = {
	білий: "Білого",
	житній: "Житнього",
	бублик: "Бубликів",
	мед: "Меду"
};
var BAD = "#ffd0d0";
var GOOD = "#d5f2dc";
var GAP = 88;
var FIRST_X = 374;
var MAX_PROMPT = 26;
var loaf = (b, x, y, dark) => {
	b.oval(dark ? "#7a4a22" : "#d58b35", x, y, 19, 13);
	for (const d of [
		-9,
		0,
		9
	]) b.rect(dark ? "#b98a55" : "#f2c27a", x + d - 2, y - 7, 4, 8, 2);
};
var bagel = ({ g }, x, y) => {
	g.strokeStyle = "#c47a2c";
	g.lineWidth = 8;
	g.beginPath();
	g.arc(x, y, 11, 0, Math.PI * 2);
	g.stroke();
};
var shelves = (b, step) => {
	b.rect("#7a4d2a", 20, 84, 250, 10);
	for (let i = 0; i < 5; i++) loaf(b, 50 + i * 46, 70, false);
	if (step === 1) return;
	b.rect("#7a4d2a", 20, 150, 250, 10);
	for (let i = 0; i < 5; i++) {
		const x = 50 + i * 46;
		if (step >= HAS_HONEY && i > 2) b.part("honey", [
			0,
			0,
			16,
			16
		], [
			x - 17,
			117,
			34,
			34
		]);
		else if (step >= HAS_BAGELS) bagel(b, x, 134);
		else loaf(b, x, 136, step === HAS_RYE);
	}
};
var prices = (b, step) => {
	const signs = step < HAS_RYE ? ["Хліб: 12"] : [
		"Білий: 12",
		"Житній: 10",
		...step >= HAS_BAGELS ? ["Бублик: 5"] : [],
		...step >= HAS_HONEY ? ["Мед: 30"] : []
	];
	b.rect("#2b4a3a", 300, 22, 172, 24 + signs.length * 30, 6);
	signs.forEach((sign, i) => b.text(sign, 386, 47 + i * 30, 23, i === 3 ? "#ffe08a" : "#fff", "center", 700));
};
/** The towel that the player embroidered. */
var towelOnWall = (b, towel) => {
	b.rect("#7a4d2a", 486, 24, 82, 6, 2);
	b.rect("#fbf8f0", 492, 30, 70, 84);
	for (const s of towel) b.rect(THREADS[s.color], 495 + s.x * 7, 36 + s.y * 7, 6, 6);
	for (let i = 0; i < 9; i++) b.rect("#c8202f", 494 + i * 8, 114, 3, 8);
};
/** 20 years later the knight has a gray moustache. */
var keeper = (b, old) => {
	b.frame("knight", 192, 0, 118, 224, 260);
	if (!old) return;
	b.shape("#eef1f2", (g) => {
		g.moveTo(122, 232);
		g.quadraticCurveTo(100, 226, 94, 246);
		g.quadraticCurveTo(110, 246, 122, 238);
		g.quadraticCurveTo(136, 246, 152, 244);
		g.quadraticCurveTo(144, 226, 122, 232);
	});
};
var room = (b, { t, towel }, step) => {
	b.rect("#b98552", 0, 0, 720, 420);
	for (let i = 0; i < 9; i++) b.rect("#a87646", i * 80, 0, 3, 330);
	shelves(b, step);
	prices(b, step);
	if (step >= HAS_CAT) {
		b.rect("#7a4d2a", 560, 150, 130, 10);
		b.part("cat", [
			beat(t, 700, 2) * 16,
			0,
			16,
			16
		], [
			590,
			92,
			60,
			60
		]);
	}
	if (step >= 4) towelOnWall(b, towel);
	b.rect("#8d8272", 0, 330, 720, 90);
	for (let i = 0; i < 9; i++) b.rect("#7f7566", i * 90, 330, 3, 90);
	keeper(b, step >= 4);
	b.rect("#6b4423", 20, 284, 300, 100, 4);
	b.rect("#94633a", 10, 272, 320, 22, 4);
};
var coins = (b, count, x) => {
	for (let i = 0; i < Math.min(count, 36); i++) b.part("coin", [
		0,
		0,
		7,
		7
	], [
		x + Math.floor(i / 6) * 17,
		254 - i % 6 * 5,
		18,
		18
	]);
};
/** The event after which a customer goes home. */
var ends = (e) => e.k === "change" || e.k === "refuse" || e.k === "total" && e.last;
var isGood = (e) => e.k === "ask" || e.good;
var queue = (b, { day, now, p, t }, first) => {
	const leaving = now !== null && ends(now) && isGood(now) ? ease(Math.max(0, p * 2 - 1)) : 0;
	day.line.forEach((who, i) => {
		if (i < first) return;
		const n = i - first;
		const walks = n === 0 && leaving > 0;
		const from = FIRST_X + n * GAP;
		const x = lerp(from, n === 0 ? 780 : from - GAP, leaving);
		const y = 236 + (b.calm ? 0 : Math.sin(t / 300 + i) * 2);
		b.oval("rgba(0,0,0,.2)", x + 40, 330, 34, 8);
		const { face } = PEOPLE[who];
		if (face === null) b.frame("goblin", 192, walks ? 7 + beat(t, 100, 6) : beat(t, 140, 6), x + 40, y + 62, 200, !walks);
		else b.part(`person-${face}`, [
			walks ? 48 : 32,
			walks && beat(t, 150, 2) === 1 ? 16 : 0,
			16,
			16
		], [
			x - 8,
			y - 2,
			96,
			96
		]);
	});
};
/** What the till and the customer say. A wrong answer stays on the field after the run. */
var talk = (b, e, person, playing, p) => {
	const till = (words) => b.bubble(words, 140, 178);
	const customer = (words, color = "#ffe9b0") => b.bubble(words, 414, 226, color);
	if (e.k === "ask") {
		if (playing && p < .4) return till(e.prompt === "" ? "…?" : e.prompt.slice(0, MAX_PROMPT));
		customer(e.part === "kind" ? GOODS_WORDS[e.answer] ?? e.answer : person[e.part](e.answer));
		return coins(b, e.coins, 226);
	}
	const waits = e.k === "total" && !e.last;
	if (!playing && e.good && !waits) return;
	if (e.k === "total") {
		till(`З вас ${e.sum}`);
		if (!e.good) return customer(person.bad, BAD);
		if (!e.last) return;
		coins(b, e.sum, 226);
		if (p > .4) customer(person.ok, GOOD);
		return;
	}
	if (e.k === "change") {
		till(e.good ? "Ваша решта!" : `Решта ${e.change}?`);
		if (e.change > 0) coins(b, e.change, lerp(226, 300, Math.min(1, p * 2)));
		if (!e.good) customer(person.bad, BAD);
		else if (p > .4) customer(person.ok, GOOD);
		return;
	}
	till("Вибачте, не вистачає");
	if (!e.good) customer("Але ж вистачає!", BAD);
	else if (p > .4) customer(person.poor);
};
/** `step` is how much the shop has grown (`OWN_SHOP`). */
var drawShop = (b, look, step) => {
	const { day, past, now, p } = look;
	room(b, look, step);
	const first = now?.at ?? past.filter((e) => ends(e) && isGood(e)).length;
	const nearest = day.line[first];
	if (nearest !== void 0) b.text(PEOPLE[nearest].name, 414, 356, 20, "#fff", "center", 700);
	queue(b, look, first);
	const e = now ?? past.at(-1) ?? null;
	const speaker = e === null ? void 0 : day.queue[e.at];
	if (e !== null && speaker !== void 0) talk(b, e, PEOPLE[speaker.who], now !== null, p);
	b.text(`У черзі: ${Math.max(0, day.line.length - first)}`, 704, 28, 21, "#fff", "right", 700);
	if (step >= 4) b.text(`Виторг: ${e?.earned ?? 0}`, 704, 58, 21, "#ffe08a", "right", 700);
};
// src/ui/land2/Field.tsx
/** The field of the game: the place with the run on it, or a picture of the story. */
/** A day and its events are of the same place: the rules of the place made them. */
var lookOf = (look, day) => ({
	...look,
	day,
	past: look.past,
	now: look.now
});
var drawPlace = (b, look, place) => {
	const { day } = look;
	switch (day.kind) {
		case "road": return drawRoad(b, lookOf(look, day));
		case "shop": return drawShop(b, lookOf(look, day), place.id === "own" ? look.at + 4 : look.at);
		case "bells": return drawBells(b, lookOf(look, day));
		case "cloth": return drawCloth(b, lookOf(look, day));
		case "fort": return drawFort(b, lookOf(look, day));
	}
};
var Field = (props) => {
	const canvasRef = useRef(null);
	const pointer = useRef(null);
	const latest = useRef(props);
	latest.current = props;
	useEffect(() => {
		const g = canvasRef.current?.getContext("2d") ?? null;
		if (g === null) return;
		const brush = makeBrush(g, props.sprites, props.calm);
		let request = 0;
		const paint = (t) => {
			const { place, at, free, day, won, motion, picture, towel } = latest.current;
			const { past, now, since, length, over } = motion.current;
			g.clearRect(0, 0, 720, 420);
			if (picture !== null) paintPicture(brush, picture, t, place.id === "own");
			else {
				const p = now === null ? 1 : Math.min(1, (performance.now() - since) / length);
				drawPlace(brush, {
					day,
					past,
					now,
					p,
					t,
					at,
					free,
					over,
					won,
					pointer: pointer.current,
					towel
				}, place);
			}
			request = requestAnimationFrame(paint);
		};
		request = requestAnimationFrame(paint);
		return () => cancelAnimationFrame(request);
	}, [props.sprites, props.calm]);
	const point = (e) => {
		const box = e.currentTarget.getBoundingClientRect();
		pointer.current = [(e.clientX - box.left) * 720 / box.width, (e.clientY - box.top) * 420 / box.height];
	};
	const leave = (e) => {
		if (e.pointerType === "mouse") pointer.current = null;
	};
	return /* @__PURE__ */ jsx("canvas", {
		ref: canvasRef,
		className: "l2-field",
		width: 720,
		height: 420,
		role: "img",
		"aria-label": `Сцена: ${props.place.name}`,
		onPointerMove: point,
		onPointerDown: point,
		onPointerLeave: leave
	});
};
// src/ui/land2/Talk.tsx
/** Somebody speaks: the face, the name and the words, one line at a time. */
/** The part of a picture that shows the face. A voice without a face has none. */
var FACES = {
	baba: ["face-baba", [
		0,
		0,
		38,
		38
	]],
	robot: ["face-robot", [
		0,
		0,
		38,
		38
	]],
	panas: ["face-panas", [
		0,
		0,
		38,
		38
	]],
	solomia: ["face-solomia", [
		0,
		0,
		38,
		38
	]],
	child: ["face-child", [
		0,
		0,
		38,
		38
	]],
	knight: ["knight", [
		50,
		40,
		88,
		88
	]],
	chief: ["chief", [
		50,
		48,
		88,
		88
	]],
	buts: ["goblin", [
		50,
		54,
		84,
		84
	]],
	kyrylo: ["person-noble", [
		0,
		0,
		16,
		16
	]],
	halia: ["person-princess", [
		0,
		0,
		16,
		16
	]],
	tale: null,
	who: null,
	book: null
};
var FACE_SIZE = 88;
var Face = ({ who, sprites }) => {
	const ref = useRef(null);
	const face = FACES[who];
	useEffect(() => {
		const g = ref.current?.getContext("2d") ?? null;
		const img = face === null ? void 0 : sprites.get(face[0]);
		if (g === null || face === null || img === void 0) return;
		const paint = () => {
			g.imageSmoothingEnabled = false;
			g.clearRect(0, 0, FACE_SIZE, FACE_SIZE);
			g.drawImage(img, ...face[1], 0, 0, FACE_SIZE, FACE_SIZE);
		};
		if (img.complete) return paint();
		img.addEventListener("load", paint, { once: true });
		return () => img.removeEventListener("load", paint);
	}, [face, sprites]);
	return face === null ? null : /* @__PURE__ */ jsx("canvas", {
		ref,
		className: "l2-face",
		width: FACE_SIZE,
		height: FACE_SIZE,
		"aria-hidden": "true"
	});
};
/** The picture of a line: its own, or the one of the last line before it that names one. */
var pictureAt = (lines, i) => lines.slice(0, i + 1).findLast((line) => line.length === 3)?.[2] ?? null;
var Talk = ({ lines, sprites, endLabel, onLine, onEnd }) => {
	const [i, setI] = useState(0);
	const nextRef = useRef(null);
	useEffect(() => nextRef.current?.focus({ preventScroll: true }), []);
	const line = lines[i];
	if (line === void 0) return null;
	const last = i === lines.length - 1;
	const next = () => {
		if (last) return onEnd();
		setI(i + 1);
		onLine(i + 1);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "l2-talk",
		children: [
			/* @__PURE__ */ jsx(Face, {
				who: line[0],
				sprites
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "l2-speech",
				"aria-live": "polite",
				children: [/* @__PURE__ */ jsx("b", {
					className: "l2-who",
					children: SPEAKERS[line[0]]
				}), /* @__PURE__ */ jsx("p", {
					className: "l2-words",
					children: line[1]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "l2-row l2-talk-buttons",
				children: [/* @__PURE__ */ jsx("button", {
					ref: nextRef,
					type: "button",
					className: "l2-btn l2-go",
					onClick: next,
					children: last ? endLabel : "Далі"
				}), !last && /* @__PURE__ */ jsx("button", {
					type: "button",
					className: "l2-btn l2-quiet",
					onClick: onEnd,
					children: "Пропустити"
				})]
			})
		]
	});
};
// src/ui/land2/useRun.ts
var STILL = {
	past: [],
	now: null,
	since: 0,
	length: 1,
	over: false
};
var LENGTH = {
	step: 340,
	turn: 260,
	ring: 420,
	stitch: 190,
	fire: 1700,
	shoot: 1200,
	pour: 1500,
	open: 1500,
	idle: 1300,
	come: 1500,
	ask: 1400,
	total: 1300,
	change: 1300,
	refuse: 1300
};
/** A queue goes faster than one customer. */
var QUEUE_LENGTH = {
	ask: 850,
	total: 900,
	change: 1e3,
	refuse: 1e3
};
/** A whole pattern takes no longer than this. */
var CLOTH_TIME = 7e3;
var BETWEEN_DAYS = 450;
var CALM_SPEED = .4;
var NEXT_DAY_SPEED = .6;
/** From this stage the customers of Panas have been seen enough times. */
var FAST_SHOP_FROM = 2;
var lengthOf = (event, place, at, day, events, calm) => {
	const inQueue = place.id === "own" || place.id === "shop" && at >= FAST_SHOP_FROM;
	return (event.k === "stitch" ? Math.min(LENGTH.stitch, CLOTH_TIME / events) : (inQueue ? QUEUE_LENGTH[event.k] : void 0) ?? LENGTH[event.k]) * (calm ? CALM_SPEED : day > 0 ? NEXT_DAY_SPEED : 1);
};
var wait = (ms) => new Promise((done) => setTimeout(done, ms));
var plain = (text) => ({
	text,
	tone: "plain"
});
var viewOf = (message) => ({
	running: false,
	day: 0,
	marks: [],
	line: null,
	wrong: false,
	boxes: [],
	message
});
var useRun = (options) => {
	const { place, at, free, calm, sound, hello } = options;
	const [view, setView] = useState(() => viewOf(plain(hello)));
	const motion = useRef(STILL);
	const turn = useRef(0);
	const onDone = useRef(options.onDone);
	onDone.current = options.onDone;
	useEffect(() => () => {
		turn.current += 1;
	}, []);
	const begin = useCallback((message, running) => {
		motion.current = STILL;
		setView({
			...viewOf(message),
			running
		});
		turn.current += 1;
		return turn.current;
	}, []);
	/** Plays one event. False when another run has started meanwhile. */
	const play = useCallback(async (event, length, me, high) => {
		motion.current = {
			...motion.current,
			now: event,
			since: performance.now(),
			length
		};
		sound.play(event, high);
		await wait(length);
		if (me !== turn.current) return false;
		motion.current = {
			...motion.current,
			past: [...motion.current.past, event],
			now: null
		};
		return true;
	}, [sound]);
	const playDay = useCallback(async (result, day, me) => {
		const { days } = stageOf(place, at);
		const label = days[day]?.label ?? "";
		motion.current = STILL;
		setView((v) => ({
			...v,
			day,
			line: null,
			message: plain(free ? "Слухай і дивись." : days.length < 2 ? "Програма працює…" : place.id === "shop" ? `Біля прилавка: ${label}` : label)
		}));
		const today = days[day];
		const high = !free && today?.kind === "bells" && today.high;
		for (const event of result.events) {
			const wrong = "good" in event && !event.good;
			setView((v) => ({
				...v,
				line: event.line === 0 ? null : event.line,
				wrong,
				boxes: event.boxes.length > 0 ? event.boxes : v.boxes
			}));
			if (!await play(event, lengthOf(event, place, at, day, result.events.length, calm), me, high)) return false;
		}
		return true;
	}, [
		place,
		at,
		free,
		calm,
		play
	]);
	const start = useCallback(async (source) => {
		sound.wake();
		const me = begin(plain("Програма працює…"), true);
		const results = judgeLand(place, source, {
			at,
			free
		});
		for (const [day, result] of results.entries()) {
			if (!await playDay(result, day, me)) return;
			const boxes = result.boxes;
			if (!result.ok) {
				motion.current = {
					...motion.current,
					over: true
				};
				const marked = !result.inCode && !free;
				setView((v) => ({
					...v,
					running: false,
					line: result.line,
					wrong: true,
					boxes: boxes.length > 0 ? boxes : v.boxes,
					marks: marked ? [...v.marks, false] : v.marks,
					message: {
						text: result.text ?? "",
						tone: "bad"
					}
				}));
				return;
			}
			setView((v) => ({
				...v,
				line: null,
				boxes: boxes.length > 0 ? boxes : v.boxes,
				marks: [...v.marks, true]
			}));
			if (day < results.length - 1) await wait(BETWEEN_DAYS);
			if (me !== turn.current) return;
		}
		if (!free) sound.win();
		const text = onDone.current();
		setView((v) => ({
			...v,
			running: false,
			message: {
				text,
				tone: "good"
			}
		}));
	}, [
		place,
		at,
		free,
		sound,
		begin,
		playDay
	]);
	const listen = useCallback(async () => {
		const day = stageOf(place, at).days[0];
		if (day?.kind !== "bells") return;
		sound.wake();
		const me = begin(plain("Так має звучати мелодія."), true);
		for (const note of day.tune) if (!await play({
			k: "ring",
			note,
			good: true,
			line: 0,
			boxes: []
		}, LENGTH.ring, me, day.high)) return;
		begin(plain("Тепер запусти свою програму й порівняй."), false);
	}, [
		place,
		at,
		sound,
		begin,
		play
	]);
	return {
		view,
		motion,
		start: useCallback((source) => void start(source), [start]),
		listen: useCallback(() => void listen(), [listen]),
		stop: useCallback((message) => void begin(plain(message), false), [begin]),
		say: useCallback((message) => setView((v) => ({
			...v,
			message
		})), []),
		forget: useCallback(() => setView((v) => v.line === null || v.running ? v : {
			...v,
			line: null,
			wrong: false
		}), [])
	};
};
// src/ui/land2/StageScreen.tsx
var NO_METHODS = [];
/** The hero walks only on the road. */
var ROAD_METHODS = PYTHON_METHODS.filter((m) => [
	"move",
	"turn_left",
	"turn_right"
].includes(m.name));
var MELODY = ["robot", "А чуєте дзвони? Це та мелодія, яку колись склав ти."];
/** A chip that is a whole command stands on a line of its own; any other goes where the cursor is. */
var isCommand = (chip) => /:$|^\w+ = |^\w+\.\w+\(|^\w+\(\)$/.test(chip);
var helloOf = (place, at, free) => {
	if (free) return "Натисни «Запустити».";
	if (place.id === "bells") return "Спершу натисни «Послухати», а потім запусти свою програму.";
	if (place.id === "cloth" && at === 0) return "Запусти програму й порівняй два малюнки.";
	return "Запусти програму й подивись, що не так.";
};
/** The talk of the stage and the one after it. */
var useTalk = ({ place, at, mode, save, onSeen, onNext }, key, endLabel) => {
	const story = STORY[place.id].stages[at];
	const [line, setLine] = useState(0);
	const hush = () => setTalk(null);
	const opening = () => ({
		lines: [...story?.before ?? [], ...place.id === "own" && at === 0 && save.codes[freeKey("bells")] !== void 0 ? [MELODY] : []],
		endLabel: "Почати рівень",
		then: () => {
			onSeen(key);
			hush();
		}
	});
	const first = () => {
		if (mode === "free") return null;
		if (mode === "reread") return {
			lines: [...story?.before ?? [], ...story?.after ?? []],
			endLabel: "Закрити",
			then: hush
		};
		return save.seen.includes(key) ? null : opening();
	};
	const [talk, setTalk] = useState(first);
	const show = (next) => {
		setLine(0);
		setTalk(next);
	};
	return {
		talk,
		picture: talk === null ? null : pictureAt(talk.lines, line),
		setLine,
		hush,
		greet: () => show(opening()),
		finish: () => show({
			lines: story?.after ?? [],
			endLabel,
			then: onNext
		})
	};
};
var nextLabel = (place, at) => {
	if (at < place.stages.length - 1) return "Наступний рівень";
	return place.id === "own" ? "До свого твору" : "Наступна глава";
};
/** In a growing game the next stage opens with the program that the player already wrote. */
var programOf = ({ place, at, save, mode }) => {
	if (mode === "free") return place.free?.start ?? "";
	const from = before(place, at);
	const own = from === null || !isWon(save, from[0], from[1]) ? void 0 : save.codes[stageKey(from[0], from[1])];
	return stageOf(place, at).start ?? own ?? startOf(place, at);
};
/** The days, the variables and the message of the run. */
var Report = ({ run, days }) => {
	const { view } = run;
	const dayClass = (i) => {
		const mark = view.marks[i];
		if (mark !== void 0) return mark ? "l2-day l2-ok" : "l2-day l2-no";
		return i === view.day ? "l2-day l2-on" : "l2-day";
	};
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("div", {
		className: "l2-info",
		children: [days.length > 1 && /* @__PURE__ */ jsx("div", {
			className: "l2-row",
			role: "list",
			"aria-label": "Дні",
			children: days.map((label, i) => /* @__PURE__ */ jsxs("span", {
				role: "listitem",
				className: dayClass(i),
				children: [label, view.marks[i] === void 0 ? "" : view.marks[i] ? " ✓" : " ×"]
			}, i))
		}), view.boxes.length > 0 && /* @__PURE__ */ jsx("div", {
			className: "l2-row",
			role: "list",
			"aria-label": "Змінні",
			children: view.boxes.map((box) => /* @__PURE__ */ jsxs("span", {
				role: "listitem",
				className: `l2-box l2-box-${box.kind}`,
				children: [
					box.name,
					" = ",
					box.value
				]
			}, box.name))
		})]
	}), /* @__PURE__ */ jsx("p", {
		className: `l2-say l2-say-${view.message.tone}`,
		role: "status",
		children: view.message.text
	})] });
};
var Size = ({ code, limit }) => {
	const size = commandsOf(code);
	if (size === null) return null;
	return /* @__PURE__ */ jsxs("p", {
		className: size > limit ? "l2-size l2-size-over" : "l2-size",
		children: [
			"Команд: ",
			size,
			" із ",
			limit
		]
	});
};
var StageScreen = (props) => {
	const { place, at, mode, save, sound, calm, onCode, onWon } = props;
	const free = mode === "free";
	const stage = stageOf(place, at);
	const key = free ? freeKey(place.id) : stageKey(place.id, at);
	const start = programOf(props);
	const [code, setCode] = useState(() => save.codes[key] ?? start);
	const editor = useRef(null);
	const talking = useTalk(props, key, nextLabel(place, at));
	const [done, setDone] = useState(false);
	const run = useRun({
		place,
		at,
		free,
		calm,
		sound,
		hello: helloOf(place, at, free),
		onDone: () => {
			if (free) return "Готово. Зміни щось і запусти ще раз.";
			onWon(key);
			setDone(true);
			return `${stage.won} У тебе нова сторінка Книги.`;
		}
	});
	const { view } = run;
	const day = stage.days[view.day] ?? stage.days[0];
	const tools = useMemo(() => stage.tools ?? place.tools ?? {}, [stage, place]);
	const change = (next) => {
		setCode(next);
		onCode(key, next);
		run.forget();
	};
	const write = (next, message) => {
		setDone(false);
		run.stop(message);
		editor.current?.replace(next);
	};
	const toggle = () => {
		if (view.running) return run.stop("Зупинено.");
		talking.hush();
		setDone(false);
		run.start(code);
	};
	const onKeys = (e) => {
		if (e.key !== "Enter" || !(e.ctrlKey || e.metaKey)) return;
		e.preventDefault();
		e.stopPropagation();
		toggle();
	};
	const line = view.line === null ? null : code.split("\n")[view.line - 1]?.trim() ?? null;
	if (day === void 0) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "l2-play",
		children: [/* @__PURE__ */ jsxs("section", {
			className: "l2-stage",
			"aria-label": "Поле",
			children: [/* @__PURE__ */ jsx(Field, {
				place,
				at,
				free,
				day,
				won: isWon(save, place.id, at),
				motion: run.motion,
				picture: talking.picture,
				towel: props.towel,
				sprites: props.sprites,
				calm
			}), talking.talk !== null ? /* @__PURE__ */ jsx(Talk, {
				lines: talking.talk.lines,
				sprites: props.sprites,
				endLabel: talking.talk.endLabel,
				onLine: talking.setLine,
				onEnd: talking.talk.then
			}, talking.talk.endLabel) : /* @__PURE__ */ jsxs("div", {
				className: "l2-under",
				children: [
					line !== null && /* @__PURE__ */ jsxs("code", {
						className: "l2-now",
						children: [
							view.line,
							": ",
							line
						]
					}),
					/* @__PURE__ */ jsx(Report, {
						run,
						days: free ? [] : stage.days.map((d) => d.label)
					}),
					done && /* @__PURE__ */ jsx("button", {
						type: "button",
						className: "l2-btn l2-next",
						onClick: talking.finish,
						children: "Що було далі?"
					})
				]
			})]
		}), /* @__PURE__ */ jsxs("section", {
			className: "l2-side",
			"aria-label": "Програма",
			onKeyDownCapture: onKeys,
			children: [
				/* @__PURE__ */ jsx("p", {
					className: "l2-about",
					children: free ? "Тут немає правильної відповіді. Візьми готовий приклад, зміни в ньому числа й подивись, що вийде." : stage.about
				}),
				/* @__PURE__ */ jsx("div", {
					className: "l2-editor",
					children: /* @__PURE__ */ jsx(CodeEditor, {
						initial: code,
						methods: place.id === "road" ? ROAD_METHODS : NO_METHODS,
						tools,
						large: false,
						runLine: view.wrong ? null : view.line,
						errorLine: view.wrong ? view.line : null,
						onChange: change,
						onReady: (api) => {
							editor.current = api;
						}
					})
				}),
				!free && stage.limit !== void 0 && /* @__PURE__ */ jsx(Size, {
					code,
					limit: stage.limit
				}),
				/* @__PURE__ */ jsx("div", {
					className: "l2-row",
					role: "group",
					"aria-label": free ? "Приклади" : "Готові шматочки коду",
					children: free ? place.free?.samples.map((sample) => /* @__PURE__ */ jsx("button", {
						type: "button",
						className: "l2-btn l2-chip",
						onClick: () => write(sample.code, "Запусти приклад, а потім зміни його."),
						children: sample.name
					}, sample.name)) : stage.chips.map((chip) => /* @__PURE__ */ jsx("button", {
						type: "button",
						className: "l2-btn l2-chip",
						onClick: () => isCommand(chip) ? editor.current?.insert(chip) : editor.current?.insertInline(chip),
						children: chip
					}, chip))
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "l2-row",
					children: [
						/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "l2-btn l2-go",
							onClick: toggle,
							children: view.running ? "Стоп" : "Запустити"
						}),
						!free && place.id === "bells" && /* @__PURE__ */ jsx("button", {
							type: "button",
							className: "l2-btn",
							onClick: run.listen,
							children: "Послухати"
						}),
						!free && /* @__PURE__ */ jsx("button", {
							type: "button",
							className: "l2-btn",
							onClick: () => {
								talking.hush();
								run.say({
									text: stage.hint,
									tone: "plain"
								});
							},
							children: "Підказка"
						}),
						!free && /* @__PURE__ */ jsx("button", {
							type: "button",
							className: "l2-btn",
							onClick: () => write(stage.solution, "Це готова програма. Запусти її."),
							children: "Розв'язок"
						}),
						!free && /* @__PURE__ */ jsx("button", {
							type: "button",
							className: "l2-btn",
							onClick: () => {
								run.stop(helloOf(place, at, free));
								talking.greet();
							},
							children: "Розмова"
						}),
						/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "l2-btn",
							title: "Зсунути рядок або вибрані рядки праворуч",
							onClick: () => editor.current?.indent(),
							children: "Зсунути →"
						}),
						/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "l2-btn",
							onClick: () => write(start, "Повернув початкову програму."),
							children: "Спочатку"
						}),
						/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "l2-btn",
							"aria-pressed": props.loud,
							onClick: props.onLoud,
							children: props.loud ? "Звук є" : "Без звуку"
						})
					]
				})
			]
		})]
	});
};
/** The pattern that hangs in the player's shop: their own one, or the diamond until there is one. */
var towelCode = (save) => save.codes[freeKey("cloth")] ?? placeOf$1("cloth").free?.start ?? "";
// src/ui/land2/CodeLand2.tsx
var FIRST_PLACE = "road";
var REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
var startAt = (save) => {
	const { last } = save;
	if (last !== null && isStageOpen(save, last.place, last.at)) return {
		...last,
		mode: "stage"
	};
	return {
		place: FIRST_PLACE,
		at: furthest(save, placeOf$1(FIRST_PLACE)),
		mode: "stage"
	};
};
var added = (keys, key) => keys.includes(key) ? keys : [...keys, key];
var isStitch = (e) => e.k === "stitch";
var Chapters = ({ save, where, onPlace }) => /* @__PURE__ */ jsx("nav", {
	className: "l2-chapters",
	"aria-label": "Глави",
	children: PLACES.map((place, i) => {
		const open = isPlaceOpen(save, place);
		const done = place.stages.filter((_, at) => isWon(save, place.id, at)).length;
		return /* @__PURE__ */ jsxs("button", {
			type: "button",
			className: "l2-chapter",
			disabled: !open,
			"aria-current": place.id === where.place ? "page" : void 0,
			onClick: () => onPlace(place),
			children: [/* @__PURE__ */ jsxs("span", { children: [
				i + 1,
				". ",
				place.name
			] }), /* @__PURE__ */ jsx("small", { children: !open ? "ще закрито" : done > 0 ? `${done} із ${place.stages.length}` : place.idea })]
		}, place.id);
	})
});
var Stages = ({ save, where, onGo }) => {
	const place = placeOf$1(where.place);
	return /* @__PURE__ */ jsxs("nav", {
		className: "l2-stages",
		"aria-label": "Рівні глави",
		children: [place.stages.map((stage, at) => {
			const open = isStageOpen(save, place.id, at);
			return /* @__PURE__ */ jsxs("button", {
				type: "button",
				className: "l2-btn",
				disabled: !open,
				"aria-current": where.mode !== "free" && at === where.at ? "step" : void 0,
				onClick: () => onGo(at, "stage"),
				children: [
					at + 1,
					". ",
					open ? stage.name : "Закрито",
					isWon(save, place.id, at) ? " ✓" : ""
				]
			}, stage.name);
		}), place.free !== void 0 && /* @__PURE__ */ jsx("button", {
			type: "button",
			className: "l2-btn",
			"aria-current": where.mode === "free" ? "step" : void 0,
			onClick: () => onGo(where.at, "free"),
			children: "Свій твір"
		})]
	});
};
var CodeLand2 = ({ packs, initial, onSave, review = false }) => {
	const [save, setSave] = useState(initial);
	const [where, setWhere] = useState(() => startAt(initial));
	const [visit, setVisit] = useState(0);
	const [bookOpen, setBookOpen] = useState(false);
	const [loud, setLoud] = useState(true);
	const [calm] = useState(() => matchMedia(REDUCED_MOTION).matches);
	const sprites = useMemo(() => loadSprites(packs), [packs]);
	const [sound] = useState(makeSound);
	useEffect(() => () => sound.close(), [sound]);
	const saveRef = useRef(onSave);
	saveRef.current = onSave;
	useEffect(() => {
		if (save !== initial) saveRef.current(save);
	}, [save, initial]);
	const pattern = towelCode(save);
	const towel = useMemo(() => judgeLand(placeOf$1("cloth"), pattern, {
		at: 0,
		free: true
	})[0]?.events.filter(isStitch) ?? [], [pattern]);
	const go = (place, at, mode) => {
		setWhere({
			place,
			at,
			mode
		});
		setVisit((n) => n + 1);
		setSave((s) => ({
			...s,
			last: {
				place,
				at
			}
		}));
	};
	const next = () => {
		const place = placeOf$1(where.place);
		if (where.at < place.stages.length - 1) return go(where.place, where.at + 1, "stage");
		const chapter = PLACES[PLACES.indexOf(place) + 1];
		if (chapter === void 0) return go("cloth", 0, "free");
		go(chapter.id, furthest(save, chapter), "stage");
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "l2-root",
		children: [
			/* @__PURE__ */ jsxs("header", {
				className: "l2-head",
				children: [/* @__PURE__ */ jsx("h1", { children: "Земля коду 2.0" }), /* @__PURE__ */ jsx("button", {
					type: "button",
					className: "l2-btn l2-open-book",
					onClick: () => setBookOpen(true),
					children: "Книга майстрів"
				})]
			}),
			/* @__PURE__ */ jsx(Chapters, {
				save,
				where,
				onPlace: (place) => go(place.id, furthest(save, place), "stage")
			}),
			/* @__PURE__ */ jsx(Stages, {
				save,
				where,
				onGo: (at, mode) => go(where.place, at, mode)
			}),
			/* @__PURE__ */ jsx(StageScreen, {
				place: placeOf$1(where.place),
				at: where.at,
				mode: where.mode,
				save,
				sprites,
				sound,
				calm,
				loud,
				towel,
				onLoud: () => {
					sound.setLoud(!loud);
					setLoud(!loud);
				},
				onCode: (key, code) => setSave((s) => ({
					...s,
					codes: {
						...s.codes,
						[key]: code
					}
				})),
				onWon: (key) => setSave((s) => ({
					...s,
					won: added(s.won, key)
				})),
				onSeen: (key) => setSave((s) => ({
					...s,
					seen: added(s.seen, key)
				})),
				onNext: next
			}, visit),
			review && !save.allOpen && /* @__PURE__ */ jsx("button", {
				type: "button",
				className: "l2-btn l2-review",
				onClick: () => setSave((s) => ({
					...s,
					allOpen: true
				})),
				children: "Відкрити всі рівні для перегляду"
			}),
			bookOpen && /* @__PURE__ */ jsx(Book, {
				save,
				onClose: () => setBookOpen(false),
				onReread: (place, at) => {
					setBookOpen(false);
					go(place, at, "reread");
				}
			})
		]
	});
};
export { CodeLand2, NEW_LAND2_SAVE, decodeLand2, encodeLand2 };
