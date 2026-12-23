// src/core/blocks.ts
/** ID of the VM extension with the hero blocks. Opcodes in a program read `hero_move`. */
var HERO_EXTENSION_ID = "hero";
var HERO_COLOR = "#0FBD8C";
/** The field of «тут ‹…›?» that holds the item kind. */
var ITEM_FIELD = "ITEM";
var HERO_BLOCKS = [
	{
		name: "move",
		text: "крок уперед",
		boolean: false
	},
	{
		name: "turnLeft",
		text: "поворот ліворуч ↺",
		boolean: false
	},
	{
		name: "turnRight",
		text: "поворот праворуч ↻",
		boolean: false
	},
	{
		name: "collect",
		text: "взяти",
		boolean: false
	},
	{
		name: "attack",
		text: "вдарити ⚔",
		boolean: false
	},
	{
		name: "store",
		text: "віднести на склад",
		boolean: false
	},
	{
		name: "wait",
		text: "зачекати ⏳",
		boolean: false
	},
	{
		name: "pull",
		text: "потягнути важіль",
		boolean: false
	},
	{
		name: "sow",
		text: "посіяти",
		boolean: false
	},
	{
		name: "feed",
		text: "нагодувати",
		boolean: false
	},
	{
		name: "chop",
		text: "рубати сокирою",
		boolean: false
	},
	{
		name: "water",
		text: "полити",
		boolean: false
	},
	{
		name: "build",
		text: "будувати",
		boolean: false
	},
	{
		name: "wallAhead",
		text: "попереду стіна?",
		boolean: true
	},
	{
		name: "onCrystal",
		text: "тут щось є?",
		boolean: true
	},
	{
		name: "atFinish",
		text: "дійшов до мети?",
		boolean: true
	},
	{
		name: "enemyAhead",
		text: "попереду ворог?",
		boolean: true
	},
	{
		name: "trapAhead",
		text: "попереду пастка?",
		boolean: true
	},
	{
		name: "handsFull",
		text: "руки повні?",
		boolean: true
	},
	{
		name: "atStorehouse",
		text: "тут склад?",
		boolean: true
	},
	{
		name: "onLever",
		text: "тут важіль?",
		boolean: true
	},
	{
		name: "leverOn",
		text: "важіль увімкнено?",
		boolean: true
	},
	{
		name: "bedEmpty",
		text: "тут порожня грядка?",
		boolean: true
	},
	{
		name: "sheepHungry",
		text: "вівці голодні?",
		boolean: true
	},
	{
		name: "woodAhead",
		text: "попереду дерево з колодою?",
		boolean: true
	},
	{
		name: "ripeAhead",
		text: "попереду стиглий гарбуз?",
		boolean: true
	},
	{
		name: "itemAhead",
		text: "у трубу видно річ?",
		boolean: true
	},
	{
		name: "atSite",
		text: "тут будмайданчик?",
		boolean: true
	},
	{
		name: "itemIs",
		text: "тут [ITEM]?",
		boolean: true
	},
	{
		name: "stock",
		text: "скільки [ITEM] у коморі",
		boolean: false,
		reporter: true
	}
];
/** What «скільки ‹…› у коморі» counts, by name in its drop-down: the barn of the farm. */
var STOCK_NAMES = {
	wood: "колод",
	carrot: "гарбузів",
	meat: "м'яса",
	gold: "золота",
	flour: "борошна"
};
var STOCK_KINDS = Object.keys(STOCK_NAMES);
/** Whether a value of a program is a kind the barn keeps. */
var isStockKind = (value) => typeof value === "string" && STOCK_KINDS.includes(value);
/** The kind a «скільки ‹…› у коморі» block holds in its field; logs when the field is damaged. */
var stockOfField = (field) => Array.isArray(field) && isStockKind(field[0]) ? field[0] : "wood";
/**
* What «взяти» says on a level: the hero lights a campfire and catches a fish, not «takes» them. Only the words on
* the block change; the opcode and the rule stay the same.
*/
var COLLECT_TEXT = {
	crystal: "взяти",
	wood: "взяти",
	apple: "взяти",
	key: "взяти",
	fish: "взяти",
	campfire: "розпалити",
	carrot: "взяти",
	egg: "взяти",
	meat: "взяти",
	gold: "взяти"
};
/** Item kinds by name, as the drop-down of «тут ‹…›?» shows them. */
var ITEM_NAMES = {
	crystal: "золото",
	wood: "дрова",
	apple: "гриб",
	fish: "м'ясо",
	key: "стріла",
	campfire: "вогнище",
	carrot: "гарбуз",
	egg: "ягня",
	meat: "м'ясо",
	gold: "злиток"
};
var ITEM_KINDS = Object.keys(ITEM_NAMES);
/** Whether a value of a program is an item kind. */
var isItemKind = (value) => typeof value === "string" && ITEM_KINDS.includes(value);
/** The kind a «тут ‹…›?» block holds in its field; a crystal when the field is damaged. */
var itemOfField = (field) => Array.isArray(field) && isItemKind(field[0]) ? field[0] : "crystal";
/**
* The choices of «тут ‹…›?» on a level: the kinds that lie on its map (`itemsAt`, then `item`), every kind when
* the level names none.
*/
var itemMenu = (scene) => {
	const kinds = /* @__PURE__ */ new Set([...(scene?.itemsAt ?? []).map((i) => i.item), ...scene?.item === void 0 ? [] : [scene.item]]);
	return kinds.size === 0 ? ITEM_KINDS : ITEM_KINDS.filter((k) => kinds.has(k));
};
/** The words of the «взяти» block on a level with these items. */
var collectText = (scene) => COLLECT_TEXT[scene?.item ?? "crystal"];
/** The words of a hero block on a level: «взяти» follows the level's items. */
var heroBlockText = (name, scene) => name === "collect" ? collectText(scene) : HERO_BLOCKS.find((b) => b.name === name)?.text ?? name;
var HERO_NAMES = new Set(HERO_BLOCKS.map((b) => b.name));
var SCRATCH_OPCODES = {
	repeat: "control_repeat",
	forever: "control_forever",
	repeatUntil: "control_repeat_until",
	if: "control_if",
	ifElse: "control_if_else",
	not: "operator_not",
	and: "operator_and",
	or: "operator_or",
	gt: "operator_gt",
	lt: "operator_lt",
	equals: "operator_equals"
};
var COMPARISON_OPCODES = {
	">": "operator_gt",
	"<": "operator_lt",
	"=": "operator_equals"
};
var comparisonOfOpcode = (opcode) => Object.keys(COMPARISON_OPCODES).find((c) => COMPARISON_OPCODES[c] === opcode);
var START_OPCODE = "event_whenflagclicked";
/** The one variable of the game. Its id is fixed, so the editor, the project and the judge agree on it. */
var COUNTER_ID = "eb-counter";
var COUNTER_NAME = "лічильник";
var SET_OPCODE = "data_setvariableto";
var CHANGE_OPCODE = "data_changevariableby";
var VARIABLE_OPCODE = "data_variable";
var DEFINITION_OPCODE = "procedures_definition";
var PROTOTYPE_OPCODE = "procedures_prototype";
var CALL_OPCODE = "procedures_call";
var DEFAULT_PROCEDURE = "мій блок";
/** A number parameter of a custom block, as the reporter inside its «визначити». */
var ARGUMENT_OPCODE = "argument_reporter_string_number";
/** Shadow blocks that hold the number in «повторити 10», and the text in «задати лічильник 0». */
var NUMBER_SHADOWS = /* @__PURE__ */ new Set([
	"math_whole_number",
	"math_positive_number",
	"math_number",
	"text"
]);
/** Blocks a palette name brings. Most names are one block; the counter and the custom block are several. */
var opcodesOf = (name) => {
	if (name === "counter" || name === "variables") return [
		SET_OPCODE,
		CHANGE_OPCODE,
		VARIABLE_OPCODE
	];
	if (name === "procedure") return [
		DEFINITION_OPCODE,
		PROTOTYPE_OPCODE,
		CALL_OPCODE
	];
	if (name === "myBlocks") return [
		DEFINITION_OPCODE,
		PROTOTYPE_OPCODE,
		CALL_OPCODE,
		ARGUMENT_OPCODE
	];
	return [HERO_NAMES.has(name) ? `${HERO_EXTENSION_ID}_${name}` : SCRATCH_OPCODES[name]];
};
/** The block of a palette name. For the counter it is «змінити», for the custom block the call. */
var opcodeOf = (name) => {
	if (name === "counter" || name === "variables") return CHANGE_OPCODE;
	if (name === "procedure" || name === "myBlocks") return CALL_OPCODE;
	return opcodesOf(name)[0] ?? "";
};
/** Opcodes a program for this palette may contain: the palette, the start hat and number shadows. */
var allowedOpcodes = (palette) => /* @__PURE__ */ new Set([
	START_OPCODE,
	...NUMBER_SHADOWS,
	...palette.flatMap(opcodesOf)
]);
var isNumberShadow = (opcode) => NUMBER_SHADOWS.has(opcode);
/** The name of the custom block on this level. */
var procedureName = (level) => level.procedure?.trim() || "мій блок";
/** The words of a custom block without its parameter slots: «пройти %s» is «пройти». */
var procedureTitle = (proccode) => proccode.replace(/%[snb]/g, " ").replace(/\s+/g, " ").trim();
// src/core/python/api.ts
/** The method of «скільки ‹…› у коморі». */
var STOCK_METHOD = "stock";
var STOCK_KINDS_TEXT = STOCK_KINDS.map((k) => `"${k}" (${STOCK_NAMES[k] ?? k})`).join(", ");
/** The method of «тут ‹…›?». */
var ITEM_METHOD = "item_is";
var PYTHON_METHODS = [
	{
		name: "move",
		signature: "move()",
		doc: "Крок уперед. hero.move(3) робить три кроки.",
		block: "move",
		action: "move"
	},
	{
		name: "turn_left",
		signature: "turn_left()",
		doc: "Поворот ліворуч.",
		block: "turnLeft",
		action: "turnLeft"
	},
	{
		name: "turn_right",
		signature: "turn_right()",
		doc: "Поворот праворуч.",
		block: "turnRight",
		action: "turnRight"
	},
	{
		name: "collect",
		signature: "collect()",
		doc: "Взяти те, що лежить тут: на інших рівнях — розпалити вогнище.",
		block: "collect",
		action: "collect"
	},
	{
		name: "attack",
		signature: "attack()",
		doc: "Вдарити ворога попереду.",
		block: "attack",
		action: "attack"
	},
	{
		name: "store",
		signature: "store()",
		doc: "Віднести на склад усе, що несеш: герой має стояти на складі.",
		block: "store",
		action: "store"
	},
	{
		name: "wait",
		signature: "wait()",
		doc: "Зачекати один хід: герой стоїть, а вороги ходять.",
		block: "wait",
		action: "wait"
	},
	{
		name: "pull",
		signature: "pull()",
		doc: "Потягнути важіль під героєм: увімкнути або вимкнути. Ворота відчиняються, коли всі важелі увімкнено.",
		block: "pull",
		action: "pull"
	},
	{
		name: "sow",
		signature: "sow()",
		doc: "Посіяти на порожній грядці під героєм. Урожай достигне за кілька ходів.",
		block: "sow",
		action: "sow"
	},
	{
		name: "feed",
		signature: "feed()",
		doc: "Нагодувати вівць гарбузом, який несеш: герой стоїть на годівниці. М'ясо буде там за кілька ходів.",
		block: "feed",
		action: "feed"
	},
	{
		name: "chop",
		signature: "chop()",
		doc: "Рубати сокирою: взяти колоду з дерева під героєм. Дерево відросте вдвічі швидше, ніж після collect().",
		block: "chop",
		action: "chop"
	},
	{
		name: "water",
		signature: "water()",
		doc: "Полити грядку під героєм, де росте гарбуз: він достигне вдвічі швидше.",
		block: "water",
		action: "water"
	},
	{
		name: "wall_ahead",
		signature: "wall_ahead()",
		doc: "True, якщо попереду стіна.",
		block: "wallAhead",
		sensor: "wallAhead"
	},
	{
		name: "item_here",
		signature: "item_here()",
		doc: "True, якщо тут щось лежить.",
		block: "onCrystal",
		sensor: "onCrystal"
	},
	{
		name: "at_finish",
		signature: "at_finish()",
		doc: "True, якщо герой дійшов до мети.",
		block: "atFinish",
		sensor: "atFinish"
	},
	{
		name: "enemy_ahead",
		signature: "enemy_ahead()",
		doc: "True, якщо попереду ворог.",
		block: "enemyAhead",
		sensor: "enemyAhead"
	},
	{
		name: "trap_ahead",
		signature: "trap_ahead()",
		doc: "True, якщо попереду пастка.",
		block: "trapAhead",
		sensor: "trapAhead"
	},
	{
		name: "hands_full",
		signature: "hands_full()",
		doc: "True, якщо руки повні й більше не взяти.",
		block: "handsFull",
		sensor: "handsFull"
	},
	{
		name: "at_storehouse",
		signature: "at_storehouse()",
		doc: "True, якщо герой стоїть на складі.",
		block: "atStorehouse",
		sensor: "atStorehouse"
	},
	{
		name: "on_lever",
		signature: "on_lever()",
		doc: "True, якщо герой стоїть на важелі.",
		block: "onLever",
		sensor: "onLever"
	},
	{
		name: "lever_on",
		signature: "lever_on()",
		doc: "True, якщо важіль під героєм увімкнено.",
		block: "leverOn",
		sensor: "leverOn"
	},
	{
		name: "bed_empty",
		signature: "bed_empty()",
		doc: "True, якщо герой стоїть на грядці, де нічого не росте й не лежить.",
		block: "bedEmpty",
		sensor: "bedEmpty"
	},
	{
		name: "sheep_hungry",
		signature: "sheep_hungry()",
		doc: "True, якщо герой на годівниці, а вівці не їдять і м'яса там немає.",
		block: "sheepHungry",
		sensor: "sheepHungry"
	},
	{
		name: "wood_ahead",
		signature: "wood_ahead()",
		doc: "True, якщо попереду дерево з колодою.",
		block: "woodAhead",
		sensor: "woodAhead"
	},
	{
		name: "ripe_ahead",
		signature: "ripe_ahead()",
		doc: "True, якщо попереду грядка зі стиглим гарбузом.",
		block: "ripeAhead",
		sensor: "ripeAhead"
	},
	{
		name: "build",
		signature: "build()",
		doc: "Будувати: стоячи на будмайданчику, додати одну частину будівлі. Її ціна береться з комори.",
		block: "build",
		action: "build"
	},
	{
		name: "at_site",
		signature: "at_site()",
		doc: "True, якщо герой стоїть на будмайданчику.",
		block: "atSite",
		sensor: "atSite"
	},
	{
		name: "item_ahead",
		signature: "item_ahead()",
		doc: "True, якщо в підзорну трубу видно річ: на одній із трьох клітинок попереду, до стіни.",
		block: "itemAhead",
		sensor: "itemAhead"
	},
	{
		name: "item_is",
		signature: "item_is(\"carrot\")",
		doc: `True, якщо тут лежить саме це: ${Object.keys(ITEM_NAMES).map((k) => `"${k}" (${ITEM_NAMES[k]})`).join(", ")}.`,
		block: "itemIs",
		probesItem: true
	},
	{
		name: STOCK_METHOD,
		signature: "stock(\"wood\")",
		doc: `Число: скільки цього лежить у коморі зараз, разом із принесеним сьогодні: ${STOCK_KINDS_TEXT}.`,
		block: "stock",
		countsStock: true
	}
];
/** The methods a level opens, in palette order. */
var pythonMethodsOf = (blocks) => PYTHON_METHODS.filter((m) => blocks.includes(m.block));
/** The name the hero has in a program. */
var HERO_NAME = "hero";
// src/core/python/errors.ts
/**
* A mistake in a student's Python program, with the line it is on. Every message is in Ukrainian and says what to
* change, not only what is wrong: the students are 9 to 12 years old.
*/
var PyError = class extends Error {
	line;
	constructor(message, line) {
		super(message);
		this.line = line;
		this.name = "PyError";
	}
};
/** Edit distance, a swap of two neighbouring letters counted as one edit: to suggest the name a student meant. */
var distance = (a, b) => {
	const rows = [Array.from({ length: b.length + 1 }, (_, j) => j)];
	for (let i = 1; i <= a.length; i++) {
		const row = [i];
		for (let j = 1; j <= b.length; j++) {
			const up = rows[i - 1] ?? [];
			let d = Math.min((up[j] ?? 0) + 1, (row[j - 1] ?? 0) + 1, (up[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1));
			if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, (rows[i - 2]?.[j - 2] ?? 0) + 1);
			row[j] = d;
		}
		rows.push(row);
	}
	return rows[a.length]?.[b.length] ?? 0;
};
/** The closest known name, when it is close enough to be a typo; the same name in other letter case first. */
var closest = (name, known) => {
	let best = null;
	let bestDistance = 1e400;
	for (const candidate of known) {
		if (candidate.toLowerCase() === name.toLowerCase()) return candidate;
		const d = distance(name, candidate);
		if (d < bestDistance) {
			best = candidate;
			bestDistance = d;
		}
	}
	return best !== null && bestDistance <= Math.max(1, Math.floor(name.length / 3)) ? best : null;
};
// src/core/python/values.ts
/** The methods of a text a course needs: `"Привіт".upper()`. */
var TEXT_METHODS = [
	"upper",
	"lower",
	"strip"
];
/** Items one list or text may hold, so a program cannot fill the memory. */
var MAX_ITEMS = 1e4;
var list = (items) => ({
	type: "list",
	items
});
var isList = (v) => typeof v === "object" && v !== null && v.type === "list";
var isCallable = (v) => typeof v === "object" && v !== null && v.type !== "list" && v.type !== "hero" && v.type !== "tool";
/** Built-in functions that are types in Python: `type(5)` gives `int`, and it prints as `<class 'int'>`. */
var TYPE_NAMES = /* @__PURE__ */ new Set([
	"int",
	"float",
	"str",
	"bool",
	"list",
	"NoneType",
	"function"
]);
/** The Python type of a value, as `type()` names it. A whole number is an `int`, any other number a `float`. */
var pythonType = (v) => {
	if (v === null) return "NoneType";
	if (typeof v === "boolean") return "bool";
	if (typeof v === "number") return Number.isInteger(v) ? "int" : "float";
	if (typeof v === "string") return "str";
	if (v.type === "list") return "list";
	if (v.type === "hero") return "Hero";
	if (v.type === "tool") return v.name;
	if (v.type === "builtin" && TYPE_NAMES.has(v.name)) return "type";
	return v.type === "function" ? "function" : "method";
};
/** What a value is, in the words of the messages. */
var typeName = (v) => {
	if (v === null) return "None";
	if (typeof v === "boolean") return "True/False";
	if (typeof v === "number") return "число";
	if (typeof v === "string") return "текст";
	if (v.type === "list") return "список";
	if (v.type === "hero") return "герой";
	if (v.type === "tool") return "річ";
	return "функція";
};
var truthy = (v) => {
	if (v === null) return false;
	if (typeof v === "boolean") return v;
	if (typeof v === "number") return v !== 0;
	if (typeof v === "string") return v.length > 0;
	if (v.type === "list") return v.items.length > 0;
	return true;
};
var formatNumber = (n) => {
	if (Number.isNaN(n)) return "nan";
	if (!Number.isFinite(n)) return n > 0 ? "inf" : "-inf";
	return String(n);
};
/** `str(v)`, as `print` shows it. */
var str = (v) => typeof v === "string" ? v : repr(v);
/** `repr(v)`: a text in quotes, as it shows inside a list. */
var repr = (v) => {
	if (v === null) return "None";
	if (typeof v === "boolean") return v ? "True" : "False";
	if (typeof v === "number") return formatNumber(v);
	if (typeof v === "string") return `'${v.replaceAll("\\", "\\\\").replaceAll("'", "\\'")}'`;
	switch (v.type) {
		case "list": return `[${v.items.map(repr).join(", ")}]`;
		case "function": return `<функція ${v.def.name}>`;
		case "builtin": return TYPE_NAMES.has(v.name) ? `<class '${v.name}'>` : `<функція ${v.name}>`;
		case "hero": return "hero";
		case "tool": return v.name;
		case "toolMethod": return `<метод ${v.tool}.${v.name}>`;
		case "heroMethod": return `<метод hero.${v.method.name}>`;
		case "listMethod": return `<метод ${v.name}>`;
		case "textMethod": return `<метод ${v.name}>`;
	}
};
/** A number for arithmetic: True and False count as 1 and 0, as in Python. */
var asNumber = (v) => typeof v === "number" ? v : typeof v === "boolean" ? v ? 1 : 0 : null;
/** A text that holds a whole number, like the answer of `input()`: "3" or " 12 ". */
var isNumberText = (v) => typeof v === "string" && /^\s*[-+]?\d+\s*$/.test(v);
var toInt = (v, what, line) => {
	const n = asNumber(v);
	if (n !== null && Number.isInteger(n)) return n;
	const hint = isNumberText(v) ? `: у лапках це текст, а число з нього робить int(…), наприклад int(${repr(v)})` : "";
	throw new PyError(`${what} має бути цілим числом, а тут ${typeName(v)} ${repr(v)}${hint}`, line);
};
var OP_WORDS = {
	"+": "додати",
	"-": "відняти",
	"*": "помножити",
	"/": "поділити",
	"//": "поділити",
	"%": "взяти остачу",
	"**": "піднести до степеня"
};
/** True when a list or text of this length is allowed; a longer one stops the program. */
var limited = (length, line) => {
	if (length > 1e4) throw new PyError(`Забагато елементів: більше ніж ${MAX_ITEMS}`, line);
	return true;
};
var repeatTimes = (n, length, line) => {
	limited(Math.max(0, n) * length, line);
	return Math.max(0, n);
};
var binary = (op, a, b, line) => {
	const x = asNumber(a);
	const y = asNumber(b);
	if (x !== null && y !== null) return arithmetic(op, x, y, line);
	if (op === "+" && typeof a === "string" && typeof b === "string") return limited(a.length + b.length, line) && a + b;
	if (op === "+" && isList(a) && isList(b)) return limited(a.items.length + b.items.length, line) && list([...a.items, ...b.items]);
	if (op === "*") {
		const [seq, times] = x === null ? [a, y] : [b, x];
		if (typeof seq === "string" && times !== null && Number.isInteger(times)) return seq.repeat(repeatTimes(times, seq.length, line));
		if (isList(seq) && times !== null && Number.isInteger(times)) {
			const n = repeatTimes(times, seq.items.length, line);
			return list(Array.from({ length: n }, () => seq.items).flat());
		}
	}
	const textNumber = isNumberText(a) ? a : isNumberText(b) ? b : null;
	const hint = textNumber !== null && (asNumber(a) !== null || asNumber(b) !== null) ? `: ${repr(textNumber)} у лапках — це текст. Щоб рахувати, зроби з нього число: int(${repr(textNumber)}). Щоб склеїти текст, число перетворює str(…)` : op === "+" && (typeof a === "string" || typeof b === "string") ? ": число в текст перетворює str(…)" : "";
	throw new PyError(`Не можна ${OP_WORDS[op]} ${typeName(a)} і ${typeName(b)}${hint}`, line);
};
var arithmetic = (op, x, y, line) => {
	if ((op === "/" || op === "//" || op === "%") && y === 0) throw new PyError("Ділити на нуль не можна", line);
	switch (op) {
		case "+": return x + y;
		case "-": return x - y;
		case "*": return x * y;
		case "/": return x / y;
		case "//": return Math.floor(x / y);
		case "%": return x - y * Math.floor(x / y);
		case "**": return x ** y;
	}
};
var equal = (a, b) => {
	const x = asNumber(a);
	const y = asNumber(b);
	if (x !== null && y !== null) return x === y;
	if (isList(a) && isList(b)) return a.items.length === b.items.length && a.items.every((item, i) => equal(item, b.items[i] ?? null));
	return a === b;
};
var order = (a, b, line) => {
	const x = asNumber(a);
	const y = asNumber(b);
	if (x !== null && y !== null) return x - y;
	if (typeof a === "string" && typeof b === "string") return a < b ? -1 : a > b ? 1 : 0;
	throw new PyError(`Не можна порівняти ${typeName(a)} і ${typeName(b)}`, line);
};
var contains = (container, item, line) => {
	if (typeof container === "string") {
		if (typeof item !== "string") throw new PyError(`У тексті можна шукати тільки текст, а не ${typeName(item)}`, line);
		return container.includes(item);
	}
	if (isList(container)) return container.items.some((x) => equal(x, item));
	throw new PyError(`«in» працює зі списком або текстом, а тут ${typeName(container)}`, line);
};
var compare = (op, a, b, line) => {
	switch (op) {
		case "==": return equal(a, b);
		case "!=": return !equal(a, b);
		case "<": return order(a, b, line) < 0;
		case ">": return order(a, b, line) > 0;
		case "<=": return order(a, b, line) <= 0;
		case ">=": return order(a, b, line) >= 0;
		case "in": return contains(b, a, line);
		case "not in": return !contains(b, a, line);
	}
};
// src/core/python/boxes.ts
var kindOf = (v) => {
	const type = pythonType(v);
	return type === "int" || type === "float" || type === "str" || type === "bool" || type === "list" ? type : null;
};
/** The boxes of a program now: its variables that hold data, in the order they were made. The hero is not a box. */
var boxesOf = (globals) => [...globals].flatMap(([name, v]) => {
	const kind = kindOf(v);
	if (kind === null || name.startsWith("_")) return [];
	return [{
		name,
		value: typeof v === "string" ? `"${v}"` : isList(v) || typeof v !== "object" ? repr(v) : "",
		kind
	}];
});
/**
* «Змінні» of a block program: its one variable, «лічильник», as Scratch keeps it (`Frame.counter`). A number is a
* whole number or a number with a dot; anything else the student typed into «задати лічильник» is words.
*/
var counterBoxes = (counter) => counter === void 0 ? [] : blockBoxes([{
	name: COUNTER_NAME,
	value: counter
}]);
/** «Змінні» of a block program: each variable as a box, a number as a number and anything else as words. */
var blockBoxes = (variables) => variables.map(({ name, value }) => {
	const text = String(value);
	if (/^-?\d+$/.test(text)) return {
		name,
		value: text,
		kind: "int"
	};
	if (/^-?\d*\.\d+$/.test(text)) return {
		name,
		value: text,
		kind: "float"
	};
	return {
		name,
		value: `"${text}"`,
		kind: "str"
	};
});
// src/core/python/builtins.ts
var arity = (name, args, min, max, line) => {
	if (args.length >= min && args.length <= max) return;
	throw new PyError(`${name}() приймає ${min === max ? `${min}` : `від ${min} до ${max}`} значень у дужках, а тут ${args.length}`, line);
};
var range = (args, line) => {
	arity("range", args, 1, 3, line);
	const numbers = args.map((a) => toInt(a, "Число в range()", line));
	const [start, stop, step] = numbers.length === 1 ? [
		0,
		numbers[0] ?? 0,
		1
	] : [
		numbers[0] ?? 0,
		numbers[1] ?? 0,
		numbers[2] ?? 1
	];
	if (step === 0) throw new PyError("Крок у range() не може бути нулем", line);
	const count = Math.max(0, Math.ceil((stop - start) / step));
	if (count > 1e4) throw new PyError(`range() задовгий: більше ніж ${MAX_ITEMS} чисел`, line);
	return list(Array.from({ length: count }, (_, i) => start + i * step));
};
var len = (args, line) => {
	arity("len", args, 1, 1, line);
	const [v] = args;
	if (typeof v === "string") return v.length;
	if (v !== void 0 && isList(v)) return v.items.length;
	throw new PyError(`len() рахує довжину списку або тексту, а тут ${typeName(v ?? null)}`, line);
};
/** The values `min`, `max` and `sum` look at: one list, or the values in the brackets. */
var valuesOf = (name, args, line) => {
	const [first] = args;
	const values = args.length === 1 && first !== void 0 && isList(first) ? first.items : args;
	if (values.length === 0) throw new PyError(`${name}() потрібне хоча б одне значення`, line);
	return values;
};
var number = (name, v, line) => {
	if (typeof v === "number") return v;
	if (typeof v === "boolean") return v ? 1 : 0;
	throw new PyError(`${name}() працює з числами, а тут ${typeName(v)} ${repr(v)}`, line);
};
var extreme = (name) => (args, line) => valuesOf(name, args, line).map((v) => number(name, v, line)).reduce((a, b) => name === "min" ? Math.min(a, b) : Math.max(a, b));
var toIntValue = (args, line) => {
	arity("int", args, 1, 1, line);
	const [v] = args;
	if (typeof v === "string") {
		const n = Number(v.trim());
		if (v.trim() === "" || !Number.isInteger(n)) {
			const hint = Number.isNaN(n) ? "" : ": це дробове число, його робить float(…)";
			throw new PyError(`int() не може зробити ціле число з тексту ${repr(v)}${hint}`, line);
		}
		return n;
	}
	return Math.trunc(number("int", v ?? null, line));
};
var toFloatValue = (args, line) => {
	arity("float", args, 1, 1, line);
	const [v] = args;
	if (typeof v === "string") {
		const n = Number(v.trim());
		if (v.trim() === "" || Number.isNaN(n)) throw new PyError(`float() не може зробити число з тексту ${repr(v)}`, line);
		return n;
	}
	return number("float", v ?? null, line);
};
/** A type with no function of its own in the course, such as `list`: `type([])` gives it, but it cannot be called. */
var bareType = (name) => ({
	type: "builtin",
	name,
	call: (_args, line) => {
		throw new PyError(`${name}() у цьому курсі не викликають: це лише назва типу`, line);
	}
});
var makeBuiltins = ({ print, input }) => {
	const types = /* @__PURE__ */ new Map();
	const typeOf = (args, line) => {
		arity("type", args, 1, 1, line);
		const name = pythonType(args[0] ?? null);
		return builtins.get(name) ?? types.get(name) ?? types.set(name, bareType(name)).get(name) ?? null;
	};
	const entries = [
		["range", range],
		["len", len],
		["print", (args) => {
			print(args.map(str).join(" "));
			return null;
		}],
		["abs", (args, line) => {
			arity("abs", args, 1, 1, line);
			return Math.abs(number("abs", args[0] ?? null, line));
		}],
		["min", extreme("min")],
		["max", extreme("max")],
		["sum", (args, line) => valuesOf("sum", args, line).reduce((a, v) => a + number("sum", v, line), 0)],
		["str", (args, line) => {
			arity("str", args, 1, 1, line);
			return str(args[0] ?? null);
		}],
		["input", (args, line) => {
			arity("input", args, 0, 1, line);
			const prompt = args.length === 0 ? "" : str(args[0] ?? null);
			const answer = input(prompt, line);
			print(`${prompt}${answer}`);
			return answer;
		}],
		["type", typeOf],
		["int", toIntValue],
		["float", toFloatValue],
		["bool", (args, line) => {
			arity("bool", args, 1, 1, line);
			return truthy(args[0] ?? null);
		}]
	];
	const builtins = new Map(entries.map(([name, call]) => [name, {
		type: "builtin",
		name,
		call
	}]));
	return builtins;
};
// src/core/python/lexer.ts
var KEYWORDS = /* @__PURE__ */ new Set([
	"if",
	"elif",
	"else",
	"while",
	"for",
	"in",
	"def",
	"return",
	"pass",
	"break",
	"continue",
	"and",
	"or",
	"not",
	"True",
	"False",
	"None",
	"global"
]);
/** Python words this course does not use yet. A program with them gets a clear message, not a strange error. */
var UNSUPPORTED = /* @__PURE__ */ new Set([
	"class",
	"import",
	"from",
	"try",
	"except",
	"finally",
	"raise",
	"lambda",
	"with",
	"as",
	"yield",
	"async",
	"await",
	"del",
	"assert",
	"nonlocal",
	"is"
]);
/** Longest first, so `//=` is not read as `//` and `=`. */
var OPERATORS = [
	"//=",
	"**",
	"//",
	"==",
	"!=",
	"<=",
	">=",
	"+=",
	"-=",
	"*=",
	"/=",
	"%=",
	"->",
	"+",
	"-",
	"*",
	"/",
	"%",
	"<",
	">",
	"=",
	"(",
	")",
	"[",
	"]",
	",",
	":",
	".",
	";"
];
var OPENING = {
	"(": ")",
	"[": "]"
};
var CLOSING = /* @__PURE__ */ new Set([")", "]"]);
var NAME_START = /[\p{L}_]/u;
var NAME_PART = /[\p{L}\p{N}_]/u;
var DIGIT = /[0-9]/;
/** A program longer than this is refused before it runs. */
var MAX_SOURCE_LENGTH = 2e4;
var ESCAPES = {
	n: "\n",
	t: "	",
	"\\": "\\",
	"'": "'",
	"\"": "\""
};
var indentOf = (text) => {
	let width = 0;
	for (const ch of text) if (ch === " ") width++;
	else if (ch === "	") width += 4;
	else break;
	return width;
};
var tokenize = (source) => {
	if (source.length > 2e4) throw new PyError(`Програма задовга: більше ніж ${MAX_SOURCE_LENGTH} знаків`, 1);
	const tokens = [];
	const indents = [0];
	const brackets = [];
	const lines = source.replace(/\r\n?/g, "\n").split("\n");
	lines.forEach((text, index) => {
		const line = index + 1;
		const body = text.trimStart();
		if (brackets.length === 0) {
			if (body === "" || body.startsWith("#")) return;
			indentLine(tokens, indents, indentOf(text), line);
		}
		scanLine(text, text.length - body.length, line, tokens, brackets);
		if (brackets.length === 0 && tokens.at(-1)?.kind !== "newline") tokens.push({
			kind: "newline",
			value: "",
			line
		});
	});
	const open = brackets.at(-1);
	if (open !== void 0) throw new PyError(`Дужка «${open.ch}» не закрита: додай «${OPENING[open.ch]}»`, open.line);
	const last = lines.length;
	while (indents.length > 1) {
		indents.pop();
		tokens.push({
			kind: "dedent",
			value: "",
			line: last
		});
	}
	tokens.push({
		kind: "eof",
		value: "",
		line: last
	});
	return tokens;
};
var indentLine = (tokens, indents, width, line) => {
	if (width > (indents.at(-1) ?? 0)) {
		indents.push(width);
		tokens.push({
			kind: "indent",
			value: "",
			line
		});
		return;
	}
	while (width < (indents.at(-1) ?? 0)) {
		indents.pop();
		tokens.push({
			kind: "dedent",
			value: "",
			line
		});
	}
	if (width !== (indents.at(-1) ?? 0)) throw new PyError("Відступ не збігається з жодним рядком вище: вирівняй рядок з початком блоку", line);
};
var scanLine = (text, start, line, tokens, brackets) => {
	let i = start;
	while (i < text.length) {
		const ch = text[i] ?? "";
		if (ch === " " || ch === "	") {
			i++;
			continue;
		}
		if (ch === "#") return;
		if (NAME_START.test(ch)) {
			let end = i + 1;
			while (end < text.length && NAME_PART.test(text[end] ?? "")) end++;
			const word = text.slice(i, end);
			tokens.push({
				kind: KEYWORDS.has(word) ? "keyword" : "name",
				value: word,
				line
			});
			i = end;
			continue;
		}
		if (DIGIT.test(ch) || ch === "." && DIGIT.test(text[i + 1] ?? "")) {
			i = scanNumber(text, i, line, tokens);
			continue;
		}
		if (ch === "'" || ch === "\"") {
			i = scanString(text, i, line, tokens);
			continue;
		}
		const op = OPERATORS.find((o) => text.startsWith(o, i));
		if (op === void 0) throw new PyError(unknownCharacter(ch), line);
		trackBracket(op, line, brackets);
		tokens.push({
			kind: "op",
			value: op,
			line
		});
		i += op.length;
	}
};
var unknownCharacter = (ch) => {
	if (ch === "“" || ch === "”" || ch === "«" || ch === "»") return `Знак «${ch}» Python не знає: для тексту бери прості лапки " або '`;
	if (ch === "{" || ch === "}") return "Фігурні дужки { } тут не потрібні: блок у Python задає відступ";
	return `Знак «${ch}» Python не знає`;
};
var trackBracket = (op, line, brackets) => {
	if (OPENING[op] !== void 0) brackets.push({
		ch: op,
		line
	});
	if (!CLOSING.has(op)) return;
	const open = brackets.pop();
	if (open === void 0) throw new PyError(`Зайва дужка «${op}»: перед нею немає відкритої`, line);
	if (OPENING[open.ch] !== op) throw new PyError(`Дужка «${open.ch}» закривається дужкою «${OPENING[open.ch]}», а не «${op}»`, line);
};
var scanNumber = (text, start, line, tokens) => {
	let end = start;
	while (end < text.length && /[0-9_.]/.test(text[end] ?? "")) end++;
	const raw = text.slice(start, end).replaceAll("_", "");
	if (NAME_START.test(text[end] ?? "")) throw new PyError(`Ім'я не може починатися з цифри: «${text.slice(start, end + 1)}…»`, line);
	if (!/^(\d+\.?\d*|\.\d+)$/.test(raw)) throw new PyError(`Це не число: «${raw}»`, line);
	tokens.push({
		kind: "number",
		value: raw,
		line
	});
	return end;
};
var scanString = (text, start, line, tokens) => {
	const quote = text[start];
	let value = "";
	let i = start + 1;
	while (i < text.length && text[i] !== quote) {
		const ch = text[i] ?? "";
		if (ch === "\\" && i + 1 < text.length) {
			const next = text[i + 1] ?? "";
			value += ESCAPES[next] ?? `\\${next}`;
			i += 2;
			continue;
		}
		value += ch;
		i++;
	}
	if (i >= text.length) throw new PyError(`Текст не закрито: додай ${quote} у кінці`, line);
	tokens.push({
		kind: "string",
		value,
		line
	});
	return i + 1;
};
/** The run stops with no error: the hero is done, or the program ran too long. */
var Halt = class {
	tooLong;
	constructor(tooLong) {
		this.tooLong = tooLong;
	}
};
var BreakSignal = class {};
var ContinueSignal = class {};
var ReturnSignal = class {
	value;
	constructor(value) {
		this.value = value;
	}
};
var HERO = { type: "hero" };
var METHOD_NAMES = PYTHON_METHODS.map((m) => m.name);
/** `"Привіт".upper()`: a text method gives a new text and leaves the old one as it was. */
var textCall = (name, text, args, line) => {
	if (args.length > 0) throw new PyError(`.${name}() нічого не приймає в дужках`, line);
	switch (name) {
		case "upper": return text.toUpperCase();
		case "lower": return text.toLowerCase();
		case "strip": return text.trim();
	}
};
/** Runs a program. It gives the turn away after each action, and stops (`Halt`) when resumed with true. */
var execute = (program, host) => new Interpreter(host).run(program);
var Interpreter = class {
	host;
	steps = 0;
	depth = 0;
	globals = /* @__PURE__ */ new Map([[HERO_NAME, HERO]]);
	builtins;
	scope = null;
	constructor(host) {
		this.host = host;
		this.builtins = makeBuiltins({
			print: host.print,
			input: host.input
		});
	}
	*run(program) {
		try {
			yield* this.block(program);
		} catch (signal) {
			if (signal instanceof BreakSignal || signal instanceof ContinueSignal) throw new PyError("break і continue працюють тільки всередині циклу", 1);
			if (signal instanceof ReturnSignal) throw new PyError("return працює тільки всередині функції", 1);
			throw signal;
		} finally {
			this.host.stopped?.(this.globals);
		}
	}
	tick() {
		if (++this.steps > 2e5) throw new Halt(true);
	}
	*block(body) {
		for (const s of body) yield* this.statement(s);
	}
	*statement(s) {
		this.tick();
		switch (s.k) {
			case "expr": return yield* this.expressionStatement(s.expr);
			case "assign": return yield* this.assign(s.target, yield* this.eval(s.value));
			case "augassign": {
				const old = yield* this.eval(s.target);
				return yield* this.assign(s.target, binary(s.op, old, yield* this.eval(s.value), s.line));
			}
			case "if": return yield* this.block(truthy(yield* this.eval(s.test)) ? s.body : s.orelse);
			case "while": return yield* this.whileLoop(s);
			case "for": return yield* this.forLoop(s);
			case "def": return yield* this.assign({
				k: "name",
				id: s.name,
				line: s.line
			}, {
				type: "function",
				def: s
			});
			case "return":
				if (this.scope === null) throw new PyError("return працює тільки всередині функції", s.line);
				throw new ReturnSignal(s.value === null ? null : yield* this.eval(s.value));
			case "break": throw new BreakSignal();
			case "continue": throw new ContinueSignal();
			case "global":
				if (this.scope === null) throw new PyError("global пишуть тільки всередині функції", s.line);
				return;
			case "pass": return;
		}
	}
	*expressionStatement(expr) {
		const value = yield* this.eval(expr);
		if (expr.k !== "call" && isCallable(value)) {
			const shown = expr.k === "attribute" ? `${expr.object.k === "name" ? expr.object.id : HERO_NAME}.${expr.name}` : expr.k === "name" ? expr.id : "функцію";
			throw new PyError(`Щоб виконати ${shown}, додай дужки: ${shown}()`, expr.line);
		}
	}
	/** Runs a loop body. False when the loop must stop (`break`). */
	*loopBody(body) {
		try {
			yield* this.block(body);
		} catch (signal) {
			if (signal instanceof BreakSignal) return false;
			if (!(signal instanceof ContinueSignal)) throw signal;
		}
		return true;
	}
	*whileLoop(s) {
		while (truthy(yield* this.eval(s.test))) {
			this.tick();
			if (!(yield* this.loopBody(s.body))) return;
		}
	}
	*forLoop(s) {
		const iterable = yield* this.eval(s.iter);
		const items = typeof iterable === "string" ? [...iterable] : isList(iterable) ? [...iterable.items] : null;
		if (items === null) throw new PyError(`for проходить по списку, тексту чи range(…), а тут ${typeName(iterable)}: може, range(${repr(iterable)})?`, s.line);
		for (const item of items) {
			this.tick();
			yield* this.assign({
				k: "name",
				id: s.target,
				line: s.line
			}, item);
			if (!(yield* this.loopBody(s.body))) return;
		}
	}
	*assign(target, value) {
		if (target.k === "index") {
			const [items, index] = yield* this.item(target);
			items.items[index] = value;
			return;
		}
		if (target.id === "hero") throw new PyError(`Ім'я ${HERO_NAME} зайняте героєм: візьми для змінної інше`, target.line);
		if (this.scope !== null && this.scope.own.has(target.id)) this.scope.vars.set(target.id, value);
		else this.globals.set(target.id, value);
	}
	*eval(e) {
		this.tick();
		switch (e.k) {
			case "number":
			case "string":
			case "constant": return e.value;
			case "name": return this.lookup(e.id, e.line);
			case "list": return list(yield* this.all(e.items));
			case "attribute": return this.attribute(yield* this.eval(e.object), e.name, e.line);
			case "index": {
				const [items, index] = yield* this.item(e);
				return items.items[index] ?? null;
			}
			case "call": {
				const fn = yield* this.eval(e.fn);
				return yield* this.call(fn, yield* this.all(e.args), e.line);
			}
			case "unary": return this.unary(e.op, yield* this.eval(e.arg), e.line);
			case "binary": {
				const left = yield* this.eval(e.left);
				return binary(e.op, left, yield* this.eval(e.right), e.line);
			}
			case "bool": {
				const left = yield* this.eval(e.left);
				return (e.op === "and" ? truthy(left) : !truthy(left)) ? yield* this.eval(e.right) : left;
			}
			case "compare": return yield* this.chain(e);
		}
	}
	/** The values of expressions, left to right. */
	*all(es) {
		const values = [];
		for (const x of es) values.push(yield* this.eval(x));
		return values;
	}
	unary(op, v, line) {
		if (op === "not") return !truthy(v);
		if (typeof v !== "number" && typeof v !== "boolean") throw new PyError(`Знак «${op}» ставлять перед числом, а тут ${typeName(v)}`, line);
		return op === "-" ? -Number(v) : Number(v);
	}
	*chain(e) {
		let left = yield* this.eval(e.operands[0]);
		for (let i = 0; i < e.ops.length; i++) {
			const right = yield* this.eval(e.operands[i + 1]);
			if (!compare(e.ops[i] ?? "==", left, right, e.line)) return false;
			left = right;
		}
		return true;
	}
	/** The list and the index of `x[i]`; a negative index counts from the end, as in Python. */
	*item(e) {
		const container = yield* this.eval(e.object);
		if (!isList(container)) throw new PyError(`Квадратні дужки [ ] беруть елемент списку, а тут ${typeName(container)}`, e.line);
		const raw = toInt(yield* this.eval(e.index), "Номер елемента", e.line);
		const index = raw < 0 ? container.items.length + raw : raw;
		if (index < 0 || index >= container.items.length) throw new PyError(`У списку немає елемента з номером ${raw}: номери від 0 до ${container.items.length - 1}`, e.line);
		return [container, index];
	}
	lookup(name, line) {
		const scope = this.scope;
		if (scope !== null && scope.own.has(name)) {
			const value = scope.vars.get(name);
			if (value === void 0) throw new PyError(`Змінна «${name}» у функції ще не має значення: задай його вище або напиши global ${name}`, line);
			return value;
		}
		const value = this.globals.get(name) ?? this.builtins.get(name);
		if (value !== void 0) return value;
		if (this.methodsOf(name) !== null) return {
			type: "tool",
			name
		};
		throw new PyError(this.unknownName(name), line);
	}
	/** The methods of a thing of the place, or null when there is no such thing. */
	methodsOf(tool) {
		const { tools } = this.host;
		return tools !== void 0 && Object.hasOwn(tools, tool) ? tools[tool] ?? null : null;
	}
	toolMethod(tool, name, line) {
		const methods = this.methodsOf(tool) ?? [];
		if (methods.includes(name)) return {
			type: "toolMethod",
			tool,
			name
		};
		const guess = closest(name, methods);
		throw new PyError(`${tool} не вміє .${name}()${guess === null ? `. Можна: ${methods.map((m) => `${tool}.${m}()`).join(", ")}` : `: може, ${tool}.${guess}()?`}`, line);
	}
	unknownName(name) {
		const lower = name.toLowerCase();
		if (lower === "true" || lower === "false" || lower === "none") return `Пиши ${lower[0]?.toUpperCase()}${lower.slice(1)} з великої літери`;
		if (KEYWORDS.has(lower)) return `Python розрізняє великі й малі літери: пиши «${lower}»`;
		const known = [
			...this.globals.keys(),
			...this.scope?.vars.keys() ?? [],
			...this.builtins.keys(),
			...Object.keys(this.host.tools ?? {})
		];
		if (/[а-яіїєґ]/i.test(name)) return `Python не знає імені «${name}». Якщо це слова, візьми їх у лапки: "${name}"`;
		const guess = closest(name, known);
		return `Python не знає імені «${name}»: ${guess === null ? "задай її значення вище, перш ніж брати" : `може, ${guess}?`}`;
	}
	attribute(object, name, line) {
		if (isList(object) && (name === "append" || name === "pop")) return {
			type: "listMethod",
			name,
			list: object
		};
		if (typeof object === "string") {
			if (TEXT_METHODS.includes(name)) return {
				type: "textMethod",
				name,
				text: object
			};
			const guess = closest(name, TEXT_METHODS);
			throw new PyError(`У тексту немає методу .${name}()${guess === null ? `. Можна: ${TEXT_METHODS.map((m) => `.${m}()`).join(", ")}` : `: може, .${guess}()?`}`, line);
		}
		if (typeof object === "object" && object !== null && object.type === "tool") return this.toolMethod(object.name, name, line);
		if (typeof object !== "object" || object === null || object.type !== "hero") throw new PyError(`У значення типу «${typeName(object)}» немає «.${name}»`, line);
		const method = PYTHON_METHODS.find((m) => m.name === name);
		if (method === void 0) {
			const guess = closest(name, METHOD_NAMES);
			throw new PyError(`Герой не вміє ${HERO_NAME}.${name}()${guess === null ? "" : `: може, ${HERO_NAME}.${guess}()?`}`, line);
		}
		if (!this.host.allows(method)) throw new PyError(`На цьому рівні ${HERO_NAME}.${name}() ще не відкрито`, line);
		return {
			type: "heroMethod",
			method
		};
	}
	*call(fn, args, line) {
		if (typeof fn !== "object" || fn === null || fn.type === "list" || fn.type === "hero" || fn.type === "tool") throw new PyError(`${repr(fn)} — це ${typeName(fn)}, а не функція: дужки () після нього зайві`, line);
		switch (fn.type) {
			case "builtin": return fn.call(args, line);
			case "function": return yield* this.callFunction(fn, args, line);
			case "heroMethod": return yield* this.heroCall(fn.method, args, line);
			case "listMethod": return this.listCall(fn.name, fn.list, args, line);
			case "textMethod": return textCall(fn.name, fn.text, args, line);
			case "toolMethod": return this.host.tool?.({
				tool: fn.tool,
				method: fn.name,
				args
			}, line, this.globals) ?? null;
		}
	}
	*callFunction(fn, args, line) {
		const { def } = fn;
		if (args.length !== def.params.length) throw new PyError(`Функція ${def.name}() чекає ${def.params.length} значень у дужках, а отримала ${args.length}`, line);
		if (this.depth >= 100) throw new PyError(`Функція ${def.name}() викликає себе забагато разів`, line);
		if (args.length > 0) this.host.called?.(def.name, args);
		const saved = this.scope;
		this.scope = {
			vars: new Map(def.params.map((p, i) => [p, args[i] ?? null])),
			own: def.locals
		};
		this.depth++;
		try {
			yield* this.block(def.body);
			return null;
		} catch (signal) {
			if (signal instanceof ReturnSignal) return signal.value;
			if (signal instanceof BreakSignal || signal instanceof ContinueSignal) throw new PyError(`break і continue працюють тільки всередині циклу, а не просто у функції ${def.name}()`, line);
			throw signal;
		} finally {
			this.depth--;
			this.scope = saved;
		}
	}
	*heroCall(method, args, line) {
		if (method.countsStock === true) {
			const kind = args[0];
			if (args.length !== 1 || typeof kind !== "string") throw new PyError(`${HERO_NAME}.${method.name}() чекає в дужках одне слово в лапках: ${HERO_NAME}.${method.name}("wood")`, line);
			if (!isStockKind(kind)) throw new PyError(`У коморі не лічать «${kind}». Можна: ${STOCK_KINDS.join(", ")}`, line);
			return this.host.count?.(kind) ?? 0;
		}
		if (method.probesItem === true) {
			const kind = args[0];
			if (args.length !== 1 || typeof kind !== "string") throw new PyError(`${HERO_NAME}.${method.name}() чекає в дужках одне слово в лапках: ${HERO_NAME}.${method.name}("carrot")`, line);
			if (!isItemKind(kind)) throw new PyError(`Немає такої речі «${kind}». Можна: ${Object.keys(ITEM_NAMES).join(", ")}`, line);
			return this.host.sense({ itemIs: kind });
		}
		if (method.sensor !== void 0) {
			if (args.length > 0) throw new PyError(`${HERO_NAME}.${method.name}() нічого не приймає в дужках`, line);
			return this.host.sense(method.sensor);
		}
		const action = method.action;
		if (action !== "move" && args.length > 0) throw new PyError(`${HERO_NAME}.${method.name}() нічого не приймає в дужках`, line);
		if (args.length > 1) throw new PyError(`${HERO_NAME}.move() приймає одне число: скільки кроків`, line);
		const times = args.length === 0 ? 1 : toInt(args[0] ?? null, "Кількість кроків", line);
		if (times < 0 || times > 100) throw new PyError(`Кроків має бути від 0 до 100`, line);
		for (let i = 0; i < times; i++) {
			this.tick();
			this.host.act(action, line, this.globals);
			if (yield) throw new Halt(false);
		}
		return null;
	}
	listCall(name, target, args, line) {
		if (name === "append") {
			if (args.length !== 1) throw new PyError("append() додає одне значення: список.append(x)", line);
			if (target.items.length >= 1e4) throw new PyError(`Забагато елементів: більше ніж ${MAX_ITEMS}`, line);
			target.items.push(args[0] ?? null);
			return null;
		}
		if (target.items.length === 0) throw new PyError("pop() з порожнього списку: у ньому нічого немає", line);
		if (args.length === 0) return target.items.pop() ?? null;
		const raw = toInt(args[0] ?? null, "Номер елемента", line);
		const index = raw < 0 ? target.items.length + raw : raw;
		if (index < 0 || index >= target.items.length) throw new PyError(`У списку немає елемента з номером ${raw}`, line);
		return target.items.splice(index, 1)[0] ?? null;
	}
};
// src/core/python/parser.ts
/**
* Builds the tree of a program from its tokens: the part of Python this course uses. Variables, numbers, texts,
* lists, `if/elif/else`, `while`, `for … in`, functions with `def` and `return`, `and/or/not`, comparisons.
*/
var AUGMENTED = {
	"+=": "+",
	"-=": "-",
	"*=": "*",
	"/=": "/",
	"//=": "//",
	"%=": "%"
};
var COMPARE = /* @__PURE__ */ new Set([
	"==",
	"!=",
	"<",
	">",
	"<=",
	">="
]);
var parse = (source) => new Parser(tokenize(source)).program();
var Parser = class {
	tokens;
	pos = 0;
	/** Loops and functions around the statement being read: `break` needs a loop, `return` a function. */
	loops = 0;
	functions = 0;
	constructor(tokens) {
		this.tokens = tokens;
	}
	program() {
		const body = [];
		while (this.peek().kind !== "eof") body.push(...this.statement());
		return body;
	}
	peek(offset = 0) {
		return this.tokens[Math.min(this.pos + offset, this.tokens.length - 1)];
	}
	next() {
		const token = this.peek();
		if (this.pos < this.tokens.length - 1) this.pos++;
		return token;
	}
	is(value, kind) {
		const token = this.peek();
		return token.value === value && (kind === void 0 ? token.kind === "op" || token.kind === "keyword" : token.kind === kind);
	}
	accept(value) {
		if (!this.is(value)) return false;
		this.next();
		return true;
	}
	expect(value, message) {
		if (!this.is(value)) throw new PyError(message, this.peek().line);
		return this.next();
	}
	name(message) {
		const token = this.peek();
		if (token.kind !== "name") throw new PyError(message, token.line);
		this.next();
		return token.value;
	}
	statement() {
		const token = this.peek();
		if (token.kind === "indent") throw new PyError("Зайвий відступ: цей рядок зсунутий, хоча не стоїть усередині if, while, for чи def", token.line);
		if (token.kind === "keyword") switch (token.value) {
			case "if": return [this.ifStatement()];
			case "while": return [this.whileStatement()];
			case "for": return [this.forStatement()];
			case "def": return [this.defStatement()];
			case "elif":
			case "else": throw new PyError(`«${token.value}» стоїть без «if» над ним: перевір відступи`, token.line);
		}
		return this.simpleLine();
	}
	/** Simple statements up to the end of the line. */
	simpleLine() {
		const statements = [this.simple()];
		while (this.accept(";")) if (this.peek().kind !== "newline") statements.push(this.simple());
		this.endOfLine(statements.at(-1));
		return statements;
	}
	endOfLine(last) {
		const token = this.peek();
		if (token.kind === "newline") {
			this.next();
			return;
		}
		if (token.kind === "eof" || token.kind === "dedent") return;
		if (last?.k === "expr" && last.expr.k === "name" && KEYWORDS.has(last.expr.id.toLowerCase())) throw new PyError(`Python розрізняє великі й малі літери: пиши «${last.expr.id.toLowerCase()}»`, token.line);
		if (token.value === "=") throw new PyError("Ліворуч від «=» має бути ім'я змінної", token.line);
		throw new PyError(`Незрозуміло, що тут робить «${token.value}»: може, бракує дужки чи коми?`, token.line);
	}
	simple() {
		const token = this.peek();
		const line = token.line;
		if (token.kind === "keyword") switch (token.value) {
			case "pass":
				this.next();
				return {
					k: "pass",
					line
				};
			case "break":
			case "continue":
				if (this.loops === 0) throw new PyError(`«${token.value}» працює тільки всередині циклу while або for`, line);
				this.next();
				return {
					k: token.value,
					line
				};
			case "return":
				if (this.functions === 0) throw new PyError("«return» працює тільки всередині функції (def)", line);
				this.next();
				return {
					k: "return",
					value: this.peek().kind === "newline" || this.peek().kind === "eof" || this.is(";") ? null : this.expression(),
					line
				};
			case "global": {
				this.next();
				const names = [this.name("Після global напиши ім'я змінної")];
				while (this.accept(",")) names.push(this.name("Після коми напиши ім'я змінної"));
				return {
					k: "global",
					names,
					line
				};
			}
		}
		const expr = this.expression();
		if (this.is("=")) {
			this.next();
			return {
				k: "assign",
				target: this.target(expr),
				value: this.expression(),
				line
			};
		}
		const augmented = AUGMENTED[this.peek().value];
		if (augmented !== void 0 && this.peek().kind === "op") {
			this.next();
			return {
				k: "augassign",
				target: this.target(expr),
				op: augmented,
				value: this.expression(),
				line
			};
		}
		return {
			k: "expr",
			expr,
			line
		};
	}
	target(expr) {
		if (expr.k === "name" || expr.k === "index") return expr;
		if (expr.k === "call") throw new PyError("Виклику не можна нічого присвоїти: ліворуч від «=» має бути ім'я змінної", expr.line);
		throw new PyError("Ліворуч від «=» має бути ім'я змінної", expr.line);
	}
	/** The `:` and the indented lines after a header, or simple statements on the same line. */
	block(header) {
		const colon = this.peek();
		if (colon.value === "=" && colon.kind === "op") throw new PyError("Для порівняння пиши «==», а не «=»", colon.line);
		if (!this.accept(":")) throw new PyError(`Після «${header}» потрібна двокрапка «:» в кінці рядка`, colon.line);
		if (this.peek().kind !== "newline") return this.simpleLine();
		const line = this.next().line;
		if (this.peek().kind !== "indent") throw new PyError(`Після «${header} …:» рядки всередині треба зсунути вправо на 4 пробіли`, this.peek().kind === "eof" ? line : this.peek().line);
		this.next();
		const body = [];
		while (this.peek().kind !== "dedent" && this.peek().kind !== "eof") body.push(...this.statement());
		if (this.peek().kind === "dedent") this.next();
		return body;
	}
	loopBlock(header) {
		this.loops++;
		const body = this.block(header);
		this.loops--;
		return body;
	}
	ifStatement() {
		const line = this.next().line;
		return {
			k: "if",
			test: this.condition("if"),
			body: this.block("if"),
			orelse: this.elseBranch(),
			line
		};
	}
	elseBranch() {
		if (this.is("elif")) {
			const line = this.next().line;
			return [{
				k: "if",
				test: this.condition("elif"),
				body: this.block("elif"),
				orelse: this.elseBranch(),
				line
			}];
		}
		if (!this.is("else")) return [];
		this.next();
		if (this.is("if")) throw new PyError("Пиши «elif» замість «else if»", this.peek().line);
		return this.block("else");
	}
	condition(header) {
		if (this.is(":")) throw new PyError(`Після «${header}» напиши умову, а потім двокрапку`, this.peek().line);
		return this.expression();
	}
	whileStatement() {
		const line = this.next().line;
		return {
			k: "while",
			test: this.condition("while"),
			body: this.loopBlock("while"),
			line
		};
	}
	forStatement() {
		const line = this.next().line;
		const target = this.name("Після for напиши ім'я змінної: for i in range(5):");
		this.expect("in", "У циклі for після змінної потрібне слово «in»: for i in range(5):");
		return {
			k: "for",
			target,
			iter: this.condition("in"),
			body: this.loopBlock("for"),
			line
		};
	}
	defStatement() {
		const line = this.next().line;
		const name = this.name("Після def напиши ім'я функції: def обійти():");
		this.expect("(", `Після імені функції потрібні дужки: def ${name}():`);
		const params = [];
		if (!this.is(")")) do
			params.push(this.name("У дужках функції пишуть імена параметрів через кому"));
		while (this.accept(","));
		this.expect(")", "Закрий дужку після параметрів функції");
		const loops = this.loops;
		this.loops = 0;
		this.functions++;
		const body = this.block("def");
		this.functions--;
		this.loops = loops;
		return {
			k: "def",
			name,
			params,
			body,
			locals: localsOf(body, params),
			line
		};
	}
	expression() {
		return this.or();
	}
	or() {
		let left = this.and();
		while (this.is("or")) {
			const line = this.next().line;
			left = {
				k: "bool",
				op: "or",
				left,
				right: this.and(),
				line
			};
		}
		return left;
	}
	and() {
		let left = this.not();
		while (this.is("and")) {
			const line = this.next().line;
			left = {
				k: "bool",
				op: "and",
				left,
				right: this.not(),
				line
			};
		}
		return left;
	}
	not() {
		if (!this.is("not")) return this.comparison();
		const line = this.next().line;
		return {
			k: "unary",
			op: "not",
			arg: this.not(),
			line
		};
	}
	comparison() {
		const first = this.sum();
		const ops = [];
		const operands = [first];
		for (;;) {
			const token = this.peek();
			if (token.kind === "op" && COMPARE.has(token.value)) ops.push(this.next().value);
			else if (this.is("in")) {
				this.next();
				ops.push("in");
			} else if (this.is("not") && this.peek(1).value === "in") {
				this.next();
				this.next();
				ops.push("not in");
			} else break;
			operands.push(this.sum());
		}
		return ops.length === 0 ? first : {
			k: "compare",
			ops,
			operands,
			line: first.line
		};
	}
	sum() {
		let left = this.term();
		while (this.is("+") || this.is("-")) {
			const token = this.next();
			left = {
				k: "binary",
				op: token.value,
				left,
				right: this.term(),
				line: token.line
			};
		}
		return left;
	}
	term() {
		let left = this.factor();
		while (this.is("*") || this.is("/") || this.is("//") || this.is("%")) {
			const token = this.next();
			left = {
				k: "binary",
				op: token.value,
				left,
				right: this.factor(),
				line: token.line
			};
		}
		return left;
	}
	factor() {
		if (this.is("-") || this.is("+")) {
			const token = this.next();
			return {
				k: "unary",
				op: token.value,
				arg: this.factor(),
				line: token.line
			};
		}
		const base = this.primary();
		if (!this.is("**")) return base;
		const line = this.next().line;
		return {
			k: "binary",
			op: "**",
			left: base,
			right: this.factor(),
			line
		};
	}
	primary() {
		let expr = this.atom();
		for (;;) {
			const line = this.peek().line;
			if (this.accept("(")) expr = {
				k: "call",
				fn: expr,
				args: this.items(")", "Закрий дужку виклику: «)»"),
				line
			};
			else if (this.accept(".")) expr = {
				k: "attribute",
				object: expr,
				name: this.name("Після крапки напиши ім'я методу: hero.move()"),
				line
			};
			else if (this.accept("[")) {
				const index = this.expression();
				this.expect("]", "Закрий квадратну дужку: «]»");
				expr = {
					k: "index",
					object: expr,
					index,
					line
				};
			} else return expr;
		}
	}
	/** Expressions separated by commas up to the closing bracket, which is taken too. */
	items(close, message) {
		const items = [];
		while (!this.is(close)) {
			items.push(this.expression());
			if (!this.accept(",")) break;
		}
		this.expect(close, message);
		return items;
	}
	atom() {
		const token = this.peek();
		const line = token.line;
		switch (token.kind) {
			case "number":
				this.next();
				return {
					k: "number",
					value: Number(token.value),
					line
				};
			case "string":
				this.next();
				return {
					k: "string",
					value: token.value,
					line
				};
			case "name":
				if (UNSUPPORTED.has(token.value)) throw new PyError(`Слово «${token.value}» у цьому курсі ще не знадобиться`, line);
				this.next();
				return {
					k: "name",
					id: token.value,
					line
				};
			case "keyword":
				if (token.value === "True" || token.value === "False" || token.value === "None") {
					this.next();
					return {
						k: "constant",
						value: token.value === "None" ? null : token.value === "True",
						line
					};
				}
				throw new PyError(`Тут очікувалося значення, а стоїть «${token.value}»`, line);
			case "op": return this.bracketed(token);
			default: throw new PyError("Рядок обірвався: після цього знака має щось бути", line);
		}
	}
	bracketed(token) {
		if (token.value === "(") {
			this.next();
			const inner = this.expression();
			this.expect(")", "Закрий дужку: «)»");
			return inner;
		}
		if (token.value === "[") {
			this.next();
			return {
				k: "list",
				items: this.items("]", "Закрий список дужкою «]»"),
				line: token.line
			};
		}
		throw new PyError(`Тут очікувалося значення, а стоїть «${token.value}»`, token.line);
	}
};
/** The names a function assigns, as Python finds them: they belong to the function unless declared `global`. */
var localsOf = (body, params) => {
	const assigned = new Set(params);
	const globals = /* @__PURE__ */ new Set();
	const walk = (statements) => {
		for (const s of statements) if ((s.k === "assign" || s.k === "augassign") && s.target.k === "name") assigned.add(s.target.id);
		else if (s.k === "for") {
			assigned.add(s.target);
			walk(s.body);
		} else if (s.k === "def") assigned.add(s.name);
		else if (s.k === "global") for (const n of s.names) globals.add(n);
		else if (s.k === "if") {
			walk(s.body);
			walk(s.orelse);
		} else if (s.k === "while") walk(s.body);
	};
	walk(body);
	for (const g of globals) assigned.delete(g);
	return assigned;
};
export { SET_OPCODE as A, isNumberShadow as B, DEFINITION_OPCODE as C, ITEM_FIELD as D, HERO_EXTENSION_ID as E, allowedOpcodes as F, procedureName as G, itemMenu as H, collectText as I, procedureTitle as K, comparisonOfOpcode as L, STOCK_KINDS as M, STOCK_NAMES as N, ITEM_NAMES as O, VARIABLE_OPCODE as P, heroBlockText as R, DEFAULT_PROCEDURE as S, HERO_COLOR as T, itemOfField as U, isStockKind as V, opcodeOf as W, CALL_OPCODE as _, boxesOf as a, COUNTER_ID as b, str as c, HERO_NAME as d, ITEM_METHOD as f, ARGUMENT_OPCODE as g, pythonMethodsOf as h, blockBoxes as i, START_OPCODE as j, PROTOTYPE_OPCODE as k, typeName as l, STOCK_METHOD as m, Halt as n, counterBoxes as o, PYTHON_METHODS as p, stockOfField as q, execute as r, repr as s, parse as t, PyError as u, CHANGE_OPCODE as v, HERO_BLOCKS as w, COUNTER_NAME as x, COMPARISON_OPCODES as y, isItemKind as z };
