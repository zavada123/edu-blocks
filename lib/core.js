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
/** A variable reporter that the editor keeps not as a block but as `[12, name, id]`. */
var VARIABLE_PRIMITIVE = 12;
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
// src/core/build.ts
/** The words of a custom block with a slot for each parameter, as Scratch keeps them: «пройти %s». */
var proccodeOf = (name, params = []) => [name, ...params.map(() => "%s")].join(" ");
/** The id of a variable the student made, as the tests and solutions write it. */
var variableId = (name) => `eb-var-${name}`;
/** The mutation of a custom block, as the editor keeps it. */
var mutation = (proccode, ids, prototype) => ({
	tagName: "mutation",
	children: [],
	proccode,
	argumentids: JSON.stringify(ids),
	...prototype === false ? {} : {
		argumentnames: JSON.stringify(prototype),
		argumentdefaults: JSON.stringify(prototype.map(() => ""))
	},
	warp: "false"
});
/** The program of `steps`, with one custom block or several (`definition`). */
var buildProgram = (steps, definition) => {
	const defs = definition === void 0 ? [] : "body" in definition ? [definition] : definition;
	const blocks = {};
	let counter = 0;
	const add = (opcode, parent, extra = {}) => {
		const id = `b${++counter}`;
		blocks[id] = {
			opcode,
			next: null,
			parent,
			inputs: {},
			fields: {},
			shadow: false,
			topLevel: false,
			...extra
		};
		return id;
	};
	const question = (q, parent) => {
		if (typeof q === "string") return add(opcodeOf(q), parent);
		if ("itemIs" in q) return add(opcodeOf("itemIs"), parent, { fields: { [ITEM_FIELD]: [q.itemIs, null] } });
		if ("compare" in q) {
			const id = add(COMPARISON_OPCODES[q.compare], parent);
			numberInput(id, "OPERAND1", "text", q.of[0]);
			numberInput(id, "OPERAND2", "text", q.of[1]);
			return id;
		}
		if ("not" in q) {
			const id = add("operator_not", parent);
			blocks[id].inputs.OPERAND = [2, question(q.not, id)];
			return id;
		}
		const [a, b] = "and" in q ? q.and : q.or;
		const id = add("and" in q ? "operator_and" : "operator_or", parent);
		blocks[id].inputs.OPERAND1 = [2, question(a, id)];
		blocks[id].inputs.OPERAND2 = [2, question(b, id)];
		return id;
	};
	const stack = (list, parent) => {
		let first = null;
		let prev = null;
		for (const s of list) {
			const id = step(s, prev ?? parent);
			if (prev === null) first = id;
			else blocks[prev].next = id;
			prev = id;
		}
		return first;
	};
	const substack = (id, name, list) => {
		const first = stack(list, id);
		if (first !== null) blocks[id].inputs[name] = [2, first];
	};
	const procedure = defs[0]?.name ?? "мій блок";
	/** The argument ids of each custom block by its name: the call and the «визначити» must agree. */
	const argumentIds = new Map(defs.map((d, i) => [d.name ?? "мій блок", (d.params ?? []).map((_, j) => `eb-arg-${i}-${j}`)]));
	const paramsOf = new Map(defs.map((d) => [d.name ?? "мій блок", d.params ?? []]));
	const variableField = (name) => name === void 0 ? [COUNTER_NAME, COUNTER_ID] : [name, variableId(name)];
	/** A number slot: a shadow with the number, covered by the counter, a variable or a parameter. */
	const numberInput = (id, name, shadow, value) => {
		const number = add(shadow, id, {
			shadow: true,
			fields: { [shadow === "text" ? "TEXT" : "NUM"]: [typeof value === "number" ? String(value) : "0", null] }
		});
		if (typeof value === "number") {
			blocks[id].inputs[name] = [1, number];
			return;
		}
		const reporter = value === "counter" ? add(VARIABLE_OPCODE, id, { fields: { VARIABLE: variableField(void 0) } }) : "param" in value ? add(ARGUMENT_OPCODE, id, { fields: { VALUE: [value.param, null] } }) : "stock" in value ? add(opcodeOf("stock"), id, { fields: { [ITEM_FIELD]: [value.stock, null] } }) : add(VARIABLE_OPCODE, id, { fields: { VARIABLE: variableField(value.variable) } });
		blocks[id].inputs[name] = [
			3,
			reporter,
			number
		];
	};
	const call = (name, args, parent) => {
		const ids = argumentIds.get(name) ?? [];
		const id = add(CALL_OPCODE, parent, { mutation: mutation(proccodeOf(name, paramsOf.get(name) ?? []), ids, false) });
		ids.forEach((argId, i) => numberInput(id, argId, "text", args[i] ?? 0));
		return id;
	};
	const step = (s, parent) => {
		if (s === "call") return call(procedure, [], parent);
		if (typeof s === "string") return add(opcodeOf(s), parent);
		if ("call" in s) return call(s.call, s.args, parent);
		if ("set" in s) {
			const id = add(SET_OPCODE, parent, { fields: { VARIABLE: variableField(s.variable) } });
			blocks[id].inputs.VALUE = [1, add("text", id, {
				shadow: true,
				fields: { TEXT: [String(s.set), null] }
			})];
			return id;
		}
		if ("change" in s) {
			const id = add(CHANGE_OPCODE, parent, { fields: { VARIABLE: variableField(s.variable) } });
			numberInput(id, "VALUE", "math_number", s.change);
			return id;
		}
		if ("repeat" in s) {
			const id = add("control_repeat", parent);
			numberInput(id, "TIMES", "math_whole_number", s.repeat);
			substack(id, "SUBSTACK", s.body);
			return id;
		}
		if ("forever" in s) {
			const id = add("control_forever", parent);
			substack(id, "SUBSTACK", s.forever);
			return id;
		}
		if ("until" in s) {
			const id = add("control_repeat_until", parent);
			blocks[id].inputs.CONDITION = [2, question(s.until, id)];
			substack(id, "SUBSTACK", s.body);
			return id;
		}
		const id = add(s.else === void 0 ? "control_if" : "control_if_else", parent);
		blocks[id].inputs.CONDITION = [2, question(s.if, id)];
		substack(id, "SUBSTACK", s.then);
		if (s.else !== void 0) substack(id, "SUBSTACK2", s.else);
		return id;
	};
	const start = add(START_OPCODE, null, {
		topLevel: true,
		x: 40,
		y: 40
	});
	const first = stack(steps, start);
	blocks[start].next = first;
	defs.forEach((d, i) => {
		const name = d.name ?? "мій блок";
		const params = d.params ?? [];
		const ids = argumentIds.get(name) ?? [];
		const define = add(DEFINITION_OPCODE, null, {
			topLevel: true,
			x: 360,
			y: 40 + 300 * i
		});
		const prototype = add(PROTOTYPE_OPCODE, define, {
			shadow: true,
			mutation: mutation(proccodeOf(name, params), ids, params)
		});
		ids.forEach((argId, j) => {
			blocks[prototype].inputs[argId] = [1, add(ARGUMENT_OPCODE, prototype, {
				shadow: true,
				fields: { VALUE: [params[j] ?? "", null] }
			})];
		});
		blocks[define].inputs.custom_block = [1, prototype];
		blocks[define].next = stack(d.body, define);
	});
	return blocks;
};
// src/core/world.ts
/** What the sheep eat: the pumpkin of the beds. */
var FEED_ITEM = "carrot";
/** Too heavy to carry with anything else: taken only with empty hands, and it fills them. */
var HEAVY_ITEM = "gold";
/**
* The world as worker `k` of the crew sees it: worker 0 is the hero of the level, worker k > 0 is `crew[k - 1]`.
* The same call again puts the workers back, so a helper acts with every rule of the hero and steps back after.
*/
var asWorker = (world, k) => {
	const other = world.crew[k - 1];
	if (k === 0 || other === void 0) return world;
	const crew = world.crew.map((w, i) => i === k - 1 ? {
		hero: world.hero,
		load: world.load,
		carrying: world.carrying
	} : w);
	return {
		...world,
		hero: other.hero,
		load: other.load,
		carrying: other.carrying,
		crew
	};
};
/** Flour: never lies on the map, the mill makes it of pumpkins and puts it in the barn. */
var FLOUR = "flour";
/** Turns a bed grows from sowing to a ripe crop, when the level does not say. */
var DEFAULT_GROW_TURNS = 20;
/** Turns the sheep eat until the meat is there, when the level does not say. */
var DEFAULT_FEED_TURNS = 12;
var DEFAULT_HEARTS = 3;
var DEFAULT_SIGHT = 2;
var BOSS_HP = 3;
var enemyOf = (spec, id) => {
	const boss = spec.boss === true;
	const hp = Math.max(1, Math.round(spec.hp ?? (boss ? 3 : 1)));
	return {
		id,
		kind: spec.kind,
		x: spec.x,
		y: spec.y,
		hp,
		maxHp: hp,
		sight: Math.max(0, Math.round(spec.sight ?? 2)),
		walk: spec.walk ?? "stand",
		heading: 1,
		swinging: false,
		route: (spec.route ?? []).map((c) => ({
			x: c.x,
			y: c.y
		})),
		target: 0,
		sees: spec.sees ?? "near",
		alerted: false,
		boss,
		...spec.look === void 0 ? {} : { look: spec.look }
	};
};
var isAlive = (enemy) => enemy.hp > 0;
var enemiesLeft = (world) => world.enemies.filter(isAlive).length;
var cellKey = (x, y) => `${x},${y}`;
var DELTA = {
	up: {
		x: 0,
		y: -1
	},
	right: {
		x: 1,
		y: 0
	},
	down: {
		x: 0,
		y: 1
	},
	left: {
		x: -1,
		y: 0
	}
};
var CLOCKWISE = [
	"up",
	"right",
	"down",
	"left"
];
var parseMap = (rows, dir = "right") => {
	const walls = /* @__PURE__ */ new Set();
	const crystals = /* @__PURE__ */ new Set();
	const traps = /* @__PURE__ */ new Set();
	const levers = /* @__PURE__ */ new Set();
	const leversOn = /* @__PURE__ */ new Set();
	const gates = /* @__PURE__ */ new Set();
	const beds = /* @__PURE__ */ new Set();
	const sown = /* @__PURE__ */ new Set();
	const troughs = /* @__PURE__ */ new Set();
	let start = null;
	let finish = null;
	let storehouse = null;
	const storehouses = /* @__PURE__ */ new Set();
	const width = Math.max(0, ...rows.map((r) => r.length));
	rows.forEach((row, y) => {
		for (let x = 0; x < width; x++) {
			const ch = row[x] ?? " ";
			if (ch === "#" || ch === " ") walls.add(cellKey(x, y));
			else if (ch === "c") crystals.add(cellKey(x, y));
			else if (ch === "x") traps.add(cellKey(x, y));
			else if (ch === "S") start = {
				x,
				y
			};
			else if (ch === "F") finish = {
				x,
				y
			};
			else if (ch === "H") {
				storehouse ??= {
					x,
					y
				};
				storehouses.add(cellKey(x, y));
			} else if (ch === "L" || ch === "l") {
				levers.add(cellKey(x, y));
				if (ch === "l") leversOn.add(cellKey(x, y));
			} else if (ch === "G") gates.add(cellKey(x, y));
			else if (ch === "b" || ch === "B" || ch === "R") {
				beds.add(cellKey(x, y));
				if (ch === "B") sown.add(cellKey(x, y));
				if (ch === "R") crystals.add(cellKey(x, y));
			} else if (ch === "t") troughs.add(cellKey(x, y));
			else if (ch !== ".") throw new Error(`Невідомий знак «${ch}» на мапі, рядок ${y + 1}`);
		}
	});
	if (start === null) throw new Error("На мапі немає старту S");
	const s = start;
	return {
		width,
		height: rows.length,
		walls,
		finish,
		crystals,
		totalCrystals: crystals.size,
		hero: {
			x: s.x,
			y: s.y,
			dir
		},
		crashed: false,
		traps,
		fell: false,
		energy: null,
		enemies: [],
		hearts: 3,
		maxHearts: 3,
		storehouse,
		carrying: 0,
		capacity: null,
		stored: 0,
		levers,
		leversOn,
		gates,
		gateLevers: /* @__PURE__ */ new Map(),
		itemKinds: /* @__PURE__ */ new Map(),
		beds,
		growing: new Map([...sown].map((key) => [key, 20])),
		growTurns: 20,
		regrowTurns: null,
		regrowAt: /* @__PURE__ */ new Map(),
		load: [],
		troughs,
		feedTurns: 12,
		towers: [],
		storehouses,
		barn: /* @__PURE__ */ new Map(),
		site: null,
		mill: null,
		crew: []
	};
};
/** What lies or lay on a cell. */
var kindAt = (world, key) => world.itemKinds.get(key) ?? "crystal";
/** «тут ‹морква›?»: a thing of this kind lies under the hero. */
var itemIs = (world, kind) => {
	const key = cellKey(world.hero.x, world.hero.y);
	return world.crystals.has(key) && kindAt(world, key) === kind;
};
/** Things of this kind on the map at the start, and the ones still lying there. */
var itemCount = (world, kind) => {
	const keys = [...world.crystals];
	return {
		total: [.../* @__PURE__ */ new Set([...world.itemKinds.keys(), ...keys])].filter((k) => kindAt(world, k) === kind).length,
		left: keys.filter((k) => kindAt(world, k) === kind).length
	};
};
/** The levers that open a gate: its own ones, or every lever of the map. */
var leversOf = (world, gate) => world.gateLevers.get(gate) ?? world.levers;
/** A gate stands open once all of its levers are on. */
var gateOpen = (world, gate) => [...leversOf(world, gate)].every((key) => world.leversOn.has(key));
/** Every gate stands open. True on a map without gates. */
var gatesOpen = (world) => [...world.gates].every((gate) => gateOpen(world, gate));
/** How many gates stand open now. */
var openGates = (world) => [...world.gates].filter((gate) => gateOpen(world, gate)).length;
/** A gate that is shut now. */
var isClosedGate = (world, x, y) => {
	const key = cellKey(x, y);
	return world.gates.has(key) && !gateOpen(world, key);
};
/** A wall, the edge of the map or a shut gate: nobody walks there now. */
var isWall = (world, x, y) => x < 0 || y < 0 || x >= world.width || y >= world.height || world.walls.has(cellKey(x, y)) || isClosedGate(world, x, y);
var cellAhead = (world) => {
	const d = DELTA[world.hero.dir];
	return {
		x: world.hero.x + d.x,
		y: world.hero.y + d.y
	};
};
var wallAhead = (world) => {
	const next = cellAhead(world);
	return isWall(world, next.x, next.y);
};
var enemyAt = (world, x, y) => world.enemies.find((e) => isAlive(e) && e.x === x && e.y === y);
var enemyAhead = (world) => {
	const next = cellAhead(world);
	return enemyAt(world, next.x, next.y) !== void 0;
};
var trapAhead = (world) => {
	const next = cellAhead(world);
	return world.traps.has(cellKey(next.x, next.y));
};
var onCrystal = (world) => world.crystals.has(cellKey(world.hero.x, world.hero.y));
var atFinish = (world) => world.finish !== null && world.hero.x === world.finish.x && world.hero.y === world.finish.y;
/** The hero stands on the storehouse. */
var atStorehouse = (world) => world.storehouses.has(cellKey(world.hero.x, world.hero.y));
/** The hero stands on the mill. */
var atMill = (world) => world.mill !== null && world.hero.x === world.mill.x && world.hero.y === world.mill.y;
/** «тут будмайданчик?»: the hero stands on the build site. */
var atSite = (world) => world.site !== null && world.hero.x === world.site.x && world.hero.y === world.site.y;
/** «скільки ‹колод› у коморі»: what lies in the barn now, with what was put there today. */
var stockOf = (world, kind) => world.barn.get(kind) ?? 0;
/** The hero carries as much as it can: «взяти» would take nothing now. Never true on a level without a limit. */
var handsFull = (world) => world.capacity !== null && world.carrying >= world.capacity || world.load.includes("gold");
/** The hero stands on a lever. */
var onLever = (world) => world.levers.has(cellKey(world.hero.x, world.hero.y));
/** The hero stands on a lever that is on. */
var leverOn = (world) => world.leversOn.has(cellKey(world.hero.x, world.hero.y));
/** The hero stands on a bed where nothing grows: «посіяти» would sow there. */
var bedEmpty = (world) => {
	const key = cellKey(world.hero.x, world.hero.y);
	return world.beds.has(key) && !world.growing.has(key) && !world.crystals.has(key);
};
/** The hero stands on a trough where the sheep neither eat nor left meat: «нагодувати» would feed them there. */
var sheepHungry = (world) => {
	const key = cellKey(world.hero.x, world.hero.y);
	return world.troughs.has(key) && !world.growing.has(key) && !world.crystals.has(key);
};
/** How far «у трубу видно річ?» looks along the way ahead, in cells. */
var SPYGLASS_RANGE = 3;
/** The cell ahead holds this kind of thing ready to take. */
var readyAhead = (world, ready) => {
	const next = cellAhead(world);
	const key = cellKey(next.x, next.y);
	return !isWall(world, next.x, next.y) && world.crystals.has(key) && ready(key);
};
/** «попереду дерево з колодою?»: the cell ahead is a tree (not a bed, a trough or the mine) with a log on it. */
var woodAhead = (world) => readyAhead(world, (key) => kindAt(world, key) === "wood" && !world.beds.has(key) && !world.regrowAt.has(key));
/** «попереду стиглий гарбуз?»: the cell ahead is a bed with a ripe crop. */
var ripeAhead = (world) => readyAhead(world, (key) => world.beds.has(key));
/** «у трубу видно річ?»: something to take lies on one of the next `SPYGLASS_RANGE` cells, before any wall. */
var itemAhead = (world) => {
	const d = DELTA[world.hero.dir];
	for (let i = 1; i <= 3; i++) {
		const x = world.hero.x + d.x * i;
		const y = world.hero.y + d.y * i;
		if (isWall(world, x, y)) return false;
		if (world.crystals.has(cellKey(x, y))) return true;
	}
	return false;
};
/** The hero stands on a bed where a crop grows and «полити» would make it ripe sooner. */
var canWater = (world) => {
	const key = cellKey(world.hero.x, world.hero.y);
	const left = world.growing.get(key);
	return world.beds.has(key) && left !== void 0 && left > wateredTurns(world);
};
/** A watered crop is ripe in at most half of its growing time. */
var wateredTurns = (world) => Math.ceil(world.growTurns / 2);
var at = (c) => ({
	x: c.x,
	y: c.y
});
/** The hero's own action, before the enemies, the towers and the crops take their turn (`worldTurn`). */
var heroAction = (world, action) => {
	const here = at(world.hero);
	if (action === "move") {
		const next = cellAhead(world);
		if (world.energy === 0) return {
			world,
			outcome: "tired",
			events: [{ type: "heroTired" }]
		};
		if (isWall(world, next.x, next.y) || enemyAt(world, next.x, next.y) !== void 0) return {
			world: {
				...world,
				crashed: true
			},
			outcome: "crashed",
			events: [{
				type: "heroBumped",
				into: next
			}]
		};
		const energy = world.energy === null ? null : world.energy - 1;
		const moved = {
			...world,
			energy,
			hero: {
				...world.hero,
				x: next.x,
				y: next.y
			}
		};
		const step = {
			type: "heroMoved",
			from: here,
			to: next
		};
		return world.traps.has(cellKey(next.x, next.y)) ? {
			world: {
				...moved,
				fell: true
			},
			outcome: "fell",
			events: [step, {
				type: "heroFell",
				at: next
			}]
		} : {
			world: moved,
			outcome: "moved",
			events: [step]
		};
	}
	if (action === "turnLeft" || action === "turnRight") {
		const dir = CLOCKWISE[(CLOCKWISE.indexOf(world.hero.dir) + (action === "turnRight" ? 1 : 3)) % 4] ?? world.hero.dir;
		return {
			world: {
				...world,
				hero: {
					...world.hero,
					dir
				}
			},
			outcome: "turned",
			events: [{
				type: "heroTurned",
				from: world.hero.dir,
				to: dir
			}]
		};
	}
	if (action === "attack") {
		const next = cellAhead(world);
		const swing = {
			type: "heroSwung",
			at: next
		};
		const target = enemyAt(world, next.x, next.y);
		if (target === void 0) return {
			world,
			outcome: "swingMissed",
			events: [swing]
		};
		const enemies = world.enemies.map((e) => e.id === target.id ? {
			...e,
			hp: e.hp - 1,
			swinging: e.swinging && e.boss
		} : e);
		const down = target.hp <= 1;
		return {
			world: {
				...world,
				enemies
			},
			outcome: down ? "enemyDown" : "enemyHit",
			events: [swing, down ? {
				type: "enemyDown",
				id: target.id
			} : {
				type: "enemyHit",
				id: target.id,
				hp: target.hp - 1
			}]
		};
	}
	if (action === "store") return store(world);
	if (action === "wait") return {
		world,
		outcome: "waited",
		events: [{ type: "heroWaited" }]
	};
	if (action === "pull") return pull(world);
	if (action === "sow") return sow(world);
	if (action === "feed") return feed(world);
	if (action === "water") return water(world);
	if (action === "build") return build(world);
	const key = cellKey(world.hero.x, world.hero.y);
	if (!world.crystals.has(key)) return {
		world,
		outcome: "nothingToCollect",
		events: [{
			type: "nothingToTake",
			at: here
		}]
	};
	const kind = kindAt(world, key);
	const onTree = kind === "wood" && !world.beds.has(key) && !world.troughs.has(key) && !world.regrowAt.has(key);
	if (action === "chop" && !onTree) return {
		world,
		outcome: "nothingToCollect",
		events: [{
			type: "nothingToTake",
			at: here
		}]
	};
	if (handsFull(world) || kind === "gold" && world.carrying > 0) return {
		world,
		outcome: "handsFull",
		events: [{
			type: "handsFull",
			at: here
		}]
	};
	const crystals = new Set(world.crystals);
	crystals.delete(key);
	const regrow = action === "chop" && world.regrowTurns !== null ? Math.ceil(world.regrowTurns / 2) : world.regrowTurns;
	const again = world.regrowAt.get(key) ?? (world.beds.has(key) || world.troughs.has(key) ? null : regrow);
	const growing = again === null ? world.growing : new Map([...world.growing, [key, again]]);
	const load = [...world.load, kind];
	return {
		world: {
			...world,
			crystals,
			growing,
			load,
			carrying: load.length
		},
		outcome: "collected",
		events: [{
			type: "itemTaken",
			at: here
		}]
	};
};
/** «нагодувати»: on a hungry trough the hero gives the sheep one pumpkin it carries; the meat lies there later. */
var feed = (world) => {
	const here = at(world.hero);
	const i = world.load.indexOf(FEED_ITEM);
	if (!sheepHungry(world) || i < 0) return {
		world,
		outcome: "cannotFeed",
		events: [{
			type: "cannotFeed",
			at: here
		}]
	};
	const load = world.load.filter((_, j) => j !== i);
	const growing = new Map([...world.growing, [cellKey(here.x, here.y), world.feedTurns]]);
	return {
		world: {
			...world,
			growing,
			load,
			carrying: load.length
		},
		outcome: "fed",
		events: [{
			type: "sheepFed",
			at: here
		}]
	};
};
/** «полити»: the crop on the bed under the hero is ripe in half of its growing time at most. */
var water = (world) => {
	const here = at(world.hero);
	if (!canWater(world)) return {
		world,
		outcome: "cannotWater",
		events: [{
			type: "cannotWater",
			at: here
		}]
	};
	const growing = new Map([...world.growing, [cellKey(here.x, here.y), wateredTurns(world)]]);
	return {
		world: {
			...world,
			growing
		},
		outcome: "watered",
		events: [{
			type: "bedWatered",
			at: here
		}]
	};
};
/** «посіяти»: on an empty bed the crop starts to grow. */
var sow = (world) => {
	const here = at(world.hero);
	if (!bedEmpty(world)) return {
		world,
		outcome: "cannotSow",
		events: [{
			type: "cannotSow",
			at: here
		}]
	};
	const growing = new Map([...world.growing, [cellKey(here.x, here.y), world.growTurns]]);
	return {
		world: {
			...world,
			growing
		},
		outcome: "sown",
		events: [{
			type: "seedSown",
			at: here
		}]
	};
};
/** One turn passes for what grows: a crop or a thing that is ready lies on its cell now. */
var growTurn = (world) => {
	if (world.growing.size === 0) return {
		world,
		events: []
	};
	const growing = /* @__PURE__ */ new Map();
	const crystals = new Set(world.crystals);
	const events = [];
	for (const [key, left] of world.growing) {
		if (left > 1) {
			growing.set(key, left - 1);
			continue;
		}
		crystals.add(key);
		const [x, y] = key.split(",").map(Number);
		events.push({
			type: "itemGrew",
			at: {
				x: x ?? 0,
				y: y ?? 0
			}
		});
	}
	return {
		world: {
			...world,
			growing,
			crystals
		},
		events
	};
};
/** The barn with `n` more of a kind. */
var addTo = (barn, kind, n) => new Map([...barn, [kind, (barn.get(kind) ?? 0) + n]]);
/**
* «віднести на склад»: on the storehouse the hero puts down everything it carries. On the mill it puts down only the
* pumpkins: the millstones grind them, and the flour lies in the barn.
*/
var store = (world) => {
	const here = at(world.hero);
	if (atMill(world)) {
		const ground = world.load.filter((k) => k === FEED_ITEM).length;
		if (ground === 0) return {
			world,
			outcome: "nothingToStore",
			events: [{
				type: "nothingToStore",
				at: here
			}]
		};
		const load = world.load.filter((k) => k !== FEED_ITEM);
		return {
			world: {
				...world,
				load,
				carrying: load.length,
				barn: addTo(world.barn, FLOUR, ground)
			},
			outcome: "milled",
			events: [{
				type: "flourMilled",
				at: here,
				count: ground
			}]
		};
	}
	if (!atStorehouse(world)) return {
		world,
		outcome: "notStorehouse",
		events: [{
			type: "nothingToStore",
			at: here
		}]
	};
	if (world.carrying === 0) return {
		world,
		outcome: "nothingToStore",
		events: [{
			type: "nothingToStore",
			at: here
		}]
	};
	return {
		world: {
			...world,
			stored: world.stored + world.carrying,
			carrying: 0,
			load: [],
			barn: world.load.reduce((b, k) => addTo(b, k, 1), world.barn)
		},
		outcome: "stored",
		events: [{
			type: "itemsStored",
			at: here,
			count: world.carrying
		}]
	};
};
/** «будувати»: on the site, with the price of a part in the barn, one more part stands and the price leaves the barn. */
var build = (world) => {
	const here = at(world.hero);
	const site = world.site;
	const cannot = {
		world,
		outcome: "cannotBuild",
		events: [{
			type: "cannotBuild",
			at: here
		}]
	};
	if (site === null || !atSite(world) || site.left <= 0) return cannot;
	if ([...site.part].some(([kind, n]) => stockOf(world, kind) < n)) return cannot;
	const barn = [...site.part].reduce((b, [kind, n]) => addTo(b, kind, -n), world.barn);
	const left = site.left - 1;
	return {
		world: {
			...world,
			barn,
			site: {
				...site,
				left
			}
		},
		outcome: "built",
		events: [{
			type: "partBuilt",
			at: here,
			left
		}]
	};
};
/** «потягнути важіль»: switches the lever under the hero. The gates follow: open when every lever is on. */
var pull = (world) => {
	const here = at(world.hero);
	const key = cellKey(here.x, here.y);
	if (!world.levers.has(key)) return {
		world,
		outcome: "noLever",
		events: [{
			type: "noLever",
			at: here
		}]
	};
	const leversOn = new Set(world.leversOn);
	const on = !leversOn.has(key);
	if (on) leversOn.add(key);
	else leversOn.delete(key);
	const after = {
		...world,
		leversOn
	};
	const wasOpen = openGates(world);
	const isOpen = openGates(after);
	return {
		world: after,
		outcome: "pulled",
		events: [{
			type: "leverPulled",
			at: here,
			on
		}, ...wasOpen === isOpen ? [] : [isOpen > wasOpen ? { type: "gatesOpened" } : { type: "gatesClosed" }]]
	};
};
var distance$1 = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
/** Cells an enemy may step on: floor with no hero and no other enemy. */
var freeFor = (world, enemies, self, x, y) => !isWall(world, x, y) && !(world.hero.x === x && world.hero.y === y) && !enemies.some((e) => e.id !== self.id && isAlive(e) && e.x === x && e.y === y);
/**
* The first step of a shortest way from the enemy to a cell where `arrived` is true, or null when there is none
* within `depth` steps.
*/
var firstStep = (world, enemies, self, arrived, depth) => {
	const first = /* @__PURE__ */ new Map();
	const seen = /* @__PURE__ */ new Set([cellKey(self.x, self.y)]);
	let wave = [self];
	for (let d = 0; wave.length > 0 && d <= depth; d++) {
		const next = [];
		for (const c of wave) {
			if (arrived(c)) return first.get(cellKey(c.x, c.y)) ?? null;
			for (const dir of CLOCKWISE) {
				const x = c.x + DELTA[dir].x;
				const y = c.y + DELTA[dir].y;
				const key = cellKey(x, y);
				if (seen.has(key) || !freeFor(world, enemies, self, x, y)) continue;
				seen.add(key);
				first.set(key, first.get(cellKey(c.x, c.y)) ?? {
					x,
					y
				});
				next.push({
					x,
					y
				});
			}
		}
		wave = next;
	}
	return null;
};
/** The first step of a shortest way to a cell next to the hero. Searched as far as the enemy sees, and a little more. */
var stepToward = (world, enemies, self) => firstStep(world, enemies, self, (c) => distance$1(c, world.hero) === 1, self.sight * 2 + 2);
/** The patrol searches its next cell this far: a route goes round a few walls at most. */
var PATROL_DEPTH = 32;
/** The enemy sees the hero in its row or column, `sight` cells away or closer, with no wall between. */
var seesInLine = (world, self) => {
	const { hero } = world;
	if (hero.x !== self.x && hero.y !== self.y) return false;
	const far = distance$1(self, hero);
	if (far > self.sight) return false;
	const dx = Math.sign(hero.x - self.x);
	const dy = Math.sign(hero.y - self.y);
	for (let i = 1; i < far; i++) if (isWall(world, self.x + dx * i, self.y + dy * i)) return false;
	return true;
};
/** Whether the enemy comes for the hero this turn, and whether it has just noticed them. */
var noticing = (world, self) => {
	if (self.sight === 0) return {
		comes: false,
		alerted: self.alerted
	};
	if (self.sees === "near") return {
		comes: distance$1(self, world.hero) <= self.sight,
		alerted: false
	};
	const alerted = self.alerted || seesInLine(world, self);
	return {
		comes: alerted,
		alerted
	};
};
/** A patrolling enemy's step along its route: to the cell it walks to, then on to the next one. */
var patrolStep = (world, enemies, self) => {
	if (self.route.length === 0) return self;
	let target = self.target % self.route.length;
	const goal = self.route[target];
	if (goal.x === self.x && goal.y === self.y) target = (target + 1) % self.route.length;
	const to = self.route[target];
	const step = firstStep(world, enemies, self, (c) => c.x === to.x && c.y === to.y, PATROL_DEPTH);
	return step === null ? {
		...self,
		target
	} : {
		...self,
		target,
		x: step.x,
		y: step.y
	};
};
/** One enemy's turn: swing or hit when next to the hero, come closer when it sees the hero, walk its way otherwise. */
var enemyTurn = (world, enemies, self) => {
	const near = distance$1(self, world.hero);
	const { comes, alerted } = noticing(world, self);
	const me = {
		...self,
		alerted
	};
	if (near === 1) return self.swinging ? {
		enemy: {
			...me,
			swinging: false
		},
		hit: true
	} : {
		enemy: {
			...me,
			swinging: true
		},
		hit: false
	};
	const calm = {
		...me,
		swinging: false
	};
	if (comes) {
		const step = stepToward(world, enemies, self);
		if (step !== null) return {
			enemy: {
				...calm,
				x: step.x,
				y: step.y
			},
			hit: false
		};
	}
	if (self.walk === "stand") return {
		enemy: calm,
		hit: false
	};
	if (self.walk === "patrol") return {
		enemy: patrolStep(world, enemies, calm),
		hit: false
	};
	const along = (heading) => self.walk === "across" ? {
		x: self.x + heading,
		y: self.y
	} : {
		x: self.x,
		y: self.y + heading
	};
	for (const heading of [self.heading, self.heading === 1 ? -1 : 1]) {
		const to = along(heading);
		if (freeFor(world, enemies, self, to.x, to.y)) return {
			enemy: {
				...calm,
				x: to.x,
				y: to.y,
				heading
			},
			hit: false
		};
	}
	return {
		enemy: calm,
		hit: false
	};
};
/** The events of one enemy's turn, from the enemy before and after it. */
var enemyEvents = (before, after, hit, hearts) => {
	if (after.alerted && !before.alerted) return [{
		type: "enemyAlerted",
		id: after.id
	}, ...enemyEvents({
		...before,
		alerted: true
	}, after, hit, hearts)];
	if (hit) return [{
		type: "heroHurt",
		by: after.id,
		hearts
	}];
	if (after.swinging && !before.swinging) return [{
		type: "enemyWindUp",
		id: after.id
	}];
	if (after.x !== before.x || after.y !== before.y) return [{
		type: "enemyMoved",
		id: after.id,
		from: at(before),
		to: at(after)
	}];
	return [];
};
/** After each hero action every enemy that is still up takes its turn, in order. */
var enemiesTurn = (world) => {
	if (!world.enemies.some(isAlive)) return {
		world,
		events: []
	};
	let enemies = world.enemies;
	let hearts = world.hearts;
	const events = [];
	for (const self of world.enemies) {
		if (!isAlive(self)) continue;
		const { enemy, hit } = enemyTurn(world, enemies, self);
		enemies = enemies.map((e) => e.id === enemy.id ? enemy : e);
		if (hit) hearts = Math.max(0, hearts - 1);
		events.push(...enemyEvents(self, enemy, hit, hearts));
	}
	return {
		world: {
			...world,
			enemies,
			hearts
		},
		events
	};
};
/**
* After the enemies, each tower shoots the nearest enemy that is up and within its range, the first of them on a tie.
* The towers shoot in order, so two towers can take the same enemy down in one turn.
*/
var towersTurn = (world) => {
	if (world.towers.length === 0 || !world.enemies.some(isAlive)) return {
		world,
		events: []
	};
	let enemies = world.enemies;
	const events = [];
	for (const tower of world.towers) {
		const target = enemies.filter((e) => isAlive(e) && distance$1(e, tower) <= tower.range).reduce((best, e) => best === null || distance$1(e, tower) < distance$1(best, tower) ? e : best, null);
		if (target === null) continue;
		const hp = target.hp - 1;
		enemies = enemies.map((e) => e.id === target.id ? {
			...e,
			hp,
			swinging: false
		} : e);
		events.push({
			type: "towerShot",
			from: at(tower),
			id: target.id,
			hp
		});
		if (hp <= 0) events.push({
			type: "enemyDown",
			id: target.id
		});
	}
	return {
		world: {
			...world,
			enemies
		},
		events
	};
};
/** Outcomes that end the run at once: the enemies do not move after them. */
var isFatal = (outcome) => outcome === "crashed" || outcome === "fell" || outcome === "tired";
/** One hero action, then the enemies' turn. A crash, a trap or the end of the steps ends the run at once. */
var applyAction = (world, action) => {
	const done = heroAction(world, action);
	if (isFatal(done.outcome)) return done;
	const turn = worldTurn(done.world);
	return {
		world: turn.world,
		outcome: done.outcome,
		events: [...done.events, ...turn.events]
	};
};
/** What happens after the hero's action, or after every worker of a crew acted: enemies, towers, crops. */
var worldTurn = (world) => {
	const turn = enemiesTurn(world);
	const shot = towersTurn(turn.world);
	const grown = growTurn(shot.world);
	return {
		world: grown.world,
		events: [
			...turn.events,
			...shot.events,
			...grown.events
		]
	};
};
// src/core/level.ts
/** The longest line a villager says: it has to fit in a bubble over the field. */
var MAX_SAY = 80;
/** The world at the start of a level: the map, the enemies and the hearts. */
var startWorld = (level) => {
	const world = parseMap(level.map, level.dir);
	const hearts = Math.max(1, Math.round(level.hearts ?? world.hearts));
	const energy = level.maxSteps === void 0 ? null : Math.max(0, Math.round(level.maxSteps));
	const capacity = level.capacity === void 0 ? null : Math.max(1, Math.round(level.capacity));
	const itemKinds = itemKindsOf(world, level.scene ?? {}, (level.growingAt ?? []).map((g) => cellKey(g.x, g.y)));
	const gateLevers = gateLeversOf(world, level.links ?? []);
	const growTurns = level.grow === void 0 ? world.growTurns : Math.max(1, Math.round(level.grow));
	const regrowTurns = level.regrow === void 0 ? null : Math.max(1, Math.round(level.regrow));
	const growing = new Map([...[...world.growing.keys()].map((key) => [key, growTurns]), ...(level.growingAt ?? []).filter((g) => !world.walls.has(cellKey(g.x, g.y)) && !world.crystals.has(cellKey(g.x, g.y))).map((g) => [cellKey(g.x, g.y), Math.max(1, Math.round(g.turns))])]);
	const towers = (level.towers ?? []).map((t) => ({
		x: t.x,
		y: t.y,
		range: Math.max(1, Math.round(t.range))
	}));
	const regrowAt = new Map((level.regrowAt ?? []).map((g) => [cellKey(g.x, g.y), Math.max(1, Math.round(g.turns))]));
	const feedTurns = level.feed === void 0 ? world.feedTurns : Math.max(1, Math.round(level.feed));
	const amounts = (a) => new Map(Object.entries(a).map(([k, n]) => [k, Math.max(0, Math.round(n ?? 0))]));
	const barn = amounts(level.barn ?? {});
	const site = level.site === void 0 ? null : {
		x: level.site.x,
		y: level.site.y,
		part: amounts(level.site.part),
		left: Math.max(0, Math.round(level.site.left))
	};
	const mill = level.mill === void 0 ? null : {
		x: level.mill.x,
		y: level.mill.y
	};
	return {
		...world,
		enemies: (level.enemies ?? []).map(enemyOf),
		hearts,
		maxHearts: hearts,
		energy,
		capacity,
		itemKinds,
		gateLevers,
		growTurns,
		regrowTurns,
		regrowAt,
		feedTurns,
		growing,
		towers,
		barn,
		site,
		mill,
		crew: (level.helpers ?? []).map((h) => ({
			hero: {
				x: h.x,
				y: h.y,
				dir: h.dir
			},
			load: [],
			carrying: 0
		}))
	};
};
/** The levers of each linked gate: links to cells that are no gate or no lever are left out (`checkLevel` tells). */
var gateLeversOf = (world, links) => new Map(links.filter((link) => world.gates.has(cellKey(link.gate.x, link.gate.y))).map((link) => [cellKey(link.gate.x, link.gate.y), new Set(link.levers.map((c) => cellKey(c.x, c.y)).filter((key) => world.levers.has(key)))]));
/** What lies on each `c` cell: its own kind from `itemsAt`, the level's `item` otherwise. */
/** What grows on a bed when the level does not say: pumpkins in the pack. */
var BED_ITEM = "carrot";
/** What the sheep leave on the trough after they ate. */
var TROUGH_ITEM = "meat";
var itemKindsOf = (world, scene, growing) => {
	const own = new Map((scene.itemsAt ?? []).map((i) => [cellKey(i.x, i.y), i.item]));
	const kindOf = (key) => own.get(key) ?? (world.beds.has(key) ? "carrot" : world.troughs.has(key) ? "meat" : scene.item ?? "crystal");
	return new Map([.../* @__PURE__ */ new Set([
		...world.crystals,
		...world.beds,
		...world.troughs,
		...growing
	])].map((key) => [key, kindOf(key)]));
};
var goalMet = (world, goal) => {
	switch (goal.type) {
		case "crystals": return world.crystals.size === 0;
		case "finish": return atFinish(world);
		case "enemies": return enemiesLeft(world) === 0;
		case "store": return world.crystals.size === 0 && world.carrying === 0;
		case "pick": {
			const mine = itemCount(world, goal.item);
			return mine.left === 0 && world.crystals.size === world.totalCrystals - mine.total;
		}
	}
};
var allGoalsMet = (level, world) => level.goals.every((g) => goalMet(world, g));
/** Which goals of the level are met now, in the order of `level.goals`: the live goal list of the game. */
var goalStatus = (level, world) => level.goals.map((g) => goalMet(world, g));
var ITEM_GOALS = {
	crystal: (n) => `Збери все золото (${n})`,
	wood: (n) => n === 1 ? "Візьми дрова" : `Візьми дрова (${n})`,
	apple: (n) => `Збери гриби (${n})`,
	fish: (n) => `Збери м'ясо (${n})`,
	key: (n) => n === 1 ? "Візьми стрілу" : `Збери стріли (${n})`,
	campfire: (n) => `Розпали вогнища (${n})`,
	carrot: (n) => `Збери гарбузи (${n})`,
	egg: (n) => n === 1 ? "Забери ягня" : `Збери ягнят (${n})`,
	meat: (n) => `Збери м'ясо (${n})`,
	gold: (n) => n === 1 ? "Візьми злиток" : `Збери злитки (${n})`
};
/** «Збери лише …»: the goal that takes one kind and leaves the others. */
var ITEM_PICKS = {
	crystal: "Збери лише золото",
	wood: "Візьми лише дрова",
	apple: "Збери лише гриби",
	fish: "Збери лише м'ясо",
	key: "Збери лише стріли",
	campfire: "Розпали лише вогнища",
	carrot: "Збери лише гарбузи",
	egg: "Забери лише ягнят",
	meat: "Збери лише м'ясо",
	gold: "Збери лише злитки"
};
/** The kind the goal names: the one kind of `itemsAt` when there is one, the level's `item` otherwise. */
var goalItem = (scene) => {
	const kinds = new Set((scene.itemsAt ?? []).map((i) => i.item));
	if (kinds.size > 1) return "harvest";
	return [...kinds][0] ?? scene.item ?? "crystal";
};
var FINISH_GOALS = {
	flag: "Дійди до вказівника",
	well: "Дійди до джерела",
	grandma: "Дійди до бабусі",
	home: "Повернись додому"
};
var enemiesGoal = (world) => {
	const boss = world.enemies.some((e) => e.boss);
	const n = world.enemies.length;
	if (n === 1) return boss ? "Переможи боса" : "Переможи ворога";
	return boss ? `Переможи всіх ворогів і боса (${n})` : `Переможи всіх ворогів (${n})`;
};
var describeGoal = (goal, world, scene = {}) => {
	switch (goal.type) {
		case "crystals": {
			const item = goalItem(scene);
			return item === "harvest" ? `Збери врожай (${world.totalCrystals})` : ITEM_GOALS[item](world.totalCrystals);
		}
		case "finish": return FINISH_GOALS[scene.finish ?? "flag"];
		case "enemies": return enemiesGoal(world);
		case "store": return `Віднеси все на склад (${world.totalCrystals})`;
		case "pick": return `${ITEM_PICKS[goal.item]} (${itemCount(world, goal.item).total}), а решту не чіпай`;
	}
};
var starsFor = (level, blocks) => {
	if (level.stars === void 0 || blocks <= level.stars.three) return 3;
	return blocks <= level.stars.two ? 2 : 1;
};
/**
* Whether a level's `hints` and `gift` are written for the way it is played now. A level of «Python: перші кроки»
* (`language: "python"`) speaks of Python code; a course level speaks of blocks, so in Python it keeps its `hint`.
*/
var speaksTo = (level, language) => level.language === "python" === (language === "python");
// src/core/program.ts
var MAX_PROGRAM_BLOCKS = 300;
/** Hero actions in one run. A textbook level needs fewer than 100. */
var MAX_ACTIONS = 1e3;
/** VM frames in one run. A «завжди» loop without actions ends here. */
var MAX_FRAMES = 2e3;
/** The reason a run stops after this outcome, or null when it goes on. */
var fatalReason = (outcome) => outcome === "crashed" ? "crashed" : outcome === "fell" ? "trapped" : outcome === "tired" ? "tired" : null;
var isRecord$5 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var isProgramBlock = (value) => isRecord$5(value) && typeof value.opcode === "string";
/** A variable reporter as the editor keeps it: `[12, name, id]`, inside an input or alone on the canvas. */
var isVariablePrimitive = (value) => Array.isArray(value) && value[0] === 12;
/** Variable reporters kept inside the inputs of a block. Each is a block the student put, so it counts. */
var variablesIn = (block) => isRecord$5(block.inputs) ? Object.values(block.inputs).filter((input) => Array.isArray(input) && isVariablePrimitive(input[1])).length : 0;
/** A custom block «без оновлення екрана» runs on the clock in Scratch, so a run could differ: it is refused. */
var isWarp = (block) => isRecord$5(block.mutation) && (block.mutation.warp === true || block.mutation.warp === "true");
var proccodeOf$1 = (block) => isRecord$5(block.mutation) ? block.mutation.proccode : void 0;
/** Hats a script hangs from: the blocks under them are the program. */
var HATS = /* @__PURE__ */ new Set([START_OPCODE, DEFINITION_OPCODE]);
/**
* Whether a block is part of a script: following its parents leads to «коли прапорець натиснуто» or «визначити».
* A block left alone on the canvas does not run, so it does not count against the stars.
*/
var attachedTo = (program) => {
	const memo = /* @__PURE__ */ new Map();
	const attached = (id, seen) => {
		const known = memo.get(id);
		if (known !== void 0) return known;
		const block = program[id];
		let result = false;
		if (isProgramBlock(block) && !seen.has(id)) {
			seen.add(id);
			const parent = block.parent;
			result = typeof parent === "string" && Object.hasOwn(program, parent) ? attached(parent, seen) : HATS.has(block.opcode);
		}
		memo.set(id, result);
		return result;
	};
	return (id) => attached(id, /* @__PURE__ */ new Set());
};
/**
* The variables a program names, each once, in the order of the program: those of «задати», «змінити» and the
* reporters. The project declares them, so the editor lists them and the VM starts each at 0.
*/
var programVariables = (program) => {
	const found = /* @__PURE__ */ new Map();
	const note = (name, id) => {
		if (typeof id === "string" && typeof name === "string" && !found.has(id)) found.set(id, name);
	};
	for (const block of Object.values(program)) {
		if (isVariablePrimitive(block)) {
			const [, name, id] = block;
			note(name, id);
			continue;
		}
		if (!isProgramBlock(block)) continue;
		const fields = block.fields;
		if (isRecord$5(fields) && Array.isArray(fields.VARIABLE)) note(fields.VARIABLE[0], fields.VARIABLE[1]);
		if (!isRecord$5(block.inputs)) continue;
		for (const input of Object.values(block.inputs)) if (Array.isArray(input) && isVariablePrimitive(input[1])) note(input[1][1], input[1][2]);
	}
	return [...found].map(([id, name]) => ({
		id,
		name
	}));
};
/** Checks the program shape and palette before it runs. Returns the error text or the block count. */
var checkProgram = (level, program) => {
	const entries = Object.entries(program);
	if (entries.length > 300) return { error: `Програма довша за 300 блоків` };
	const allowed = allowedOpcodes(level.blocks);
	const defined = /* @__PURE__ */ new Set();
	let blocks = 0;
	let hasStart = false;
	const attached = attachedTo(program);
	for (const [id, block] of entries) {
		if (isVariablePrimitive(block) && allowed.has("data_variable")) continue;
		if (!isProgramBlock(block)) return { error: "Блок без опкоду або змінна: цей рівень їх не має" };
		if (!allowed.has(block.opcode)) return { error: `Блок ${block.opcode} не з цього рівня` };
		if (isWarp(block)) return { error: "Власний блок «без оновлення екрана» тут не працює: зніми цю позначку" };
		if (block.opcode === "procedures_prototype") {
			const name = proccodeOf$1(block);
			if (defined.has(name)) return { error: `Блок «${String(name)}» визначено двічі: залиш одне «визначити»` };
			defined.add(name);
		}
		if (block.opcode === "event_whenflagclicked") hasStart = true;
		if (!attached(id)) continue;
		blocks += variablesIn(block);
		if (block.opcode !== "event_whenflagclicked" && block.shadow !== true && !isNumberShadow(block.opcode)) blocks++;
	}
	return {
		blocks,
		hasStart
	};
};
var resultOf = (level, session, blocks, extra = {}) => {
	const passed = session.reason === null && allGoalsMet(level, session.world);
	return {
		levelId: level.id,
		passed,
		stars: passed ? starsFor(level, blocks) : 0,
		blocks,
		collected: session.world.totalCrystals - session.world.crystals.size,
		totalCrystals: session.world.totalCrystals,
		reason: passed ? null : session.reason ?? "goalsNotMet",
		frames: session.frames,
		world: session.world,
		...extra
	};
};
// src/core/hero.ts
/** The hero's actions, in palette order. */
var HERO_ACTIONS = [
	"move",
	"turnLeft",
	"turnRight",
	"collect",
	"attack",
	"store",
	"wait",
	"pull",
	"sow",
	"feed",
	"chop",
	"water",
	"build"
];
/** Each question and how the world answers it. */
var HERO_SENSORS = {
	wallAhead,
	onCrystal,
	atFinish,
	enemyAhead,
	trapAhead,
	handsFull,
	atStorehouse,
	onLever,
	leverOn,
	bedEmpty,
	sheepHungry,
	woodAhead,
	ripeAhead,
	itemAhead,
	atSite
};
var SENSOR_NAMES = Object.keys(HERO_SENSORS);
var ACTION_BY_OPCODE = new Map(HERO_ACTIONS.map((a) => [opcodeOf(a), a]));
var SENSOR_BY_OPCODE = new Map(SENSOR_NAMES.map((s) => [opcodeOf(s), s]));
/** The action of a hero block, such as `hero_move`, or undefined for any other block. */
var actionOfOpcode = (opcode) => ACTION_BY_OPCODE.get(opcode);
/** The question of a hero block, such as `hero_wallAhead`, or undefined for any other block. */
var sensorOfOpcode = (opcode) => SENSOR_BY_OPCODE.get(opcode);
/** A new run of the level: the hero at the start, nothing done yet. */
var newSession = (level) => ({
	world: startWorld(level),
	frames: [],
	done: false,
	reason: null
});
/**
* The hero does one action, the enemies take their turn, and the frame is written down. Returns true when the run
* is over after it: the goals are met, the hero crashed, fell, ran out of steps or hearts, or did too many actions.
* The caller then stops the program.
*/
var heroAct = (level, session, action, source) => {
	if (session.done) return true;
	const { world, outcome, events } = applyAction(session.world, action);
	session.world = world;
	session.frames.push({
		action,
		outcome,
		blockId: source.blockId,
		events,
		goals: goalStatus(level, world),
		world,
		...source.line === void 0 ? {} : { line: source.line },
		...source.counter === void 0 ? {} : { counter: source.counter },
		...source.boxes === void 0 ? {} : { boxes: source.boxes }
	});
	const fatal = fatalReason(outcome);
	if (fatal !== null) return end(session, fatal);
	if (level.turns !== void 0) {
		if (session.frames.length >= level.turns) return end(session, null);
	} else if (allGoalsMet(level, world)) return end(session, null);
	if (world.hearts === 0) return end(session, "defeated");
	if (session.frames.length >= 1e3) return end(session, "tooLong");
	return false;
};
/** A program alone on a level: its actions are the hero's (`heroAct`). */
var soloStage = (level) => {
	const session = newSession(level);
	return {
		session,
		act: (action, source) => heroAct(level, session, action, source)
	};
};
/** Runs a program to its end, alone on its level. */
var runAlone = (run) => {
	let step = run.next(false);
	while (step.done !== true) step = run.next(false);
	return step.value;
};
/** The answer to a question about the world as it is now. */
var heroSense = (session, probe) => typeof probe === "string" ? HERO_SENSORS[probe](session.world) : itemIs(session.world, probe.itemIs);
/** «скільки ‹…› у коморі»: a number, what lies in the barn now. */
var heroCount = (session, kind) => stockOf(session.world, kind);
var end = (session, reason) => {
	session.done = true;
	session.reason = reason;
	return true;
};
// src/core/fields.ts
/**
* Levels with more than one field. The same program runs on each field, and the level passes only when every field
* passes: a student who learned the steps of one map by heart has to think in loops and questions instead.
*/
/** Fields a level can have, its own map included. More would make a run long to watch. */
var MAX_FIELDS = 4;
/** A field as a level of its own: the same blocks, goals and stars on the field's map. */
var fieldLevel = (level, field) => {
	const { fields: _fields, enemies: _enemies, dir, maxSteps, scene, inputs, prints, ...rest } = level;
	const fieldDir = field.dir ?? dir;
	const fieldSteps = field.maxSteps ?? maxSteps;
	const fieldScene = field.scene ?? scene;
	const fieldInputs = field.inputs ?? inputs;
	const fieldPrints = field.prints ?? prints;
	return {
		...rest,
		map: field.map,
		...fieldDir === void 0 ? {} : { dir: fieldDir },
		...fieldSteps === void 0 ? {} : { maxSteps: fieldSteps },
		...fieldScene === void 0 ? {} : { scene: fieldScene },
		...field.enemies === void 0 ? {} : { enemies: field.enemies },
		...fieldInputs === void 0 ? {} : { inputs: fieldInputs },
		...fieldPrints === void 0 ? {} : { prints: fieldPrints }
	};
};
/** The fields of a level as levels, its own map first. A level without `fields` has one field: itself. */
var levelFields = (level) => {
	const extra = level.fields ?? [];
	if (extra.length === 0) return [level];
	const { fields: _fields, ...first } = level;
	return [first, ...extra.slice(0, 3).map((f) => fieldLevel(level, f))];
};
/** How many fields a level has, its own map included. */
var fieldCount = (level) => levelFields(level).length;
/**
* One grade from the runs of every field, in field order. The program passes when every field passes; the frames are
* those of the first field that failed, or of the first field when all passed. With more than one field the result
* names the field its frames are from (`field`) and which fields passed (`fields`). One field gives its run as it is.
*/
var combineFields = (results) => {
	const first = results[0];
	if (first === void 0) throw new Error("combineFields needs the run of at least one field");
	if (results.length === 1) return first;
	const fields = results.map((r) => r.passed);
	const failed = fields.indexOf(false);
	const field = failed === -1 ? 0 : failed;
	return {
		...results[field] ?? first,
		field,
		fields
	};
};
// src/core/book.ts
/** Pages a new book has. */
var BOOK_PAGES = 3;
/** The start of the ids the blocks of a page get in a run: `eb-book-2-…` is a block of the third page. */
var BOOK_ID_PREFIX = "eb-book-";
var isRecord$4 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var opcodeOf$1 = (block) => isRecord$4(block) && typeof block.opcode === "string" ? block.opcode : null;
/** The block ids an input holds: the block in it and its shadow. */
var inputIds$1 = (input) => Array.isArray(input) ? input.slice(1).filter((x) => typeof x === "string") : [];
/** The prototype of a «визначити»: the block in its `custom_block` input. */
var prototypeOf = (program, definition) => {
	if (!isRecord$4(definition) || !isRecord$4(definition.inputs)) return null;
	const id = inputIds$1(definition.inputs.custom_block)[0];
	const prototype = id === void 0 ? void 0 : program[id];
	return isRecord$4(prototype) && prototype.opcode === "procedures_prototype" ? prototype : null;
};
var proccodeIn = (block) => block !== null && isRecord$4(block.mutation) && typeof block.mutation.proccode === "string" ? block.mutation.proccode : null;
var listIn = (block, key) => {
	const text = block !== null && isRecord$4(block.mutation) ? block.mutation[key] : void 0;
	if (typeof text !== "string") return [];
	try {
		const list = JSON.parse(text);
		return Array.isArray(list) ? list.map(String) : [];
	} catch {
		return [];
	}
};
/** The «визначити» hats of a program, by the proccode of their block, the first one of each. */
var definitionsOf = (program) => {
	const found = /* @__PURE__ */ new Map();
	for (const [id, block] of Object.entries(program)) {
		if (opcodeOf$1(block) !== "procedures_definition") continue;
		const proccode = proccodeIn(prototypeOf(program, block));
		if (proccode !== null && !found.has(proccode)) found.set(proccode, id);
	}
	return found;
};
/** The own blocks a program defines, by proccode («пройти %s»). */
var definedBlocks = (program) => [...definitionsOf(program).keys()];
/** The own blocks a program calls, by proccode, each once. */
var calledBlocks = (program) => [...new Set(Object.values(program).filter((b) => opcodeOf$1(b) === CALL_OPCODE).map((b) => proccodeIn(b)).filter((p) => p !== null))];
/** What a page holds, or null when it holds no «визначити» (stored data can be anything). */
var pageInfo = (page) => {
	const [entry] = definitionsOf(page);
	if (entry === void 0) return null;
	const [proccode, id] = entry;
	const prototype = prototypeOf(page, page[id]);
	return {
		proccode,
		name: procedureTitle(proccode),
		params: listIn(prototype, "argumentnames"),
		ids: listIn(prototype, "argumentids")
	};
};
/** The pages of a book that hold a block, each block once: what stored data keeps of a book. */
var cleanBook = (book) => {
	const seen = /* @__PURE__ */ new Set();
	return book.filter((page) => {
		const info = pageInfo(page);
		if (info === null || seen.has(info.proccode)) return false;
		seen.add(info.proccode);
		return true;
	});
};
/** The «визначити» script of one own block of a program, as a page: the hat and every block under and inside it. */
var pageOf = (program, proccode) => {
	const start = definitionsOf(program).get(proccode);
	if (start === void 0) return null;
	const page = {};
	const visit = (id) => {
		if (typeof id !== "string" || Object.hasOwn(page, id) || !Object.hasOwn(program, id)) return;
		const block = program[id];
		page[id] = block;
		if (!isRecord$4(block)) return;
		visit(block.next);
		if (isRecord$4(block.inputs)) for (const input of Object.values(block.inputs)) for (const inner of inputIds$1(input)) visit(inner);
	};
	visit(start);
	return page;
};
/** The book with `page`: it takes the place of the page of the same block, or a free page. Null when the book is full. */
var writePage = (book, page, size) => {
	const proccode = pageInfo(page)?.proccode;
	if (proccode === void 0) return null;
	const at = book.findIndex((p) => pageInfo(p)?.proccode === proccode);
	if (at >= 0) return book.map((p, i) => i === at ? page : p);
	return book.length < size ? [...book, page] : null;
};
/** The book without the page of a block. */
var tearPage = (book, proccode) => book.filter((p) => pageInfo(p)?.proccode !== proccode);
/** The pages a program uses from the book: those of blocks it calls and does not define itself. */
var pagesUsed = (program, book) => {
	const own = new Set(definedBlocks(program));
	const called = new Set(calledBlocks(program));
	return book.map(pageInfo).filter((p) => p !== null && called.has(p.proccode) && !own.has(p.proccode));
};
/**
* The program with the pages of the book it does not define itself, ready to run. The blocks of a page get ids of their
* own, so they never meet the ids of the program, and a variable of a page is the program's variable of that name.
*/
var withLibrary = (program, book) => {
	if (book === void 0 || book.length === 0) return program;
	const own = new Set(definedBlocks(program));
	const variableIds = new Map(programVariables(program).map((v) => [v.name, v.id]));
	const joined = { ...program };
	book.forEach((page, i) => {
		const info = pageInfo(page);
		if (info === null || own.has(info.proccode)) return;
		own.add(info.proccode);
		const idOf = (id) => Object.hasOwn(page, id) ? `${BOOK_ID_PREFIX}${i}-${id}` : id;
		const variable = (name, id) => typeof name === "string" ? variableIds.get(name) ?? id : id;
		const input = (value) => {
			if (!Array.isArray(value)) return value;
			return value.map((x, j) => {
				if (j === 0) return x;
				if (typeof x === "string") return idOf(x);
				if (Array.isArray(x) && x[0] === 12) return [
					x[0],
					x[1],
					variable(x[1], x[2]),
					...x.slice(3)
				];
				return x;
			});
		};
		for (const [id, block] of Object.entries(page)) {
			if (Array.isArray(block)) {
				joined[idOf(id)] = block[0] === 12 ? [
					block[0],
					block[1],
					variable(block[1], block[2]),
					...block.slice(3)
				] : block;
				continue;
			}
			if (!isRecord$4(block)) continue;
			const fields = block.fields;
			joined[idOf(id)] = {
				...block,
				next: typeof block.next === "string" ? idOf(block.next) : block.next,
				parent: typeof block.parent === "string" ? idOf(block.parent) : block.parent,
				...isRecord$4(block.inputs) ? { inputs: Object.fromEntries(Object.entries(block.inputs).map(([k, v]) => [k, input(v)])) } : {},
				...isRecord$4(fields) && Array.isArray(fields.VARIABLE) ? { fields: {
					...fields,
					VARIABLE: [
						fields.VARIABLE[0],
						variable(fields.VARIABLE[0], fields.VARIABLE[1]),
						...fields.VARIABLE.slice(2)
					]
				} } : {}
			};
		}
	});
	return joined;
};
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
var kindOf$1 = (v) => {
	const type = pythonType(v);
	return type === "int" || type === "float" || type === "str" || type === "bool" || type === "list" ? type : null;
};
/** The boxes of a program now: its variables that hold data, in the order they were made. The hero is not a box. */
var boxesOf = (globals) => [...globals].flatMap(([name, v]) => {
	const kind = kindOf$1(v);
	if (kind === null || name.startsWith("_")) return [];
	return [{
		name,
		value: typeof v === "string" ? `"${v}"` : isList(v) || typeof v !== "object" ? repr(v) : "",
		kind
	}];
});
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
// src/core/judge.ts
/**
* Runs a program without the VM: a small interpreter for the blocks a level can have. Synchronous and pure,
* so the browser and the server get the same result, and a server does not need scratch-vm.
*
* It follows the Scratch 3 sequencer. Each «коли прапорець натиснуто» script is a thread with a stack of frames,
* as in the VM. A pass steps every thread in turn; a thread runs until the end of a loop iteration (or a custom
* block that calls itself), then gives the turn to the next thread.
* The tests compare it with the VM (`run.ts`) on many programs.
*/
/** Passes before a run stops as too long: the VM limit (MAX_FRAMES frames of PASSES_PER_FRAME passes). */
var MAX_PASSES = MAX_FRAMES * 20;
/** Blocks executed in one run. A program can go over it only with a damaged `next` that makes a circle. */
var MAX_STEPS = 2e5;
/**
* Custom blocks running inside each other. Only blocks that call themselves or each other go deep; the VM has no
* limit. With own blocks («Створити блок») a cycle can make several calls for one action, so the limit leaves room
* for that many: a run that acts ends at MAX_ACTIONS before this limit.
*/
var MAX_CALL_DEPTH = MAX_ACTIONS * 10;
/** Enclosing blocks the VM looks through to tell that a custom block calls itself (`Thread.isRecursiveCall`). */
var RECURSION_LOOKBACK = 6;
var newFrame = (id, depth, calls) => ({
	id,
	isLoop: false,
	loopCounter: void 0,
	depth,
	calls,
	params: null
});
/** A list the mutation of a custom block keeps as JSON text: its argument ids, names or defaults. */
var listOf$1 = (mutation, key) => {
	const text = isRecord$3(mutation) ? mutation[key] : void 0;
	try {
		const list = typeof text === "string" ? JSON.parse(text) : [];
		return Array.isArray(list) ? list : [];
	} catch {
		return [];
	}
};
/** The run stops: the hero is done, a limit is reached, or the program is damaged. */
var Stop = class {
	reason;
	constructor(reason) {
		this.reason = reason;
	}
};
var isRecord$3 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
/** Scratch `Cast.toNumber`: a text that is not a number is 0. */
var toNumber = (value) => {
	if (typeof value === "number") return Number.isNaN(value) ? 0 : value;
	if (typeof value === "boolean") return value ? 1 : 0;
	const n = Number(value);
	return Number.isNaN(n) ? 0 : n;
};
/** A text Scratch reads as a number: not empty and not only spaces (`Cast.isWhiteSpace`). */
var numeric = (value) => {
	if (typeof value === "number") return Number.isNaN(value) ? null : value;
	if (typeof value === "boolean") return value ? 1 : 0;
	const text = String(value);
	if (text.trim() === "") return null;
	const n = Number(text);
	return Number.isNaN(n) ? null : n;
};
/** Scratch `Cast.compare`: numbers as numbers, anything else as text without case. Below 0, 0 or above 0. */
var scratchCompare = (a, b) => {
	const x = numeric(a);
	const y = numeric(b);
	if (x !== null && y !== null) return x - y;
	const s = String(a).toLowerCase();
	const t = String(b).toLowerCase();
	return s < t ? -1 : s > t ? 1 : 0;
};
/**
* Runs a program on one field: the map of `level` only, without its other `fields`. The rules of the game live
* here; `judgeProgram` runs it on every field of a level.
*/
var judgeField = (level, own) => runAlone(blocksRun(level, own, soloStage(level)));
/**
* The run of a block program on a stage: alone on a level, or one worker of a crew. It gives the turn away after
* each action (`ProgramSteps`).
*/
function* blocksRun(level, own, stage) {
	const { session } = stage;
	const checked = checkProgram(level, own);
	if ("error" in checked) return resultOf(level, {
		...session,
		reason: "badProgram"
	}, 0, { detail: checked.error });
	if (!checked.hasStart) return resultOf(level, {
		...session,
		reason: "noStart"
	}, checked.blocks);
	const program = withLibrary(own, level.library);
	/** What an input holds: a block id, a primitive `[type, value]`, or nothing. */
	const inputOf = (block, name) => {
		if (!isRecord$3(block.inputs)) return null;
		const input = block.inputs[name];
		return Array.isArray(input) ? input[1] : null;
	};
	const blockAt = (id) => {
		if (typeof id !== "string" || !Object.hasOwn(program, id)) return null;
		const block = program[id];
		if (!isRecord$3(block) || typeof block.opcode !== "string") return null;
		return {
			opcode: block.opcode,
			next: block.next,
			inputs: block.inputs,
			fields: block.fields,
			topLevel: block.topLevel,
			mutation: block.mutation
		};
	};
	const proccodeOf = (block) => block !== null && isRecord$3(block.mutation) ? block.mutation.proccode : void 0;
	/** Custom blocks by name: the first «визначити» with that name, as the VM finds it. */
	const definitions = /* @__PURE__ */ new Map();
	for (const [id] of Object.entries(program)) {
		const block = blockAt(id);
		if (block === null || block.opcode !== "procedures_definition") continue;
		const prototype = blockAt(inputOf(block, "custom_block"));
		const name = proccodeOf(prototype);
		if (name === void 0 || definitions.has(name)) continue;
		const mutation = prototype?.mutation;
		definitions.set(name, {
			id,
			names: listOf$1(mutation, "argumentnames"),
			ids: listOf$1(mutation, "argumentids"),
			defaults: listOf$1(mutation, "argumentdefaults")
		});
	}
	const variables = new Map([...level.blocks.includes("counter") ? [[COUNTER_ID, {
		name: COUNTER_NAME,
		value: 0
	}]] : [], ...programVariables(program).map((v) => [v.id, {
		name: v.name,
		value: 0
	}])]);
	const variable = (field) => {
		const [name, id] = Array.isArray(field) ? field : [];
		const byId = variables.get(id);
		if (byId !== void 0) return byId;
		for (const v of variables.values()) if (v.name === name) return v;
		const created = {
			name,
			value: 0
		};
		variables.set(id, created);
		return created;
	};
	const fieldOf = (block, name) => isRecord$3(block.fields) ? block.fields[name] : void 0;
	const counted = level.blocks.includes("counter");
	const shown = level.blocks.includes("variables");
	const boxesNow = () => blockBoxes([...variables.values()].map((v) => ({
		name: String(v.name),
		value: v.value
	})));
	/** The calls of custom blocks with parameters: each block with the values it got, once (`RunResult.calls`). */
	const calls = /* @__PURE__ */ new Set();
	/** The blocks of «Книга команд» the program called, by their words (`RunResult.bookCalls`). */
	const bookCalls = /* @__PURE__ */ new Set();
	/** The thread that runs now: a parameter reads its stack. */
	let current = [];
	let steps = 0;
	const step = () => {
		if (++steps > 2e5) throw new Stop("tooLong");
	};
	function* act(action, blockId) {
		const counter = counted ? { counter: String(variable([COUNTER_NAME, COUNTER_ID]).value) } : {};
		const boxes = shown ? { boxes: boxesNow() } : {};
		if (stage.act(action, {
			blockId,
			...counter,
			...boxes
		})) throw new Stop(session.reason);
		if (yield) throw new Stop(session.reason);
	}
	/** A Boolean input: an empty slot is false, as in Scratch. */
	const question = (ref, depth) => {
		if (depth > 300) throw new Stop("badProgram");
		const block = blockAt(ref);
		if (block === null) return false;
		step();
		const sensor = sensorOfOpcode(block.opcode);
		if (sensor !== void 0) return heroSense(session, sensor);
		if (block.opcode === opcodeOf("itemIs")) return heroSense(session, { itemIs: itemOfField(fieldOf(block, ITEM_FIELD)) });
		const comparison = comparisonOfOpcode(block.opcode);
		if (comparison !== void 0) {
			const order = scratchCompare(value(inputOf(block, "OPERAND1")), value(inputOf(block, "OPERAND2")));
			return comparison === ">" ? order > 0 : comparison === "<" ? order < 0 : order === 0;
		}
		switch (block.opcode) {
			case "operator_not": return !question(inputOf(block, "OPERAND"), depth + 1);
			case "operator_and": return question(inputOf(block, "OPERAND1"), depth + 1) && question(inputOf(block, "OPERAND2"), depth + 1);
			case "operator_or": return question(inputOf(block, "OPERAND1"), depth + 1) || question(inputOf(block, "OPERAND2"), depth + 1);
			default: return false;
		}
	};
	/** A parameter of the custom block that runs: the nearest frame with parameters, or 0 (`Thread.getParam`). */
	const param = (name) => {
		for (let i = current.length - 1; i >= 0; i--) {
			const params = current[i]?.params ?? null;
			if (params === null) continue;
			return typeof name === "string" && params.has(name) ? params.get(name) : 0;
		}
		return 0;
	};
	/** What a number or text slot gives: a primitive, a shadow with the number, a variable, a parameter or a question. */
	const value = (ref) => {
		if (Array.isArray(ref)) return ref[0] === 12 ? variable([ref[1], ref[2]]).value : ref[1];
		const block = blockAt(ref);
		if (block === null) return "";
		if (block.opcode === "data_variable") return variable(fieldOf(block, "VARIABLE")).value;
		if (block.opcode === "argument_reporter_string_number") {
			const field = fieldOf(block, "VALUE");
			return param(Array.isArray(field) ? field[0] : void 0);
		}
		if (block.opcode === opcodeOf("stock")) {
			step();
			return heroCount(session, stockOfField(fieldOf(block, ITEM_FIELD)));
		}
		const field = fieldOf(block, "NUM") ?? fieldOf(block, "TEXT");
		if (Array.isArray(field)) return field[0];
		return question(ref, 0);
	};
	/** The count of «повторити», taken once when the loop starts, as in Scratch. */
	const count = (block) => Math.round(toNumber(value(inputOf(block, "TIMES"))));
	/** Does the VM see this call as a custom block calling itself (`Thread.isRecursiveCall`)? Then it yields. */
	const recursive = (thread, name) => {
		for (let i = thread.length - 2, looked = 0; i >= 0 && looked < RECURSION_LOOKBACK; i--, looked++) {
			const block = blockAt(thread[i]?.id);
			if (block !== null && block.opcode === "procedures_call" && proccodeOf(block) === name) return true;
		}
		return false;
	};
	/** Puts a branch of the block on top of the stack, as `startBranch` does. */
	const branch = (thread, frame, block, input, isLoop) => {
		if (frame.depth >= 300) throw new Stop("badProgram");
		frame.isLoop = isLoop;
		thread.push(newFrame(inputOf(block, input), frame.depth + 1, frame.calls));
		return "pushed";
	};
	/** Runs the block on top of the stack. */
	function* execute(thread, frame, block, id) {
		const action = actionOfOpcode(block.opcode);
		if (action !== void 0) {
			yield* act(action, id);
			return "next";
		}
		switch (block.opcode) {
			case "control_repeat":
				frame.loopCounter ??= count(block);
				frame.loopCounter--;
				return frame.loopCounter >= 0 ? branch(thread, frame, block, "SUBSTACK", true) : "next";
			case "control_forever": return branch(thread, frame, block, "SUBSTACK", true);
			case "control_repeat_until": return question(inputOf(block, "CONDITION"), 0) ? "next" : branch(thread, frame, block, "SUBSTACK", true);
			case "control_if": return question(inputOf(block, "CONDITION"), 0) ? branch(thread, frame, block, "SUBSTACK", false) : "next";
			case "control_if_else": return branch(thread, frame, block, question(inputOf(block, "CONDITION"), 0) ? "SUBSTACK" : "SUBSTACK2", false);
			case SET_OPCODE:
				variable(fieldOf(block, "VARIABLE")).value = value(inputOf(block, "VALUE"));
				return "next";
			case CHANGE_OPCODE: {
				const v = variable(fieldOf(block, "VARIABLE"));
				v.value = toNumber(v.value) + toNumber(value(inputOf(block, "VALUE")));
				return "next";
			}
			case CALL_OPCODE: {
				const name = proccodeOf(block);
				const definition = definitions.get(name);
				if (definition === void 0) return "next";
				if (frame.calls >= MAX_CALL_DEPTH) throw new Stop("tooLong");
				const args = definition.ids.map((argId, i) => isRecord$3(block.inputs) && typeof argId === "string" && Object.hasOwn(block.inputs, argId) ? value(inputOf(block, argId)) : definition.defaults[i]);
				frame.params = new Map(definition.names.map((n, i) => [String(n), args[i]]));
				if (args.length > 0) calls.add(`${procedureTitle(String(name))}(${args.map((a) => String(a)).join(", ")})`);
				if (definition.id.startsWith("eb-book-")) bookCalls.add(procedureTitle(String(name)));
				const yields = recursive(thread, name);
				thread.push(newFrame(definition.id, 0, frame.calls + 1));
				return yields ? "yield" : "pushed";
			}
			default: return "next";
		}
	}
	/** Moves the frame to the next block, as `goToNextBlock` does. */
	const advance = (frame, block) => {
		frame.id = block === null ? null : block.next;
		frame.isLoop = false;
		frame.loopCounter = void 0;
		frame.params = null;
	};
	/** One turn of a thread (`Sequencer.stepThread`). False when the thread is done. */
	function* stepThread(thread) {
		current = thread;
		for (;;) {
			const frame = thread.at(-1);
			if (frame === void 0) return false;
			const block = blockAt(frame.id);
			if (block !== null && typeof frame.id === "string") {
				step();
				const signal = yield* execute(thread, frame, block, frame.id);
				if (signal === "yield") return true;
				if (signal === "next") advance(frame, block);
			}
			while (blockAt(thread.at(-1)?.id) === null) {
				thread.pop();
				const below = thread.at(-1);
				if (below === void 0) return false;
				if (below.isLoop) return true;
				advance(below, blockAt(below.id));
			}
		}
	}
	const threads = Object.entries(program).filter(([id]) => {
		const block = blockAt(id);
		return block !== null && block.opcode === "event_whenflagclicked" && block.topLevel === true;
	}).map(([id]) => [newFrame(id, 0, 0)]);
	try {
		let alive = threads;
		for (let pass = 0; alive.length > 0; pass++) {
			if (pass >= MAX_PASSES) throw new Stop("tooLong");
			const next = [];
			for (const thread of alive) if (yield* stepThread(thread)) next.push(thread);
			alive = next;
		}
	} catch (error) {
		if (!(error instanceof Stop)) throw error;
		if (!session.done) {
			session.reason = error.reason;
			if (error.reason === "badProgram") return resultOf(level, session, checked.blocks, { detail: "Програму пошкоджено: блоки замкнулися в коло" });
		}
	}
	const boxes = shown ? boxesNow() : [];
	return resultOf(level, session, checked.blocks, {
		...boxes.length === 0 ? {} : { boxes },
		...calls.size === 0 ? {} : { calls: [...calls] },
		...bookCalls.size === 0 ? {} : { bookCalls: [...bookCalls] }
	});
}
/** Runs a program on every field of the level (`levelFields`): one result for each field, in order. */
var judgeFields = (level, program) => levelFields(level).map((field) => judgeField(field, program));
/** Grades a program: it passes only when it passes every field of the level (see `combineFields`). */
var judgeProgram = (level, program) => combineFields(judgeFields(level, program));
// src/core/crew.ts
var stepOf = (d) => ({
	action: d.action,
	outcome: d.outcome,
	events: d.events,
	blockId: d.source.blockId,
	...d.source.line === void 0 ? {} : { line: d.source.line }
});
/**
* Runs the day of a crew: `programs[0]` is the hero's, the next ones the helpers', in the order of `level.helpers`.
* The result is the hero's run with a frame for each turn (`Frame.crew` has the helpers' actions) and every
* worker's own run in `workers`.
*/
var runCrew = (level, programs) => {
	const turns = level.turns ?? 0;
	let world = startWorld(level);
	const count = Math.min(programs.length, world.crew.length + 1);
	const sessions = Array.from({ length: count }, () => ({
		...newSession(level),
		world
	}));
	let turn = 0;
	let done = [];
	const stageOf = (k) => {
		const session = sessions[k];
		const act = (action, source) => {
			const before = asWorker(world, k);
			const result = heroAction(before, action);
			const fatal = fatalReason(result.outcome);
			const after = fatal === null ? result.world : before;
			world = asWorker(after, k);
			session.world = after;
			session.frames.push({
				action,
				outcome: result.outcome,
				blockId: source.blockId,
				events: result.events,
				goals: goalStatus(level, result.world),
				world: result.world,
				...source.line === void 0 ? {} : { line: source.line },
				...source.counter === void 0 ? {} : { counter: source.counter },
				...source.boxes === void 0 ? {} : { boxes: source.boxes }
			});
			done[k] = {
				action,
				outcome: result.outcome,
				events: result.events,
				source
			};
			if (fatal !== null || turn >= turns - 1) {
				session.done = true;
				session.reason = fatal;
				return true;
			}
			return false;
		};
		return {
			session,
			act
		};
	};
	const runs = programs.slice(0, count).map((program, k) => program(stageOf(k)));
	const results = runs.map(() => null);
	const frames = [];
	/** Lets a worker's program go on to its next action, or to its end. */
	const resume = (k, over) => {
		const run = runs[k];
		if (run === void 0 || results[k] !== null) return;
		const session = sessions[k];
		if (!over) session.world = asWorker(world, k);
		const step = run.next(over);
		if (step.done === true) results[k] = step.value;
	};
	for (; turn < turns && results.some((r) => r === null); turn++) {
		done = runs.map(() => null);
		for (let k = 0; k < runs.length; k++) resume(k, false);
		if (done.every((d) => d === null)) break;
		const after = worldTurn(world);
		world = after.world;
		const hero = done[0] ?? null;
		frames.push({
			action: hero?.action ?? "wait",
			outcome: hero?.outcome ?? "waited",
			blockId: hero?.source.blockId ?? null,
			events: [...hero?.events ?? [], ...after.events],
			goals: goalStatus(level, world),
			world,
			...hero?.source.line === void 0 ? {} : { line: hero.source.line },
			crew: done.slice(1).map((d) => d === null ? null : stepOf(d))
		});
		if (world.hearts === 0) {
			const hero0 = sessions[0];
			if (hero0 !== void 0 && results[0] === null) {
				hero0.done = true;
				hero0.reason = "defeated";
			}
			break;
		}
	}
	for (let k = 0; k < runs.length; k++) {
		const session = sessions[k];
		if (results[k] === null && !session.done) session.done = true;
		resume(k, true);
	}
	const workers = results.map((r, k) => r ?? emptyResult(level, sessions[k]));
	return {
		...workers[0] ?? emptyResult(level, newSession(level)),
		frames,
		world,
		workers
	};
};
/** A run that gave no result: it cannot happen with `blocksRun` and `pythonRun`, which always return one. */
var emptyResult = (level, session) => ({
	levelId: level.id,
	passed: false,
	stars: 0,
	blocks: 0,
	collected: 0,
	totalCrystals: session.world.totalCrystals,
	reason: session.reason,
	frames: session.frames,
	world: session.world
});
// src/levels/index.ts
/**
* The course in the order a student plays it, chapter by chapter (see `chapters.ts`): steps and turns, loops,
* branches, the loop with a condition, traps and few steps, enemies, the counter and custom blocks (functions). In each chapter a new idea comes first,
* then practice, then a challenge. The ids keep their old grade prefix: saved progress refers to them.
* Together they tell one story, **Рік у селі**, from autumn through winter and spring to summer: each level gives the
* hero a reason to go somewhere.
* The reference solution of each level is in `solutions.ts`.
*/
/** The hero's house: its door opens onto the start cell (1, 1) of a level. */
var HOME$1 = {
	kind: "house",
	x: -.5,
	y: -2
};
var levels = [
	{
		id: "g3-steps",
		tier: "intro",
		title: "Холодна хата",
		task: ["Надворі холодно, а в хаті згасла піч.", "Склади команди руху вперед. Доведи героя до дровітні та візьми дрова."],
		map: [
			"#######",
			"#S...c#",
			"#######"
		],
		blocks: ["move", "collect"],
		goals: [{ type: "crystals" }],
		stars: {
			three: 5,
			two: 7
		},
		hint: "Порахуй клітинки до дров: стільки разів потрібен блок **крок уперед**.",
		hints: [
			"Скільки клітинок від героя до дров?",
			"Кожен **крок уперед** — це одна клітинка. Коли герой стоїть на дровах, постав **взяти**.",
			"крок уперед\nкрок уперед\n_\n_\nвзяти"
		],
		gift: {
			name: "Чоботи мандрівника",
			skill: "**крок уперед** і **взяти**: герой ходить і бере речі."
		},
		scene: {
			theme: "autumn",
			item: "wood",
			props: [HOME$1, {
				kind: "woodshed",
				x: 4,
				y: -1
			}],
			npcs: [{
				who: "kid",
				x: 3,
				y: 2
			}]
		}
	},
	{
		id: "g3-turn",
		tier: "practice",
		title: "Дровітня за рогом",
		task: ["Решта дров лежить за рогом.", "Дійди до повороту, поверни в потрібний бік, пройди до дров і візьми їх."],
		map: [
			"#####",
			"#S..#",
			"###.#",
			"###c#",
			"#####"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"collect"
		],
		goals: [{ type: "crystals" }],
		stars: {
			three: 6,
			two: 8
		},
		hint: "Герой повертається на місці. Після повороту він іде туди, куди дивиться.",
		hints: [
			"Куди треба повернути на розі: праворуч чи ліворуч?",
			"Іди до рогу, поверни праворуч, спустись униз і візьми дрова.",
			"крок уперед\nкрок уперед\nповорот _\n_\n_\nвзяти"
		],
		gift: {
			name: "Компас",
			skill: "**поворот ліворуч** і **поворот праворуч**: герой повертає."
		},
		scene: {
			theme: "autumn",
			item: "wood",
			props: [HOME$1, {
				kind: "woodshed",
				x: 4,
				y: 2
			}]
		}
	},
	{
		id: "g3-gate",
		tier: "practice",
		title: "Хвіртка",
		task: ["Надворі темніє, пора додому.", "Доведи героя до дверей хати: дійди до повороту, поверни ліворуч і продовжуй рух."],
		map: [
			"#####",
			"###F#",
			"###.#",
			"#S..#",
			"#####"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 5,
			two: 7
		},
		hint: "Спершу два кроки, потім поворот ліворуч і ще два кроки.",
		hints: [
			"Де стежка звертає? Скільки кроків до цього місця?",
			"Іди до рогу, там поверни ліворуч і йди вгору до хати.",
			"крок уперед\nкрок уперед\nповорот _\n_\n_"
		],
		scene: {
			theme: "autumn",
			finish: "home",
			props: [{
				kind: "house",
				x: 1.5,
				y: -2
			}]
		}
	},
	{
		id: "g3-logs",
		tier: "practice",
		title: "Два поліна",
		task: ["Вітер розкидав два поліна біля дровітні: одне на прямій стежці, друге за рогом.", "Склади маршрут і збери обидва поліна."],
		map: [
			"########",
			"#S.c...#",
			"######.#",
			"######c#",
			"########"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"collect"
		],
		goals: [{ type: "crystals" }],
		stars: {
			three: 10,
			two: 13
		},
		hint: "Візьми перше поліно, дійди до кінця стежки, поверни праворуч і йди до другого.",
		hints: [
			"Яке поліно ближче? Почни з нього.",
			"Візьми перше поліно, дійди до кінця стежки, поверни праворуч і спустись до другого.",
			"крок уперед\nкрок уперед\nвзяти\nкрок уперед\n_\n_\nповорот _\n_\n_\nвзяти"
		],
		scene: {
			theme: "autumn",
			item: "wood",
			props: [HOME$1, {
				kind: "woodshed",
				x: 6,
				y: -1
			}]
		}
	},
	{
		id: "g3-finish",
		tier: "practice",
		title: "До джерела",
		task: ["У хаті вже тепло, тепер потрібна вода на чай.", "Склади послідовність кроків і поворотів, щоб герой дістався джерела."],
		map: [
			"#######",
			"#S.####",
			"##.####",
			"##...F#",
			"#######"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 8,
			two: 10
		},
		hint: "Перед кожним поворотом подумай, куди дивиться герой: праворуч для нього — це його права рука.",
		hints: [
			"Куди дивиться герой після кожного повороту?",
			"Крок, поворот праворуч і вниз; потім поворот ліворуч і до джерела. Праворуч і ліворуч рахуй від героя, а не від себе.",
			"крок уперед\nповорот праворуч\nкрок уперед\n_\nповорот _\n_\n_\n_"
		],
		scene: {
			theme: "autumn",
			finish: "well",
			props: [HOME$1]
		}
	},
	{
		id: "g3-zigzag",
		tier: "challenge",
		title: "Звивиста стежка",
		task: ["Друзі чекають біля кінця звивистої стежки.", "Доведи героя до мети, чергуючи кроки й повороти. Не виходь за межі стежки."],
		map: [
			"#######",
			"#S.####",
			"##..###",
			"###..##",
			"####.F#",
			"#######"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 13,
			two: 16
		},
		hint: "Крок, праворуч, крок, ліворуч — і так знову. Помічаєш, що дії повторюються?",
		hints: [
			"Подивись на стежку: які кроки й повороти йдуть по черзі?",
			"Стежка — це сходинки: крок, праворуч, крок, ліворуч. Так тричі, а в кінці ще крок.",
			"крок уперед\nповорот праворуч\nкрок уперед\nповорот ліворуч\n_ (ще двічі те саме)\nкрок уперед"
		],
		scene: {
			theme: "autumn",
			npcs: [{
				who: "girl",
				x: 6,
				y: 3
			}]
		}
	},
	{
		id: "g4-road",
		tier: "intro",
		title: "Дорога до лісу",
		task: ["Дідусь поставив вказівник наприкінці довгої прямої дороги.", "Порахуй клітинки до вказівника. Використай цикл із заданою кількістю повторень, щоб герой дійшов до мети."],
		map: [
			"##############",
			"#S..........F#",
			"##############"
		],
		blocks: ["move", "repeat"],
		goals: [{ type: "finish" }],
		stars: {
			three: 2,
			two: 4
		},
		hint: "Порахуй клітинки до вказівника і впиши це число в **повторити**.",
		hints: [
			"Скільки клітинок до вказівника?",
			"Поклади один **крок уперед** у **повторити** і впиши туди кількість кроків.",
			"повторити _ разів\n   крок уперед"
		],
		gift: {
			name: "Барабан",
			skill: "**повторити**: герой робить те саме кілька разів."
		},
		scene: {
			theme: "autumn",
			npcs: [{
				who: "grandpa",
				x: 12,
				y: 2
			}]
		}
	},
	{
		id: "g4-repeat",
		tier: "intro",
		title: "Гриби для пирога",
		task: ["На стежці лежать п'ять грибів для бабусиного пирога.", "Збери всі гриби. Знайди послідовність команд, яка повторюється, та використай цикл."],
		map: [
			"#############",
			"#S.c.c.c.c.c#",
			"#############"
		],
		blocks: [
			"move",
			"collect",
			"repeat"
		],
		goals: [{ type: "crystals" }],
		stars: {
			three: 4,
			two: 10
		},
		hint: "Знайди дії, які повторюються: **крок, крок, взяти**. Поклади їх у **повторити**.",
		hints: [
			"Що герой робить біля кожного гриба?",
			"Два кроки й **взяти** — це одна порція. Скільки грибів, стільки разів її і повтори.",
			"повторити _ разів\n   крок уперед\n   _\n   взяти"
		],
		scene: {
			theme: "autumn",
			item: "apple",
			props: [HOME$1]
		}
	},
	{
		id: "g4-corner",
		tier: "practice",
		title: "Хата лісника",
		task: ["Лісник залишив дрова біля своєї хати.", "Дійди до повороту, поверни праворуч, дійди до дров і візьми їх. Для двох прямих ділянок використай цикли."],
		map: [
			"#########",
			"#S......#",
			"#######.#",
			"#######.#",
			"#######.#",
			"#######c#",
			"#########"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"collect",
			"repeat"
		],
		goals: [{ type: "crystals" }],
		stars: {
			three: 6,
			two: 9
		},
		hint: "Один **повторити** для кроків праворуч, поворот, і другий **повторити** для кроків униз.",
		hints: [
			"Скільки кроків праворуч до повороту і скільки вниз?",
			"Два **повторити**: один для кроків праворуч, другий для кроків униз. Між ними поворот.",
			"повторити _ разів\n   крок уперед\nповорот праворуч\nповторити _ разів\n   _\nвзяти"
		],
		scene: {
			theme: "autumn",
			item: "wood",
			props: [{
				kind: "house",
				x: 3,
				y: 2
			}],
			npcs: [{
				who: "hunter",
				x: 6,
				y: 5
			}]
		}
	},
	{
		id: "g4-stairs",
		tier: "practice",
		title: "Пиріг для бабусі",
		task: ["Пиріг готовий, а до бабусиної хати веде стежка зі сходинками.", "Знайди послідовність кроків і поворотів для однієї сходинки. Повтори її в циклі, щоб дійти до хати."],
		map: [
			"#######",
			"#####F#",
			"####..#",
			"###..##",
			"##..###",
			"#S.####",
			"#######"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"repeat"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 5,
			two: 9
		},
		hint: "Одна сходинка — це **крок, ліворуч, крок, праворуч**. Скільки сходинок?",
		hints: [
			"Скільки сходинок до бабусиної хати?",
			"Одна сходинка: крок, ліворуч, крок, праворуч. Поклади її в **повторити**.",
			"повторити _ разів\n   крок уперед\n   поворот ліворуч\n   _\n   _"
		],
		scene: {
			theme: "autumn",
			finish: "grandma",
			props: [{
				kind: "house",
				x: 3.5,
				y: -2
			}]
		}
	},
	{
		id: "g4-sled",
		tier: "practice",
		title: "Гірка для санчат",
		task: ["Друзі чекають біля вказівника на гірці.", "Доведи героя до вказівника. Визнач, які кроки й повороти повторюються, та використай цикл."],
		map: [
			"#########",
			"#S.######",
			"##..#####",
			"###..####",
			"####..###",
			"#####..##",
			"######.F#",
			"#########"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"repeat"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 6,
			two: 9
		},
		hint: "Одна сходинка — **крок, праворуч, крок, ліворуч**. Скільки їх до гірки?",
		hints: [
			"Що повторюється на стежці між кучугурами?",
			"Сходинка: крок, праворуч, крок, ліворуч. Повтори її, а після циклу зроби ще один крок.",
			"повторити _ разів\n   крок уперед\n   поворот праворуч\n   _\n   _\nкрок уперед"
		],
		scene: {
			theme: "winter",
			npcs: [{
				who: "boy",
				x: 8,
				y: 5
			}]
		}
	},
	{
		id: "b-loop",
		tier: "practice",
		title: "Зламаний робот: вогнища",
		task: ["Робот мав розпалити всі вогнища вздовж стежки, але одне пропустив.", "Запусти початкову програму, перевір кількість повторень циклу та виправ помилку. Усі вогнища мають бути розпалені."],
		map: [
			"##############",
			"#S.c.c.c.c.c.c#",
			"##############"
		],
		blocks: [
			"move",
			"collect",
			"repeat"
		],
		goals: [{ type: "crystals" }],
		stars: {
			three: 4,
			two: 6
		},
		hint: "Порахуй вогнища на стежці. А тепер порахуй, скільки разів повторює робот.",
		hints: [
			"Котре вогнище лишилося холодним: перше чи останнє?",
			"Робот робить усе правильно, але повторює на один раз менше, ніж треба. Порахуй вогнища.",
			"повторити _ разів\n   крок уперед\n   крок уперед\n   розпалити"
		],
		scene: {
			theme: "winter",
			item: "campfire"
		},
		broken: { steps: [{
			repeat: 5,
			body: [
				"move",
				"move",
				"collect"
			]
		}] }
	},
	{
		id: "g6-nested",
		tier: "practice",
		title: "Вогнища на ніч",
		task: ["У сутінках потрібно освітити двір.", "Обійди двір і розпали всі вогнища в кутах. Використай вкладені цикли: один для руху вздовж сторони, інший для повторення обходу сторін."],
		map: [
			"######",
			"#S..c#",
			"#.##.#",
			"#.##.#",
			"#c..c#",
			"######"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"collect",
			"repeat"
		],
		goals: [{ type: "crystals" }],
		stars: {
			three: 5,
			two: 9
		},
		hint: "Одна сторона двору — це три кроки, **розпалити** і поворот. Повтори сторону кілька разів.",
		hints: [
			"Що герой робить на одній стороні двору?",
			"Одна сторона: три кроки, **розпалити**, поворот праворуч. Сторін чотири, тож повтори сторону ще одним **повторити**.",
			"повторити _ разів\n   повторити _ разів\n      крок уперед\n   розпалити\n   поворот _"
		],
		scene: {
			theme: "winter",
			item: "campfire",
			props: [HOME$1]
		}
	},
	{
		id: "g4-if",
		tier: "intro",
		title: "Запаси на ставку",
		task: ["Мисливці залишили на льоду запаси для бабусі, але не на кожній клітинці.", "Пройди стежкою та збери всі запаси. Перед збиранням перевіряй, чи є предмет на поточній клітинці."],
		map: [
			"###########",
			"#S.cc.c..c#",
			"###########"
		],
		blocks: [
			"move",
			"collect",
			"repeat",
			"if",
			"onCrystal"
		],
		goals: [{ type: "crystals" }],
		stars: {
			three: 5,
			two: 9
		},
		hint: "У **повторити** зроби крок, а потім перевір: **якщо тут щось є? то взяти**.",
		hints: [
			"Що буде, якщо **взяти** там, де нічого немає? А на другому полі м'ясо лежить інакше.",
			"Після кожного кроку перевір умову **тут щось є?** і бери предмет лише тоді, коли умова істинна. Так програма підійде обом полям.",
			"повторити _ разів\n   крок уперед\n   якщо <тут щось є?> то\n      _"
		],
		gift: {
			name: "Ліхтарик",
			skill: "**якщо … то** і **тут щось є?**: герой дивиться під ноги, перш ніж брати."
		},
		scene: {
			theme: "winter",
			ground: "ice",
			item: "fish"
		},
		fields: [{ map: [
			"###########",
			"#Sc...c.c.#",
			"###########"
		] }, { map: [
			"###########",
			"#S..cc.cc.#",
			"###########"
		] }]
	},
	{
		id: "g4-fence",
		tier: "practice",
		title: "Дрова біля дровітні",
		task: ["Поліна розсипалися вздовж стежки.", "Збери всі поліна. Після кожного кроку перевіряй, чи є поліно під ногами героя, і лише тоді бери його."],
		map: [
			"#########",
			"#S.cc..c#",
			"#######.#",
			"#######c#",
			"#######.#",
			"#######c#",
			"#########"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"collect",
			"repeat",
			"if",
			"onCrystal"
		],
		goals: [{ type: "crystals" }],
		stars: {
			three: 11,
			two: 15
		},
		hint: "У кожному **повторити**: крок, а потім **якщо тут щось є? то взяти**.",
		hints: [
			"Стежка має поворот. Скільки кроків до нього і скільки після?",
			"Два **повторити**, у кожному крок і **якщо тут щось є? то взяти**. Між ними поворот праворуч.",
			"повторити _ разів\n   крок уперед\n   якщо <тут щось є?> то взяти\nповорот праворуч\nповторити _ разів\n   _"
		],
		scene: {
			theme: "winter",
			item: "wood",
			props: [{
				kind: "woodshed",
				x: 3,
				y: -1
			}]
		},
		fields: [{ map: [
			"#########",
			"#S.c.c...#",
			"#######c#",
			"#######.#",
			"#######c#",
			"#######.#",
			"#########"
		] }, { map: [
			"#########",
			"#Sc....c#",
			"#######.#",
			"#######c#",
			"#######c#",
			"#######c#",
			"#########"
		] }]
	},
	{
		id: "g5-snake",
		tier: "intro",
		title: "Навколо гаю",
		task: ["Стежка додому огинає засніжений гай.", "Доведи героя до хати. Повторюй перевірку: якщо попереду стіна, поверни праворуч, інакше зроби крок."],
		map: [
			"########",
			"#.....F#",
			"#.######",
			"#.....S#",
			"########"
		],
		dir: "left",
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"repeat",
			"ifElse",
			"wallAhead"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 5,
			two: 8
		},
		hint: "Блок **якщо… то… інакше** сам вирішує, що робити: повернути чи йти. Залишилось порахувати, скільки разів повторити.",
		hints: [
			"Коли герой має повертати, а коли йти?",
			"Один блок **якщо попереду стіна? то поворот, інакше крок** у **повторити**. Лишилося підібрати число.",
			"повторити _ разів\n   якщо <попереду стіна?> то\n      _\n   інакше\n      _"
		],
		gift: {
			name: "Підзорна труба",
			skill: "**якщо … то … інакше** і **попереду стіна?**: герой бачить, що попереду, і вибирає."
		},
		scene: {
			theme: "winter",
			finish: "home",
			props: [{
				kind: "house",
				x: 4.5,
				y: -2
			}]
		},
		fields: [{
			map: [
				"#######",
				"#....F#",
				"#.#####",
				"#.#####",
				"#.#####",
				"#....S#",
				"#######"
			],
			scene: {
				theme: "winter",
				finish: "home",
				props: [{
					kind: "house",
					x: 3.5,
					y: -2
				}]
			}
		}, {
			map: [
				"#########",
				"#....F###",
				"#.#######",
				"#......S#",
				"#########"
			],
			scene: {
				theme: "winter",
				finish: "home",
				props: [{
					kind: "house",
					x: 3.5,
					y: -2
				}]
			}
		}]
	},
	{
		id: "b-branch",
		tier: "practice",
		title: "Зламаний робот: до джерела",
		task: ["Робот мав дійти до джерела, але зіткнувся з перешкодою.", "Запусти початкову програму. Виправ умовну команду так, щоб робот правильно реагував на стіну й дістався джерела."],
		map: [
			"#######",
			"#S....#",
			"#####.#",
			"#####.#",
			"#F....#",
			"#######"
		],
		blocks: [
			"move",
			"turnRight",
			"repeat",
			"ifElse",
			"wallAhead"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 5,
			two: 7
		},
		hint: "Що треба робити, коли попереду стіна: йти чи повернути? А що робить робот?",
		hints: [
			"Подивись, що робить робот, коли перед ним стіна.",
			"У **якщо попереду стіна?** гілки переплутані: біля стіни треба повертати, а без неї йти.",
			"повторити … разів\n   якщо <попереду стіна?> то\n      _\n   інакше\n      _"
		],
		scene: {
			theme: "winter",
			finish: "well"
		},
		broken: { steps: [{
			repeat: 13,
			body: [{
				if: "wallAhead",
				then: ["move"],
				else: ["turnRight"]
			}]
		}] }
	},
	{
		id: "g4-until",
		tier: "practice",
		title: "Довгий міст",
		task: ["Стріла лежить наприкінці мосту.", "Рухайся вперед, поки попереду немає стіни. Коли дійдеш до кінця мосту, візьми стрілу."],
		map: [
			"############",
			"#S........c#",
			"############"
		],
		blocks: [
			"move",
			"collect",
			"repeatUntil",
			"wallAhead"
		],
		goals: [{ type: "crystals" }],
		stars: {
			three: 4,
			two: 6
		},
		hint: "Блок **повторити до попереду стіна?** сам зупиниться в кінці мосту.",
		hints: [
			"Чи знаєш ти, скільки кроків на кожному полі?",
			"Мости різної довжини. **Повторити до попереду стіна?** сам зупинить героя в кінці мосту.",
			"повторити до <_>\n   крок уперед\n_"
		],
		gift: {
			name: "Пісочний годинник",
			skill: "**повторити до**: команди повторюються, поки умова зупинки хибна."
		},
		scene: {
			theme: "winter",
			ground: "bridge",
			item: "key"
		},
		fields: [{ map: [
			"########",
			"#S....c#",
			"########"
		] }, { map: [
			"##############",
			"#S..........c#",
			"##############"
		] }]
	},
	{
		id: "b-until",
		tier: "practice",
		title: "Зламаний робот: дрова",
		task: ["Робот мав дійти до дров наприкінці стежки, але не рушив.", "Виправ умову циклу, щоб робот рухався до кінця стежки й узяв дрова. Перевір, за якої умови цикл має продовжуватися, а за якої — зупинитися."],
		map: [
			"##########",
			"#S.......c#",
			"##########"
		],
		blocks: [
			"move",
			"collect",
			"repeatUntil",
			"wallAhead",
			"not"
		],
		goals: [{ type: "crystals" }],
		stars: {
			three: 4,
			two: 6
		},
		hint: "Цикл **повторити до** зупиняється, коли його умова істинна. Коли має зупинитися робот?",
		hints: [
			"Прочитай умову циклу вголос. Чи істинна вона вже на початку?",
			"**Повторити до** зупиняється, щойно умова стане істинною. Робот має йти, доки попереду не стіна, тож **не** тут зайве.",
			"повторити до <_>\n   крок уперед\nвзяти"
		],
		scene: {
			theme: "winter",
			item: "wood"
		},
		broken: { steps: [{
			until: { not: "wallAhead" },
			body: ["move"]
		}, "collect"] },
		fields: [{ map: [
			"######",
			"#S..c#",
			"######"
		] }, { map: [
			"#############",
			"#S..........c#",
			"#############"
		] }]
	},
	{
		id: "g5-bridge",
		tier: "practice",
		title: "Міст із поворотом",
		task: ["Стріла лежить за поворотом мосту.", "Рухайся вперед, поки попереду немає стіни, поверни праворуч і повтори рух до наступної стіни. Візьми стрілу."],
		map: [
			"##########",
			"#S.......#",
			"########.#",
			"########.#",
			"########c#",
			"##########"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"collect",
			"repeatUntil",
			"wallAhead"
		],
		goals: [{ type: "crystals" }],
		stars: {
			three: 8,
			two: 11
		},
		hint: "Два блоки **повторити до попереду стіна?**, а між ними поворот праворуч.",
		hints: [
			"Скільки разів міст змінює напрям?",
			"Іди до стіни, поверни праворуч і знову йди до стіни. Потім візьми стрілу.",
			"повторити до <попереду стіна?>\n   крок уперед\nповорот _\nповторити до <_>\n   _\nвзяти"
		],
		scene: {
			theme: "winter",
			ground: "bridge",
			item: "key"
		},
		fields: [{ map: [
			"########",
			"#S.....#",
			"######.#",
			"######c#",
			"########"
		] }, { map: [
			"#######",
			"#S...##",
			"####.##",
			"####.##",
			"####.##",
			"####c##",
			"#######"
		] }]
	},
	{
		id: "g5-way-home",
		tier: "practice",
		title: "Дрова на дорозі додому",
		task: ["Віз розгубив дрова на дорозі додому.", "Рухайся до хати. Після кроку перевіряй наявність дров і збирай їх. Завдання виконано, коли всі дрова зібрано й герой дістався хати."],
		map: [
			"#############",
			"#S.c..c.c..F#",
			"#############"
		],
		blocks: [
			"move",
			"collect",
			"repeatUntil",
			"atFinish",
			"if",
			"onCrystal"
		],
		goals: [{ type: "crystals" }, { type: "finish" }],
		stars: {
			three: 6,
			two: 9
		},
		hint: "**Повторити до на меті?**, а всередині: крок і **якщо тут щось є? то взяти**.",
		hints: [
			"Коли герой має зупинитися? А коли брати дрова?",
			"Повторюй до **дійшов до мети?**, а в циклі зроби крок і **якщо тут щось є? то взяти**.",
			"повторити до <_>\n   крок уперед\n   якщо <_> то\n      взяти"
		],
		scene: {
			theme: "winter",
			item: "wood",
			finish: "home",
			props: [{
				kind: "house",
				x: 9.5,
				y: -2
			}]
		},
		fields: [{
			map: [
				"##########",
				"#Sc..c..F#",
				"##########"
			],
			scene: {
				theme: "winter",
				item: "wood",
				finish: "home",
				props: [{
					kind: "house",
					x: 6.5,
					y: -2
				}]
			}
		}, {
			map: [
				"###############",
				"#S.cc...c.c.cF#",
				"###############"
			],
			scene: {
				theme: "winter",
				item: "wood",
				finish: "home",
				props: [{
					kind: "house",
					x: 11.5,
					y: -2
				}]
			}
		}]
	},
	{
		id: "g6-spiral",
		tier: "practice",
		title: "Сніжний равлик",
		task: ["Вказівник стоїть у центрі спіральної стежки.", "Доведи героя до вказівника. Повторюй правило: якщо попереду стіна, поверни праворуч, інакше йди вперед."],
		map: [
			"#########",
			"#S......#",
			"#######.#",
			"#.....#.#",
			"#.###.#.#",
			"#.#F..#.#",
			"#.#####.#",
			"#.......#",
			"#########"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"repeatUntil",
			"atFinish",
			"ifElse",
			"wallAhead",
			"not"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 6,
			two: 9
		},
		hint: "Повторюй, доки не на меті: якщо попереду стіна — праворуч, інакше крок.",
		hints: [
			"Що робити, коли попереду стіна? А коли її немає?",
			"Повторюй до **дійшов до мети?**. Усередині: якщо попереду стіна, то поворот праворуч, інакше крок.",
			"повторити до <дійшов до мети?>\n   якщо <_> то\n      _\n   інакше\n      _"
		],
		scene: { theme: "winter" },
		fields: [{ map: [
			"#######",
			"#S....#",
			"#####.#",
			"#F..#.#",
			"#.###.#",
			"#.....#",
			"#######"
		] }, { map: [
			"##########",
			"#S.......#",
			"########.#",
			"#....F#..#",
			"#.######.#",
			"#........#",
			"##########"
		] }]
	},
	{
		id: "g6-maze",
		tier: "challenge",
		title: "Заметіль",
		task: ["Під час заметілі потрібно знайти дорогу додому.", "Склади цикл до досягнення мети та умовну команду, яка визначатиме, коли йти вперед, а коли повертати. Герой має дістатися хати."],
		map: [
			"#######",
			"#F...##",
			"####.##",
			"#S...##",
			"#######"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"repeatUntil",
			"atFinish",
			"ifElse",
			"wallAhead",
			"not"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 6,
			two: 9
		},
		hint: "Повторюй, доки не дійдеш до мети: якщо попереду стіна, то поверни, інакше зроби крок.",
		hints: [
			"У який бік повертати біля стіни, щоб стежка вела далі?",
			"Правило те саме, що в равлику, але подумай, у який бік тут звертає стежка.",
			"повторити до <дійшов до мети?>\n   якщо <попереду стіна?> то\n      поворот _\n   інакше\n      _"
		],
		scene: {
			theme: "winter",
			finish: "home",
			props: [HOME$1]
		},
		fields: [{ map: [
			"#########",
			"#F.....##",
			"######.##",
			"######.##",
			"#S.....##",
			"#########"
		] }, {
			map: [
				"########",
				"#F.....#",
				"######.#",
				"##.S##.#",
				"##.###.#",
				"##.....#",
				"########"
			],
			dir: "left"
		}]
	},
	{
		id: "l-mill",
		tier: "intro",
		title: "До млина",
		task: ["Дорога до бабусі проходить замерзлим ставком між стінами й ополонками.", "Доведи героя до мети. Об'єднай перевірки через «або»: якщо попереду стіна або пастка, поверни праворуч, інакше зроби крок."],
		map: [
			"#########",
			"#S....x##",
			"#####.###",
			"#####.###",
			"#F....###",
			"#########"
		],
		blocks: [
			"move",
			"turnRight",
			"repeatUntil",
			"ifElse",
			"or",
			"wallAhead",
			"trapAhead",
			"atFinish"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 8,
			two: 10
		},
		hint: "Повторюй до мети: якщо (попереду стіна? або попереду пастка?), то поверни праворуч, інакше крок.",
		hints: [
			"Перед чим герой має повертати? Таких речей дві.",
			"Склади одну умову **попереду стіна? або попереду пастка?** і встав її в **якщо**.",
			"повторити до <дійшов до мети?>\n   якщо <<_> або <_>> то\n      поворот праворуч\n   інакше\n      крок уперед"
		],
		gift: {
			name: "Терези",
			skill: "**або** і **попереду пастка?**: умова з двох частин, і герой бачить тонкий лід."
		},
		scene: {
			theme: "winter",
			ground: "ice",
			finish: "grandma"
		},
		fields: [{ map: [
			"########",
			"#S...###",
			"##F#.###",
			"##.#.###",
			"#x...###",
			"########"
		] }]
	},
	{
		id: "l-fish",
		tier: "practice",
		title: "М'ясо біля берега",
		task: ["Уздовж берега лежать запаси один за одним.", "Збери всі запаси й дійди до бабусі. Почни з першого предмета. Використай цикл, який триває, поки під героєм є предмет, а зупиняється, коли предмета немає. Умовної команди «якщо» тут немає."],
		map: [
			"########",
			"#Sccc.##",
			"#####.##",
			"#####.##",
			"#####F##",
			"########"
		],
		blocks: [
			"move",
			"turnRight",
			"collect",
			"repeatUntil",
			"not",
			"onCrystal",
			"atFinish"
		],
		goals: [{ type: "crystals" }, { type: "finish" }],
		stars: {
			three: 10,
			two: 13
		},
		hint: "Крок до першого предмета, потім **повторити до (не тут щось є?)**: взяти й крок. Далі поверни й іди до бабусі.",
		hints: [
			"Де починається м'ясо і де закінчується?",
			"Зроби крок до першого шматка. Повторюй **взяти, крок**, доки під тобою не скінчиться м'ясо, тоді йди до бабусі.",
			"крок уперед\nповторити до <не <_>>\n   взяти\n   крок уперед\nповорот праворуч\nповторити до <_>\n   _"
		],
		scene: {
			theme: "winter",
			ground: "ice",
			item: "fish",
			finish: "grandma"
		},
		fields: [{ map: [
			"##########",
			"#Sccccc.##",
			"#######.##",
			"#######F##",
			"##########"
		] }, { map: [
			"#######",
			"#Scc.##",
			"####.##",
			"####.##",
			"####.##",
			"####F##",
			"#######"
		] }]
	},
	{
		id: "l-drift",
		tier: "challenge",
		title: "Хата в заметі",
		task: ["Дорога додому проходить між кучугурами й ополонками.", "Доведи героя до хати. Використай дві окремі умовні команди: йди, якщо попереду немає ні стіни, ні пастки; поверни праворуч, якщо є стіна або пастка."],
		map: [
			"##########",
			"#S......x#",
			"#######.##",
			"#######.##",
			"#######.##",
			"##F.....##",
			"##########"
		],
		blocks: [
			"move",
			"turnRight",
			"repeatUntil",
			"if",
			"and",
			"or",
			"not",
			"wallAhead",
			"trapAhead",
			"atFinish"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 14,
			two: 18
		},
		hint: "У **повторити до мети** два **якщо**: (не стіна і не пастка) — крок; (стіна або пастка) — поворот праворуч.",
		hints: [
			"Коли герою можна йти? А коли треба повернути?",
			"Два **якщо** в циклі: якщо не стіна і не пастка, то крок; якщо стіна або пастка, то поворот праворуч.",
			"повторити до <дійшов до мети?>\n   якщо <<не <попереду стіна?>> і <не <_>>> то\n      крок уперед\n   якщо <<_> або <_>> то\n      _"
		],
		scene: {
			theme: "winter",
			ground: "ice",
			finish: "home",
			props: [{
				kind: "house",
				x: .5,
				y: 2
			}]
		},
		fields: [{ map: [
			"#########",
			"#S....###",
			"#####.###",
			"#####.###",
			"#####.###",
			"##F...###",
			"#####x###",
			"#########"
		] }, {
			map: [
				"##########",
				"#S......x#",
				"#######.##",
				"#######.##",
				"#######.##",
				"###F###.##",
				"###.###.##",
				"##x.....##",
				"##########"
			],
			scene: {
				theme: "winter",
				ground: "ice",
				finish: "home",
				props: [{
					kind: "house",
					x: 1.5,
					y: 2
				}]
			}
		}]
	},
	{
		id: "s-woodshed",
		tier: "intro",
		title: "Дрова в дровітню",
		task: ["Два поліна потрібно перенести до дровітні.", "Збери обидва поліна, дійди до складу та виконай команду «віднести на склад»."],
		map: [
			"########",
			"#S.c.cH#",
			"########"
		],
		blocks: [
			"move",
			"collect",
			"store"
		],
		goals: [{ type: "store" }],
		stars: {
			three: 8,
			two: 10
		},
		hint: "**Віднести на склад** працює лише тоді, коли герой стоїть на складі, тобто на останній клітинці.",
		hints: [
			"Де склад? Скільки кроків до кожного поліна і до складу?",
			"Збери обидва поліна дорогою, а **віднести на склад** постав, коли герой стоїть на складі.",
			"крок уперед\nкрок уперед\nвзяти\n_\n_\nвзяти\nкрок уперед\n_"
		],
		gift: {
			name: "Кошик",
			skill: "**віднести на склад**: герой носить речі на склад."
		},
		scene: {
			theme: "winter",
			item: "wood",
			props: [{
				kind: "woodshed",
				x: 5.5,
				y: -1
			}]
		}
	},
	{
		id: "s-two-hands",
		tier: "practice",
		title: "Лише дві руки",
		task: ["Під парканом три поліна, але герой може нести не більше двох одночасно.", "Віднеси два поліна на склад, повернися по третє й також віднеси його. Усі три поліна мають опинитися на складі."],
		map: [
			"#######",
			"#HSccc#",
			"#######"
		],
		capacity: 2,
		blocks: [
			"move",
			"turnRight",
			"collect",
			"store",
			"repeat"
		],
		goals: [{ type: "store" }],
		stars: {
			three: 18,
			two: 23
		},
		hint: "Два перенесення дров. Розвернутися назад — це два повороти праворуч. Порахуй кроки до складу: склад ліворуч від старту.",
		hints: [
			"Скільки полін герой несе за раз? А скільки їх тут?",
			"Спочатку віднеси два поліна на склад. Потім повернися по третє й також віднеси його. Розвернутися — це два повороти праворуч.",
			"повторити 2 рази\n   крок уперед\n   взяти\nповорот праворуч\nповорот праворуч\nповторити _ разів\n   крок уперед\nвіднести на склад\n_ (друга ходка)"
		],
		scene: {
			theme: "winter",
			item: "wood",
			props: [{
				kind: "woodshed",
				x: .5,
				y: -1
			}]
		}
	},
	{
		id: "s-trips",
		tier: "practice",
		title: "Ходки до складу",
		task: ["У двох дворах різна кількість дров.", "Склади одну програму для обох полів. Збирай дрова, поки руки не заповняться, повертайся на склад, залишай їх там і повторюй. Усі дрова мають бути на складі."],
		map: [
			"########",
			"#HScccc#",
			"########"
		],
		capacity: 2,
		blocks: [
			"move",
			"turnRight",
			"collect",
			"store",
			"forever",
			"repeatUntil",
			"if",
			"onCrystal",
			"handsFull",
			"atStorehouse"
		],
		goals: [{ type: "store" }],
		stars: {
			three: 15,
			two: 19
		},
		hint: "**Завжди**: повторюй до **руки повні?** крок і **якщо тут щось є? — взяти**. Потім розвернись, іди до складу, віднеси й розвернись знову.",
		hints: [
			"Чи знаєш ти, скільки ходок треба в кожному дворі?",
			"У **завжди**: іди й бери, доки руки не повні; розвернись, іди до складу, віднеси й розвернись знову.",
			"завжди\n   повторити до <руки повні?>\n      крок уперед\n      якщо <тут щось є?> то взяти\n   поворот праворуч\n   поворот праворуч\n   повторити до <_>\n      _\n   _\n   поворот праворуч\n   поворот праворуч"
		],
		gift: {
			name: "Ноші",
			skill: "**завжди** і **руки повні?**: герой повторює збирання та перенесення предметів."
		},
		scene: {
			theme: "winter",
			item: "wood",
			props: [{
				kind: "woodshed",
				x: .5,
				y: -1
			}]
		},
		fields: [{ map: [
			"###########",
			"#HS.cccccc#",
			"###########"
		] }]
	},
	{
		id: "s-last-trip",
		tier: "challenge",
		title: "Останнє перенесення",
		task: ["Герой може нести не більше двох полін одночасно.", "Перенеси всі дрова на склад. Повертайся з кожної поїздки, коли руки повні або попереду стіна. Не залишай останнє поліно на стежці."],
		map: [
			"##########",
			"#HS.ccccc#",
			"##########"
		],
		capacity: 2,
		blocks: [
			"move",
			"turnRight",
			"collect",
			"store",
			"forever",
			"repeatUntil",
			"if",
			"or",
			"onCrystal",
			"handsFull",
			"atStorehouse",
			"wallAhead"
		],
		goals: [{ type: "store" }],
		stars: {
			three: 17,
			two: 21
		},
		hint: "Повертайся на склад, коли руки повні АБО попереду стіна: **повторити до ‹руки повні?› або ‹попереду стіна?›**.",
		hints: [
			"Що буде на останній ходці, коли хмизу лишилось менше двох?",
			"Вертайся на склад, коли руки повні АБО попереду стіна. Решта програми як у **Ходках до складу**.",
			"завжди\n   повторити до <<руки повні?> або <_>>\n      крок уперед\n      якщо <тут щось є?> то взяти\n   _ (розвернись, до складу, віднеси, розвернись)"
		],
		scene: {
			theme: "winter",
			item: "wood",
			props: [{
				kind: "woodshed",
				x: .5,
				y: -1
			}]
		},
		fields: [{ map: [
			"#######",
			"#HSccc#",
			"#######"
		] }, { map: [
			"##########",
			"#HSc.c.cc#",
			"##########"
		] }]
	},
	{
		id: "w-lever",
		tier: "intro",
		title: "Важіль біля воріт",
		task: ["Дорогу до прапорця перекривають ворота.", "Дійди до важеля, увімкни його командою «потягнути важіль» та пройди крізь відчинені ворота до прапорця."],
		map: [
			"########",
			"#S.L.GF#",
			"########"
		],
		blocks: [
			"move",
			"pull",
			"repeat"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 5,
			two: 6
		},
		hint: "**Потягнути важіль** працює, коли герой стоїть на важелі. Червоний важіль вимкнений, зелений увімкнений.",
		hints: [
			"Де стоїть важіль? Скільки кроків до нього?",
			"Дійди до важеля, потягни його, а потім пройди крізь ворота.",
			"повторити _ разів\n   крок уперед\nпотягнути важіль\nповторити _ разів\n   _"
		],
		gift: {
			name: "Рукавиці",
			skill: "**потягнути важіль**: герой відчиняє ворота."
		},
		scene: { theme: "autumn" }
	},
	{
		id: "w-careful",
		tier: "practice",
		title: "Не чіпай зеленого",
		task: ["Ворота відчиняються, коли всі три важелі увімкнені (зелені). Один уже увімкнений.", "Увімкни лише вимкнені (червоні) важелі й дійди до прапорця. Не перемикай зелений важіль: він вимкнеться."],
		map: [
			"############",
			"#S.L.l.L.GF#",
			"############"
		],
		blocks: [
			"move",
			"pull",
			"repeat"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 8,
			two: 10
		},
		hint: "Тягни лише червоні важелі. Порахуй кроки від одного червоного важеля до наступного.",
		hints: [
			"Які важелі червоні, а який уже зелений?",
			"Тягни лише червоні. Зелений пройди мимо, бо від **потягнути** він вимкнеться.",
			"повторити 2 рази\n   крок уперед\nпотягнути важіль\nповторити _ разів\n   крок уперед\n_\nповторити _ разів\n   _"
		],
		scene: { theme: "autumn" }
	},
	{
		id: "w-row",
		tier: "practice",
		title: "Ряд важелів",
		task: ["У дворах важелі розташовані по-різному й мають різні початкові стани.", "Склади одну програму для всіх полів. Якщо герой стоїть на вимкненому важелі, увімкни його. Пройди до прапорця, не вимикаючи зелених важелів."],
		map: [
			"#########",
			"#SLlLlGF#",
			"#########"
		],
		blocks: [
			"move",
			"pull",
			"repeatUntil",
			"if",
			"and",
			"not",
			"onLever",
			"leverOn",
			"atFinish"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 9,
			two: 11
		},
		hint: "Тягни, якщо **тут важіль?** І НЕ **важіль увімкнено?**. Склади цю умову з блоків **і** та **не**.",
		hints: [
			"На яких важелях треба тягнути, а на яких ні?",
			"Тягни, якщо **тут важіль?** і НЕ **важіль увімкнено?**. Склади цю умову з **і** та **не**.",
			"повторити до <дійшов до мети?>\n   крок уперед\n   якщо <<тут важіль?> і <не <_>>> то\n      _"
		],
		scene: { theme: "autumn" },
		fields: [{ map: [
			"#########",
			"#SllLLGF#",
			"#########"
		] }, { map: [
			"##########",
			"#S.L.l.GF#",
			"##########"
		] }]
	},
	{
		id: "w-yard",
		tier: "challenge",
		title: "Двір з воротами",
		task: ["Важелі розташовані на прямих ділянках і поворотах стежки.", "Доведи героя до прапорця. Увімкни всі вимкнені важелі. Якщо попереду стіна, поверни, інакше продовжуй рух."],
		map: [
			"#######",
			"#SLl.L#",
			"#####.#",
			"#F.G.l#",
			"#######"
		],
		blocks: [
			"move",
			"turnRight",
			"pull",
			"repeatUntil",
			"if",
			"ifElse",
			"and",
			"not",
			"onLever",
			"leverOn",
			"wallAhead",
			"atFinish"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 12,
			two: 15
		},
		hint: "У кожному кроці циклу дві перевірки по черзі: спершу важіль (тягни, якщо він вимкнений), потім стіна (повертай, якщо попереду стіна, інакше крок).",
		hints: [
			"Що герой має перевірити на кожній клітинці і в якому порядку?",
			"Спершу важіль: тягни, якщо тут вимкнений важіль. Потім стіна: поворот праворуч, інакше крок.",
			"повторити до <дійшов до мети?>\n   якщо <<тут важіль?> і <не <важіль увімкнено?>>> то\n      _\n   якщо <_> то\n      поворот праворуч\n   інакше\n      _"
		],
		scene: { theme: "autumn" },
		fields: [{ map: [
			"########",
			"#S.L.Ll#",
			"######.#",
			"#F.G..L#",
			"########"
		] }]
	},
	{
		id: "k-carrots",
		tier: "intro",
		title: "Лише гарбузи",
		task: ["На городі є гарбузи та ягнята.", "Збери всі гарбузи, не забираючи ягнят. Перед збиранням перевіряй, чи на поточній клітинці є гарбуз."],
		map: [
			"#########",
			"#Scccccc#",
			"#########"
		],
		blocks: [
			"move",
			"collect",
			"repeat",
			"if",
			"itemIs"
		],
		goals: [{
			type: "pick",
			item: "carrot"
		}],
		stars: {
			three: 5,
			two: 7
		},
		hint: "Повтори: крок, а тоді **якщо тут гарбуз? — взяти**. У блоці **тут …?** вибери гарбуз.",
		hints: [
			"Що лежить на городі, крім гарбузів?",
			"Після кожного кроку перевір умову **тут гарбуз?** і бери лише гарбузи. У блоці **тут …?** вибери гарбуз.",
			"повторити _ разів\n   крок уперед\n   якщо <тут _?> то\n      взяти"
		],
		gift: {
			name: "Лупа",
			skill: "**тут ‹…›?**: герой розрізняє, що лежить під ногами."
		},
		scene: {
			theme: "spring",
			item: "carrot",
			itemsAt: [
				{
					x: 2,
					y: 1,
					item: "carrot"
				},
				{
					x: 3,
					y: 1,
					item: "egg"
				},
				{
					x: 4,
					y: 1,
					item: "carrot"
				},
				{
					x: 5,
					y: 1,
					item: "carrot"
				},
				{
					x: 6,
					y: 1,
					item: "egg"
				},
				{
					x: 7,
					y: 1,
					item: "carrot"
				}
			]
		},
		fields: [{
			map: [
				"#########",
				"#Scccccc#",
				"#########"
			],
			scene: {
				theme: "spring",
				item: "carrot",
				itemsAt: [
					{
						x: 2,
						y: 1,
						item: "egg"
					},
					{
						x: 3,
						y: 1,
						item: "carrot"
					},
					{
						x: 4,
						y: 1,
						item: "carrot"
					},
					{
						x: 5,
						y: 1,
						item: "egg"
					},
					{
						x: 6,
						y: 1,
						item: "carrot"
					},
					{
						x: 7,
						y: 1,
						item: "egg"
					}
				]
			}
		}]
	},
	{
		id: "k-eggs",
		tier: "practice",
		title: "Ягнята в кошару",
		task: ["Ягнята розбіглися поміж гарбузів.", "Збери всіх ягнят, не забираючи гарбузів. Рухайся, поки попереду немає стіни, і перевіряй вид предмета після кожного кроку. Програма має працювати на стежках різної довжини."],
		map: [
			"##########",
			"#Sccccccc#",
			"##########"
		],
		blocks: [
			"move",
			"collect",
			"repeatUntil",
			"if",
			"wallAhead",
			"itemIs"
		],
		goals: [{
			type: "pick",
			item: "egg"
		}],
		stars: {
			three: 6,
			two: 8
		},
		hint: "Повторюй до **попереду стіна?**: крок, і **якщо тут ягня? — взяти**.",
		hints: [
			"Чи однакові стежки на всіх полях?",
			"Іди, доки попереду не стіна, а дорогою перевіряй умову **тут ягня?** і бери лише ягнят.",
			"повторити до <_>\n   крок уперед\n   якщо <тут _?> то\n      взяти"
		],
		scene: {
			theme: "spring",
			item: "egg",
			itemsAt: [
				{
					x: 2,
					y: 1,
					item: "egg"
				},
				{
					x: 3,
					y: 1,
					item: "carrot"
				},
				{
					x: 4,
					y: 1,
					item: "egg"
				},
				{
					x: 5,
					y: 1,
					item: "egg"
				},
				{
					x: 6,
					y: 1,
					item: "carrot"
				},
				{
					x: 7,
					y: 1,
					item: "carrot"
				},
				{
					x: 8,
					y: 1,
					item: "egg"
				}
			]
		},
		fields: [{
			map: [
				"#######",
				"#Scccc#",
				"#######"
			],
			scene: {
				theme: "spring",
				item: "egg",
				itemsAt: [
					{
						x: 2,
						y: 1,
						item: "carrot"
					},
					{
						x: 3,
						y: 1,
						item: "egg"
					},
					{
						x: 4,
						y: 1,
						item: "egg"
					},
					{
						x: 5,
						y: 1,
						item: "carrot"
					}
				]
			}
		}]
	},
	{
		id: "k-garden",
		tier: "challenge",
		title: "Город довкола",
		task: ["Стежка навколо городу веде до прапорця.", "Збери лише гарбузи, залиш ягнят і дійди до прапорця. Якщо попереду стіна, поверни праворуч."],
		map: [
			"#######",
			"#Scccc#",
			"#####c#",
			"#Fcccc#",
			"#######"
		],
		blocks: [
			"move",
			"turnRight",
			"collect",
			"repeatUntil",
			"if",
			"ifElse",
			"wallAhead",
			"atFinish",
			"itemIs"
		],
		goals: [{
			type: "pick",
			item: "carrot"
		}, { type: "finish" }],
		stars: {
			three: 9,
			two: 11
		},
		hint: "У кожному кроці циклу: спершу **якщо тут гарбуз? — взяти**, потім **якщо попереду стіна? — поворот, інакше крок**.",
		hints: [
			"Що герой має перевірити на кожній клітинці?",
			"Спершу **якщо тут гарбуз? то взяти**, потім **якщо попереду стіна? то поворот праворуч, інакше крок**.",
			"повторити до <дійшов до мети?>\n   якщо <тут гарбуз?> то\n      _\n   якщо <попереду стіна?> то\n      _\n   інакше\n      _"
		],
		scene: {
			theme: "spring",
			item: "carrot",
			itemsAt: [
				{
					x: 2,
					y: 1,
					item: "carrot"
				},
				{
					x: 3,
					y: 1,
					item: "egg"
				},
				{
					x: 4,
					y: 1,
					item: "carrot"
				},
				{
					x: 5,
					y: 1,
					item: "egg"
				},
				{
					x: 5,
					y: 2,
					item: "egg"
				},
				{
					x: 2,
					y: 3,
					item: "carrot"
				},
				{
					x: 3,
					y: 3,
					item: "carrot"
				},
				{
					x: 4,
					y: 3,
					item: "egg"
				},
				{
					x: 5,
					y: 3,
					item: "carrot"
				}
			]
		},
		fields: [{
			map: [
				"#######",
				"#Scccc#",
				"#####c#",
				"#Fcccc#",
				"#######"
			],
			scene: {
				theme: "spring",
				item: "carrot",
				itemsAt: [
					{
						x: 2,
						y: 1,
						item: "egg"
					},
					{
						x: 3,
						y: 1,
						item: "egg"
					},
					{
						x: 4,
						y: 1,
						item: "carrot"
					},
					{
						x: 5,
						y: 1,
						item: "carrot"
					},
					{
						x: 5,
						y: 2,
						item: "carrot"
					},
					{
						x: 2,
						y: 3,
						item: "egg"
					},
					{
						x: 3,
						y: 3,
						item: "egg"
					},
					{
						x: 4,
						y: 3,
						item: "carrot"
					},
					{
						x: 5,
						y: 3,
						item: "egg"
					}
				]
			}
		}]
	},
	{
		id: "p-thin-ice",
		tier: "intro",
		title: "Тонкий лід",
		task: ["На замерзлому ставку є ділянка тонкого льоду (пастка).", "Обійди пастку нижнім рядом поля та доведи героя до хати. Не заходь на небезпечну клітинку."],
		map: [
			"#######",
			"#S.x.F#",
			"##...##",
			"#######"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 10,
			two: 12
		},
		hint: "Пастку не можна переступити: зійди на нижній ряд, пройди повз неї й повернись на стежку.",
		hints: [
			"Де тонкий лід? Яким рядом його можна обійти?",
			"Зійди на нижній ряд перед пасткою, пройди під нею й піднімись назад на стежку.",
			"крок уперед\nповорот праворуч\nкрок уперед\nповорот ліворуч\n_\n_\nповорот _\nкрок уперед\nповорот _\nкрок уперед"
		],
		scene: {
			theme: "winter",
			ground: "ice",
			finish: "home",
			props: [{
				kind: "house",
				x: 3.5,
				y: -2
			}]
		}
	},
	{
		id: "p-field",
		tier: "practice",
		title: "Ополонки",
		task: ["На замерзлому ставку є ополонки. Герой може зробити не більше 7 кроків.", "Знайди безпечний маршрут до джерела, який вкладається в 7 кроків. Не заходь у пастки."],
		map: [
			"########",
			"#S.....#",
			"#.x.xx.#",
			"#.x.x..#",
			"#.x.x.x#",
			"#.x.F..#",
			"########"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"repeat"
		],
		goals: [{ type: "finish" }],
		maxSteps: 7,
		stars: {
			three: 7,
			two: 9
		},
		hint: "Порахуй кроки кожним шляхом. Обхід уздовж краю забере всі сили, а лівий шлях закінчується пасткою.",
		hints: [
			"Порахуй кроки кожним шляхом. Який з них уміщається в 7?",
			"Ні край, ні лівий шлях не підходять. Зроби два кроки, поверни праворуч і йди посередині.",
			"крок уперед\nкрок уперед\nповорот праворуч\nповторити _ разів\n   крок уперед\nповорот _\n_"
		],
		scene: {
			theme: "winter",
			ground: "ice",
			finish: "well"
		}
	},
	{
		id: "p-cold",
		tier: "practice",
		title: "Три поліна",
		task: ["Через мороз герой може зробити не більше 11 кроків.", "Збери всі три поліна. Сплануй порядок збирання, щоб не перевищити ліміт кроків."],
		map: [
			"############",
			"##c..S.c..c#",
			"############"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"collect",
			"repeat"
		],
		goals: [{ type: "crystals" }],
		maxSteps: 11,
		stars: {
			three: 13,
			two: 16
		},
		hint: "Якщо спершу взяти ближні поліна, по самотнє доведеться довго вертатися. Почни з того, що лежить окремо.",
		hints: [
			"Котре поліно лежить окремо від інших?",
			"Почни з самотнього поліна: розвернись, іди до нього, а тоді вертайся по ближні.",
			"поворот ліворуч\nповорот ліворуч\nповторити _ разів\n   крок уперед\nвзяти\nповорот ліворуч\nповорот ліворуч\nповторити _ разів\n   крок уперед\nвзяти\n_"
		],
		scene: {
			theme: "winter",
			item: "wood"
		}
	},
	{
		id: "p-fires",
		tier: "challenge",
		title: "Три вогнища",
		task: ["На галявині потрібно розпалити три вогнища. На полі є пастки, а запас сил обмежений 15 кроками.", "Дійди до кожного вогнища й розпали його. Сплануй безпечний маршрут, що вкладається в 15 кроків."],
		map: [
			"#########",
			"#c.....c#",
			"#.x.x.x.#",
			"#...S...#",
			"#.x.x.x.#",
			"#......c#",
			"#########"
		],
		dir: "up",
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"collect",
			"repeat"
		],
		goals: [{ type: "crystals" }],
		maxSteps: 15,
		stars: {
			three: 18,
			two: 22
		},
		hint: "Почни з вогнища, від якого до двох інших можна пройти без повернень назад.",
		hints: [
			"З якого вогнища до двох інших можна дійти без повернень назад?",
			"Почни з лівого верхнього вогнища: від нього край галявини веде до двох інших.",
			"поворот ліворуч\nкрок уперед\nповорот праворуч\n_ (до першого вогнища)\nрозпалити\nповорот ліворуч\nповорот ліворуч\nповторити _ разів\n   крок уперед\nрозпалити\nповорот _\nповторити _ разів\n   крок уперед\nрозпалити"
		],
		scene: {
			theme: "winter",
			item: "campfire"
		}
	},
	{
		id: "p-stairs",
		tier: "intro",
		title: "Сходинки на кризі",
		task: ["Наприкінці кожної сходинки замерзлої річки є пастка.", "Доведи героя до бабусі. Якщо попереду пастка, перейди на сходинку вище; інакше рухайся вперед."],
		map: [
			"###########",
			"######...F#",
			"###....x###",
			"#S..x######",
			"###########"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"repeatUntil",
			"ifElse",
			"trapAhead",
			"atFinish"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 8,
			two: 11
		},
		hint: "Повторюй, доки не дійдеш до мети: якщо попереду пастка, то поверни ліворуч, крок і праворуч, інакше крок.",
		hints: [
			"Що робить герой, коли бачить пастку? А коли її немає?",
			"Сходинка вгору — це ліворуч, крок, праворуч. Роби її, коли попереду пастка, інакше просто крок.",
			"повторити до <дійшов до мети?>\n   якщо <попереду пастка?> то\n      поворот ліворуч\n      _\n      _\n   інакше\n      _"
		],
		scene: {
			theme: "winter",
			ground: "ice",
			finish: "grandma"
		},
		fields: [{ map: [
			"###########",
			"#####....F#",
			"##....x####",
			"#S.x#######",
			"###########"
		] }, { map: [
			"###########",
			"######...F#",
			"####...x###",
			"##...x#####",
			"#S.x#######",
			"###########"
		] }]
	},
	{
		id: "p-river",
		tier: "practice",
		title: "Обхід ополонок",
		task: ["На річці дві ополонки, які можна обійти однаково.", "Доведи героя до хати без потрапляння в пастки. Використай умовну команду: якщо попереду пастка, виконай обхід, інакше рухайся вперед."],
		map: [
			"###############",
			"###...##...####",
			"#S..x....x...F#",
			"###############"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"repeatUntil",
			"ifElse",
			"trapAhead",
			"atFinish"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 13,
			two: 17
		},
		hint: "Якщо попереду пастка: ліворуч, крок, праворуч, два кроки, праворуч, крок, ліворуч. Інакше просто крок.",
		hints: [
			"Що однакове біля обох ополонок?",
			"Обхід: ліворуч, крок, праворуч, два кроки, праворуч, крок, ліворуч. Постав його в **якщо попереду пастка?**, а в **інакше** крок.",
			"повторити до <дійшов до мети?>\n   якщо <попереду пастка?> то\n      _ (обхід, 8 блоків)\n   інакше\n      крок уперед"
		],
		scene: {
			theme: "winter",
			ground: "ice",
			finish: "home",
			props: [{
				kind: "house",
				x: 11.5,
				y: -1
			}]
		},
		fields: [{ map: [
			"###############",
			"##...###...####",
			"#S.x.....x...F#",
			"###############"
		] }, {
			map: [
				"################",
				"#...#...#...####",
				"#Sx...x...x...F#",
				"################"
			],
			scene: {
				theme: "winter",
				ground: "ice",
				finish: "home",
				props: [{
					kind: "house",
					x: 12.5,
					y: -1
				}]
			}
		}]
	},
	{
		id: "p-fork",
		tier: "challenge",
		title: "Розвилка",
		task: ["Одна гілка стежки веде в глухий кут, інша — до джерела.", "Доведи героя до джерела за не більше ніж 9 кроків. Визнач, у який бік потрібно повертати біля стіни."],
		map: [
			"#########",
			"#####...#",
			"#####.#.#",
			"#S....#.#",
			"#####.#.#",
			"##F...#.#",
			"#########"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"repeatUntil",
			"ifElse",
			"wallAhead",
			"atFinish"
		],
		goals: [{ type: "finish" }],
		maxSteps: 9,
		stars: {
			three: 6,
			two: 8
		},
		hint: "Повторюй, доки не дійдеш до мети: якщо попереду стіна, то поверни, інакше крок. Спробуй обидва повороти й порахуй кроки.",
		hints: [
			"Куди веде кожна гілка? Порахуй кроки обома.",
			"Правило: якщо попереду стіна, то поворот, інакше крок. Спробуй обидва повороти: лише один уміщається в 9 кроків.",
			"повторити до <дійшов до мети?>\n   якщо <попереду стіна?> то\n      поворот _\n   інакше\n      _"
		],
		scene: {
			theme: "winter",
			finish: "well"
		}
	},
	{
		id: "g5-spirit",
		tier: "intro",
		title: "Гоблін-підривник",
		task: ["Гоблін-підривник стереже дорогу до джерела. Коли герой наближається на дві клітинки, гоблін рухається назустріч.", "Виконай команду удару, коли ворог опиниться перед героєм, і дійди до джерела."],
		map: [
			"#########",
			"#S.....F#",
			"#########"
		],
		blocks: [
			"move",
			"attack",
			"repeat"
		],
		goals: [{ type: "finish" }],
		enemies: [{
			kind: "spirit",
			x: 4,
			y: 1
		}],
		stars: {
			three: 4,
			two: 7
		},
		hint: "Зроби крок — гоблін підбіжить упритул. Тоді **вдарити**, а далі йди до джерела.",
		hints: [
			"Що робить гоблін, коли герой підходить ближче?",
			"Зроби крок, і гоблін підбіжить упритул. Вдар його, а потім іди до джерела.",
			"крок уперед\n_\nповторити _ разів\n   крок уперед"
		],
		gift: {
			name: "Дерев'яний меч",
			skill: "**вдарити**: герой проганяє ворогів."
		},
		scene: {
			theme: "spring",
			finish: "well"
		}
	},
	{
		id: "g5-glade",
		tier: "practice",
		title: "Дрова на галявині",
		task: ["На галявині лежать дрова, а гоблін у бочці рухається туди-сюди.", "Збери всі дрова. Обери безпечний маршрут, обходячи гобліна або використовуючи команду удару."],
		map: [
			"#########",
			"#S......#",
			"#..#..c.#",
			"#.c.....#",
			"#....#..#",
			"#.....c.#",
			"#########"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"collect",
			"attack",
			"repeat"
		],
		goals: [{ type: "crystals" }],
		enemies: [{
			kind: "slime",
			x: 4,
			y: 3,
			walk: "across",
			sight: 1
		}],
		stars: {
			three: 20,
			two: 28
		},
		hint: "Гоблін у бочці помічає героя лише впритул. Якщо він на шляху — **вдарити**, інакше обійди його.",
		hints: [
			"Де лежать дрова і куди котиться гоблін?",
			"Збирай дрова по черзі. Якщо гоблін на шляху, то **вдарити**, інакше обійди його.",
			"крок уперед\nповорот праворуч\nкрок уперед\nкрок уперед\nвзяти\n_ (далі до наступних дров)"
		],
		scene: {
			theme: "spring",
			item: "wood",
			npcs: [{
				who: "hunter",
				x: 3,
				y: 2
			}]
		}
	},
	{
		id: "g5-guards",
		tier: "challenge",
		title: "Варта біля дровітні",
		task: ["Біля дровітні є кілька гоблінів.", "Переможи всіх гоблінів. Повторюй перевірку: якщо попереду ворог, виконай команду удару, інакше зроби крок."],
		map: [
			"##########",
			"#S.......#",
			"##########"
		],
		blocks: [
			"move",
			"attack",
			"repeat",
			"repeatUntil",
			"if",
			"ifElse",
			"enemyAhead",
			"wallAhead"
		],
		goals: [{ type: "enemies" }],
		enemies: [{
			kind: "goblin",
			x: 4,
			y: 1,
			walk: "across",
			sight: 2
		}, {
			kind: "goblin",
			x: 7,
			y: 1,
			walk: "across",
			sight: 2
		}],
		hearts: 3,
		stars: {
			three: 5,
			two: 8
		},
		hint: "Повторюй: якщо попереду ворог, то вдарити, інакше крок.",
		hints: [
			"Чи знаєш ти, на якій клітинці кожен гоблін?",
			"Перед кожним ходом перевіряй умову **попереду ворог?**: так — вдар, ні — крок.",
			"повторити _ разів\n   якщо <попереду ворог?> то\n      _\n   інакше\n      _"
		],
		scene: {
			theme: "summer",
			props: [{
				kind: "woodshed",
				x: 7,
				y: -1
			}]
		}
	},
	{
		id: "g6-bear",
		tier: "challenge",
		title: "Ватажок гоблінів",
		task: ["Ватажок гоблінів перегородив дорогу до бабусі. Для перемоги над ним потрібно три удари; він також завдає ударів.", "Підійди до ворога, переможи його й доведи героя до бабусі."],
		map: [
			"#########",
			"#S......#",
			"#######.#",
			"#F......#",
			"#########"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"attack",
			"repeat",
			"repeatUntil",
			"enemyAhead",
			"wallAhead",
			"atFinish",
			"if",
			"ifElse"
		],
		goals: [{ type: "enemies" }, { type: "finish" }],
		enemies: [{
			kind: "bear",
			x: 6,
			y: 1,
			boss: true,
			sight: 2
		}],
		hearts: 3,
		stars: {
			three: 11,
			two: 16
		},
		hint: "Іди, доки попереду не з'явиться ватажок, тоді вдар тричі. Далі шлях до бабусі вільний.",
		hints: [
			"Скільки ударів витримує ватажок?",
			"Іди, доки попереду не з'явиться ватажок, вдар його тричі, а далі йди стежкою до бабусі.",
			"повторити до <попереду ворог?>\n   крок уперед\nповторити _ разів\n   вдарити\nповторити до <дійшов до мети?>\n   якщо <попереду стіна?> то\n      _\n   інакше\n      _"
		],
		scene: {
			theme: "summer",
			finish: "grandma"
		}
	},
	{
		id: "v-ambush",
		tier: "intro",
		title: "Засідка в ущелині",
		task: ["Гобліни наближаються до героя з іншого кінця ущелини.", "Залишайся на місці. Повторюй: якщо попереду ворог, виконай команду удару, інакше зачекай. Переможи всіх ворогів на полі."],
		map: [
			"##########",
			"#S.......#",
			"##########"
		],
		blocks: [
			"move",
			"attack",
			"wait",
			"forever",
			"ifElse",
			"enemyAhead"
		],
		goals: [{ type: "enemies" }],
		enemies: [{
			kind: "goblin",
			x: 6,
			y: 1,
			sees: "line",
			sight: 7
		}, {
			kind: "goblin",
			x: 8,
			y: 1,
			sees: "line",
			sight: 7,
			walk: "patrol",
			route: [{
				x: 8,
				y: 1
			}, {
				x: 7,
				y: 1
			}]
		}],
		hearts: 3,
		stars: {
			three: 5,
			two: 7
		},
		hint: "**Завжди**: **якщо попереду ворог? — вдарити, інакше — зачекати**. Гобліни самі прийдуть до тебе.",
		hints: [
			"Чи треба героєві кудись іти?",
			"Стій на місці й у циклі **завжди** перевіряй умову **попереду ворог?**: так — вдар, ні — зачекай.",
			"завжди\n   якщо <попереду ворог?> то\n      _\n   інакше\n      _"
		],
		gift: {
			name: "Щит",
			skill: "**зачекати**: герой стоїть і чекає слушної миті."
		},
		scene: { theme: "summer" }
	},
	{
		id: "v-unseen",
		tier: "practice",
		title: "Не трапитися на очі",
		task: ["Ватажок бачить уздовж свого ряду та стовпця, але не крізь кущі.", "Знайди шлях до мети, на якому герой не потрапить у поле зору ватажка."],
		map: [
			"###########",
			"#S........#",
			"#.#########",
			"#........F#",
			"###########"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"repeat"
		],
		goals: [{ type: "finish" }],
		enemies: [{
			kind: "bear",
			x: 9,
			y: 1,
			boss: true,
			sees: "line",
			sight: 5
		}],
		hearts: 1,
		stars: {
			three: 6,
			two: 9
		},
		hint: "Верхня стежка коротша, але ватажок дивиться вздовж неї. Спустися вниз за кущі й іди нижньою стежкою.",
		hints: [
			"Куди дивиться ватажок і де кущі закривають йому погляд?",
			"Спершу спустися на нижню стежку за кущі, а там іди до кінця.",
			"поворот праворуч\nповторити _ разів\n   крок уперед\nповорот _\nповторити _ разів\n   крок уперед"
		],
		scene: { theme: "summer" }
	},
	{
		id: "v-patrol",
		tier: "challenge",
		title: "Патруль на стежці",
		task: ["Стежкою до джерела рухаються патрульні гобліни, а на клітинках ростуть гриби.", "Створи одну програму для обох полів: збери всі гриби, переможи всіх ворогів і дійди до джерела. Перед рухом перевіряй, чи є попереду ворог."],
		map: [
			"#############",
			"#S.c..c..c.F#",
			"#############"
		],
		blocks: [
			"move",
			"collect",
			"attack",
			"repeatUntil",
			"if",
			"ifElse",
			"enemyAhead",
			"onCrystal",
			"atFinish"
		],
		goals: [
			{ type: "crystals" },
			{ type: "enemies" },
			{ type: "finish" }
		],
		enemies: [{
			kind: "goblin",
			x: 8,
			y: 1,
			walk: "patrol",
			route: [{
				x: 9,
				y: 1
			}, {
				x: 5,
				y: 1
			}],
			sight: 0
		}, {
			kind: "goblin",
			x: 10,
			y: 1,
			sees: "line",
			sight: 3
		}],
		hearts: 3,
		stars: {
			three: 9,
			two: 12
		},
		hint: "**Повторити до ‹дійшов до мети?›**: якщо ворог попереду — вдарити, інакше — крок і **якщо тут щось є? — взяти**.",
		hints: [
			"Що має робити герой, коли попереду патрульний? А коли ні?",
			"Повторюй до мети: якщо ворог попереду, то вдар, інакше крок і **якщо тут щось є? то взяти**.",
			"повторити до <дійшов до мети?>\n   якщо <попереду ворог?> то\n      _\n   інакше\n      крок уперед\n      якщо <_> то\n         взяти"
		],
		scene: {
			theme: "summer",
			item: "apple",
			finish: "well"
		},
		fields: [{
			map: [
				"##########",
				"#S..c.c.F#",
				"##########"
			],
			enemies: [{
				kind: "goblin",
				x: 6,
				y: 1,
				walk: "patrol",
				route: [{
					x: 7,
					y: 1
				}, {
					x: 3,
					y: 1
				}],
				sight: 0
			}]
		}]
	},
	{
		id: "c-apples",
		tier: "practice",
		title: "Гриби все далі",
		task: ["Уздовж стежки ростуть гриби. Відстань до першого гриба — один крок, а кожна наступна ділянка на крок довша.", "Збери всі гриби. Використай лічильник кількості кроків і збільшуй його на 1 після кожного збирання."],
		map: [
			"#############",
			"#Sc.c..c...c#",
			"#############"
		],
		blocks: [
			"move",
			"collect",
			"repeat",
			"counter"
		],
		goals: [{ type: "crystals" }],
		stars: {
			three: 7,
			two: 11
		},
		hint: "Присвой лічильнику початкове значення 1. Потім чотири рази: повтори (лічильник) кроків, візьми гриб і зміни лічильник на 1.",
		hints: [
			"На скільки кроків далі росте кожен наступний гриб?",
			"Лічильник пам'ятає, скільки кроків іти. Пройди стільки, візьми гриб і додай до лічильника 1.",
			"надати лічильник значення _\nповторити 4 рази\n   повторити (лічильник) разів\n      крок уперед\n   взяти\n   змінити лічильник на _"
		],
		gift: {
			name: "Рахівниця",
			skill: "**лічильник**: змінна, яка зберігає числове значення."
		},
		scene: {
			theme: "summer",
			item: "apple"
		}
	},
	{
		id: "c-spiral",
		tier: "practice",
		title: "Равлик у траві",
		task: ["Вказівник стоїть наприкінці спіральної стежки. Перша ділянка має довжину 1 крок, кожна наступна на крок довша.", "Доведи героя до вказівника. Використай лічильник довжини ділянки, збільшуй його на 1 та повертай праворуч."],
		map: [
			"#########",
			"##.....F#",
			"##.######",
			"##.#S.###",
			"##.##.###",
			"##....###",
			"#########"
		],
		blocks: [
			"move",
			"turnRight",
			"repeat",
			"counter"
		],
		goals: [{ type: "finish" }],
		stars: {
			three: 7,
			two: 12
		},
		hint: "Присвой лічильнику початкове значення 1. П'ять разів: повтори (лічильник) кроків, поверни праворуч і зміни лічильник на 1.",
		hints: [
			"Як змінюється довжина відрізків стежки?",
			"Пройди (лічильник) кроків, поверни праворуч і додай до лічильника 1. Почни з 1.",
			"надати лічильник значення _\nповторити _ разів\n   повторити (лічильник) разів\n      крок уперед\n   поворот праворуч\n   змінити лічильник на 1"
		],
		scene: { theme: "summer" }
	},
	{
		id: "f-stairs",
		tier: "intro",
		title: "Сходинки до пасіки",
		task: ["До пасіки веде стежка з п'яти однакових сходинок.", "Створи власний блок (функцію) для проходження однієї сходинки з чотирьох команд. Виклич його для кожної сходинки, щоб дійти до пасіки."],
		map: [
			"########",
			"######F#",
			"#####..#",
			"####..##",
			"###..###",
			"##..####",
			"#S.#####",
			"########"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"procedure"
		],
		procedure: "сходинка",
		goals: [{ type: "finish" }],
		stars: {
			three: 10,
			two: 14
		},
		hint: "Під **визначити сходинка**: крок, ліворуч, крок, праворуч. А головна програма — п'ять блоків **сходинка**.",
		hints: [
			"Яка частина стежки повторюється?",
			"Сходинка: крок, ліворуч, крок, праворуч. Склади її під **визначити сходинка**, а в головній програмі викликай блок **сходинка**.",
			"визначити сходинка\n   крок уперед\n   поворот ліворуч\n   _\n   _\n\nсходинка\nсходинка\n_"
		],
		gift: {
			name: "Записник",
			skill: "**визначити**: свій блок із кількох команд."
		},
		scene: {
			theme: "summer",
			npcs: [{
				who: "grandpa",
				x: 7,
				y: 2
			}]
		}
	},
	{
		id: "b-define",
		tier: "practice",
		title: "Зламаний робот: сходинки",
		task: ["Робот спускається сходинками до джерела, але помиляється після першої сходинки.", "Виправ визначення власного блока «сходинка», не змінюючи головну програму. Робот має дістатися джерела."],
		map: [
			"#######",
			"#S.####",
			"##..###",
			"###..##",
			"####..#",
			"#####F#",
			"#######"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"procedure"
		],
		procedure: "сходинка",
		goals: [{ type: "finish" }],
		stars: {
			three: 9,
			two: 12
		},
		hint: "Пройди одну сходинку пальцем по мапі: куди треба повернути в кінці, щоб дивитися туди, куди йде стежка?",
		hints: [
			"Пройди одну сходинку пальцем по мапі. Куди дивиться робот наприкінці?",
			"Помилка в останньому повороті **сходинки**: після нього робот має дивитися туди ж, куди на початку.",
			"визначити сходинка\n   крок уперед\n   поворот праворуч\n   крок уперед\n   поворот _"
		],
		scene: {
			theme: "summer",
			finish: "well"
		},
		broken: {
			steps: [
				"call",
				"call",
				"call",
				"call"
			],
			definition: {
				name: "сходинка",
				body: [
					"move",
					"turnRight",
					"move",
					"turnRight"
				]
			}
		}
	},
	{
		id: "f-apples",
		tier: "practice",
		title: "Гриби під ялинками",
		task: ["Під ялинками біля стежки ростуть гриби для бабусі.", "Створи власний блок (функцію), який складається із семи команд: забрати гриб і повернутися на стежку. Викликай його біля кожної ялинки. Збери всі гриби та дійди до бабусі."],
		map: [
			"############",
			"##c##c###c##",
			"#S........F#",
			"############"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"collect",
			"procedure"
		],
		procedure: "по гриб",
		goals: [{ type: "crystals" }, { type: "finish" }],
		stars: {
			three: 20,
			two: 26
		},
		hint: "Під **визначити по гриб**: ліворуч, крок, взяти, праворуч, праворуч, крок, ліворуч. Головна програма: крок, по гриб, три кроки, по гриб, чотири кроки, по гриб, крок.",
		hints: [
			"Що однакове біля кожної ялинки?",
			"По гриб: ліворуч, крок, взяти, розвернутися, крок, ліворуч. Склади це в блок **по гриб** і викликай його біля ялинок.",
			"визначити по гриб\n   поворот ліворуч\n   крок уперед\n   взяти\n   поворот праворуч\n   поворот праворуч\n   _\n   _\n\nкрок уперед\nпо гриб\n_"
		],
		scene: {
			theme: "summer",
			item: "apple",
			finish: "grandma"
		}
	},
	{
		id: "c-stones",
		tier: "practice",
		title: "Завали на стежці",
		task: ["На стежці до вказівника є завали, кожен можна обійти однаково.", "Створи власний блок (функцію) з восьми команд для обходу завалу. Викликай його біля кожного завалу, щоб дійти до вказівника."],
		map: [
			"##############",
			"##...#......##",
			"#S.#...#..#.F#",
			"##############"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"procedure"
		],
		procedure: "обійти",
		goals: [{ type: "finish" }],
		stars: {
			three: 17,
			two: 23
		},
		hint: "Під **визначити обійти**: ліворуч, крок, праворуч, два кроки, праворуч, крок, ліворуч. Головна програма: крок, обійти, два кроки, обійти, крок, обійти, крок.",
		hints: [
			"Скільки команд займає один обхід завалу?",
			"Обхід: ліворуч, крок, праворуч, два кроки, праворуч, крок, ліворуч. Склади його в **обійти** і викликай його перед кожним завалом.",
			"визначити обійти\n   поворот ліворуч\n   крок уперед\n   поворот праворуч\n   _\n\nкрок уперед\nобійти\n_"
		],
		scene: { theme: "summer" }
	},
	{
		id: "f-bushes",
		tier: "practice",
		title: "Кущі на стежці",
		task: ["Кущі на стежці до джерела розташовані по-різному.", "Створи власний блок (функцію) для обходу куща. У головній програмі повторюй: якщо попереду перешкода, виклич функцію обходу, інакше зроби крок. Дійди до джерела."],
		map: [
			"################",
			"##......#.....##",
			"#S.#..#...#.#.F#",
			"################"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"repeatUntil",
			"ifElse",
			"wallAhead",
			"atFinish",
			"procedure"
		],
		procedure: "обійти",
		goals: [{ type: "finish" }],
		stars: {
			three: 15,
			two: 19
		},
		hint: "Повторюй, доки не дійдеш до мети: якщо попереду стіна, то **обійти**, інакше крок. Блок **обійти** — той самий, що на завалах.",
		hints: [
			"Чи знаєш ти, де кущі на кожному полі?",
			"Програма сама вирішує: якщо попереду кущ, то **обійти**, інакше крок. **Обійти** той самий, що на завалах.",
			"повторити до <дійшов до мети?>\n   якщо <попереду стіна?> то\n      _\n   інакше\n      _"
		],
		scene: {
			theme: "summer",
			finish: "well"
		},
		fields: [{ map: [
			"################",
			"#...######...###",
			"#S#...........F#",
			"################"
		] }, { map: [
			"################",
			"##...#...#...###",
			"#S.#...#...#..F#",
			"################"
		] }]
	},
	{
		id: "c-rocks",
		tier: "challenge",
		title: "Гриби за завалами",
		task: ["Між завалами кожна наступна ділянка стежки на крок довша. За кожним завалом росте гриб.", "Збери всі гриби. Використай лічильник довжини ділянки та власний блок (функцію) для обходу завалу. Після кожного гриба збільшуй лічильник на 1."],
		map: [
			"###############",
			"##...#...##...#",
			"#S.#c..#c...#c#",
			"###############"
		],
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"collect",
			"repeat",
			"counter",
			"procedure"
		],
		procedure: "обійти",
		goals: [{ type: "crystals" }],
		stars: {
			three: 17,
			two: 20
		},
		hint: "Три рази: повтори (лічильник) кроків, обійти, взяти, зміни лічильник на 1. На початку присвой лічильнику значення 1.",
		hints: [
			"Що змінюється від завалу до завалу, а що ні?",
			"Обхід завжди однаковий: це твій блок **обійти**. А кроків між завалами щоразу більше: це лічильник.",
			"надати лічильник значення 1\nповторити _ разів\n   повторити (лічильник) разів\n      крок уперед\n   _\n   взяти\n   змінити лічильник на _"
		],
		scene: {
			theme: "summer",
			item: "apple"
		}
	}
];
// src/levels/python-start.ts
/**
* «Python: перші кроки», for students who have never written a program in text. It goes in six small chapters, in the
* order of the school books (Ривкінд, 6 кл. § 7.1 and 7 кл. § 2.2): a variable as a box, what a box holds, the hero's
* commands, `input()`, turning words into numbers and back, and counting. Each level brings one small idea in two or
* three short sentences, and a new word comes only after the student has seen the thing it names. The first levels
* have the hero's commands written already, so the student only changes what lies in a box.
* The ideas have no blocks, so `<EduBlocks>` and the block course skip these levels (`language: "python"`).
* The levels that teach an idea pass only when the program uses it (`uses`, `prints`), and the levels with `input()`
* have fields with other answers, so the answer cannot be written into the program by hand.
* The reference solutions are in `pythonSolutions`.
*/
/** The hero's house: its door opens onto the start cell (1, 1). */
var HOME = {
	kind: "house",
	x: -.5,
	y: -2
};
/** A straight path of `steps` cells from the start to an item: `#S...c#`. */
var straight = (steps, end = "c") => {
	const wall = "#".repeat(steps + 3);
	return [
		wall,
		`#S${".".repeat(steps - 1)}${end}#`,
		wall
	];
};
/** A path `first` cells to the right, then `second` cells down after a right turn, to an item. */
var corner = (first, second) => {
	const width = first + 3;
	const turn = first + 1;
	const row = (cell) => `${"#".repeat(turn)}${cell}${"#".repeat(width - turn - 1)}`;
	return [
		"#".repeat(width),
		`#S${".".repeat(first)}#`,
		...Array.from({ length: second - 1 }, () => row(".")),
		row("c"),
		"#".repeat(width)
	];
};
/** Stairs: `n` cells right, `n` down after a right turn, then `2n` right after a left turn, to the finish. */
var stairs = (n) => {
	const width = 3 * n + 3;
	const turn = n + 1;
	const row = (body) => `${body}${"#".repeat(width - body.length)}`;
	return [
		"#".repeat(width),
		row(`#S${".".repeat(n)}`),
		...Array.from({ length: n - 1 }, () => row(`${"#".repeat(turn)}.`)),
		row(`${"#".repeat(turn)}${".".repeat(2 * n)}F`),
		"#".repeat(width)
	];
};
/** A villager who waits for the hero, on the wall cell below the path at `x`. */
var below = (who, x) => [{
	who,
	x,
	y: 2
}];
/** The levels of «Python: перші кроки» in six small chapters, in the order of play. See `pythonStartChapters`. */
var pythonLevelGroups = {
	pyHero: [
		{
			id: "py-methods",
			language: "python",
			tier: "intro",
			title: "Перші команди",
			task: ["Дрова лежать за 3 клітинки від хати.", "Допиши програму: зроби три кроки вперед командами `hero.move()` (одна команда на рядок), потім візьми дрова через `hero.collect()`."],
			lesson: {
				title: "Як дати героєві команду",
				text: [
					"У програмі герой має назву hero. Для виклику його команди напиши hero, крапку, назву команди та дужки.",
					"`hero.move()` — один крок уперед. `hero.collect()` — взяти те, що лежить під ногами.",
					"Кожна команда пишеться з нового рядка. Дужки в кінці обов'язкові."
				],
				example: "hero.move()      # крок\nhero.collect()   # взяти\n"
			},
			starter: "hero.move()\n",
			map: straight(3),
			blocks: ["move", "collect"],
			goals: [{ type: "crystals" }],
			stars: {
				three: 4,
				two: 6
			},
			hint: "Три рядки `hero.move()` і один `hero.collect()`.",
			hints: [
				"Скільки клітинок до дров? Стільки разів і треба зробити крок.",
				"Крок — `hero.move()`, взяти — `hero.collect()`. Кожна команда з нового рядка.",
				"hero.move()\nhero.move()\nhero.____()\nhero.________()"
			],
			gift: {
				name: "Чоботи мандрівника",
				skill: "hero.move() і hero.collect(): герой ходить і бере речі."
			},
			scene: {
				theme: "autumn",
				item: "wood",
				props: [HOME, {
					kind: "woodshed",
					x: 3,
					y: -1
				}]
			}
		},
		{
			id: "py-move-number",
			language: "python",
			tier: "intro",
			title: "Число в дужках",
			task: ["Дрова лежать за 6 клітинок.", "Напиши програму, яка перемістить героя на 6 кроків уперед і візьме дрова. Спробуй використати лише два рядки."],
			lesson: {
				title: "Багато кроків одним рядком",
				text: ["У дужки можна написати число: `hero.move(6)` — це 6 кроків.", "Так коротше: один рядок замість шести."],
				example: "hero.move(2)   # 2 кроки\n"
			},
			starter: "# Дійди до дров і візьми їх.\n",
			map: straight(6),
			blocks: ["move", "collect"],
			goals: [{ type: "crystals" }],
			stars: {
				three: 2,
				two: 4
			},
			hint: "`hero.move(6)`, а потім `hero.collect()`.",
			hints: [
				"Скільки кроків до дров? Це число можна написати в дужках.",
				"`hero.move(6)` робить 6 кроків одним рядком. Потім візьми дрова.",
				"hero.move(_)\nhero.collect()"
			],
			scene: {
				theme: "autumn",
				item: "wood",
				props: [HOME, {
					kind: "woodshed",
					x: 6,
					y: -1
				}]
			}
		},
		{
			id: "py-turns",
			language: "python",
			tier: "intro",
			title: "Поворот",
			task: ["Яблуко за рогом: 3 клітинки праворуч на полі, потім 3 вниз.", "Напиши команди руху й повороту, щоб герой дістався яблука та взяв його."],
			lesson: {
				title: "Як повернути",
				text: ["`hero.turn_right()` — повернути праворуч. `hero.turn_left()` — повернути ліворуч.", "Герой повертається на місці, без кроку. Праворуч і ліворуч — це від героя, куди він дивиться."],
				example: "hero.turn_right()   # тепер герой дивиться вниз\n"
			},
			starter: "# Іди вправо, поверни, іди вниз.\n",
			map: corner(3, 3),
			blocks: [
				"move",
				"turnLeft",
				"turnRight",
				"collect"
			],
			goals: [{ type: "crystals" }],
			stars: {
				three: 4,
				two: 6
			},
			hint: "`hero.move(3)`, `hero.turn_right()`, `hero.move(3)`, `hero.collect()`.",
			hints: [
				"Куди треба повернути, коли дійдеш до рогу: праворуч чи ліворуч?",
				"Іди вправо, поверни праворуч командою `hero.turn_right()`, іди вниз і візьми.",
				"hero.move(_)\nhero.turn_____()\nhero.move(_)\nhero.collect()"
			],
			gift: {
				name: "Компас",
				skill: "hero.turn_right() і hero.turn_left(): герой повертає."
			},
			scene: {
				theme: "autumn",
				item: "apple",
				props: [HOME]
			}
		},
		{
			id: "py-print",
			language: "python",
			tier: "intro",
			title: "Герой говорить",
			task: ["Дід біля вказівника чекає на привітання.", "Виведи через `print()` точний текст `Добрий день!`, потім перемісти героя до вказівника за 5 клітинок."],
			lesson: {
				title: "Як сказати вголос",
				text: ["`print(\"…\")` — ще одна команда: герой каже вголос те, що в дужках.", "Слова пиши в лапках: `print(\"Привіт!\")`. Сказане видно у віконці під кодом."],
				example: "print(\"Привіт!\")   # герой каже: Привіт!\n"
			},
			starter: "# Спершу привітайся, потім іди.\n",
			map: straight(5, "F"),
			blocks: ["move"],
			goals: [{ type: "finish" }],
			uses: ["print"],
			prints: "Добрий день!",
			stars: {
				three: 3,
				two: 5
			},
			hint: "`print(\"Добрий день!\")`, а потім `hero.move(5)`.",
			hints: [
				"Що треба зробити спершу: сказати чи піти?",
				"Тобі потрібні дві команди: print, щоб сказати, і hero.move, щоб піти.",
				"print(\"_____\")\nhero.move(_)"
			],
			gift: {
				name: "Горн",
				skill: "print(): герой говорить."
			},
			scene: {
				theme: "autumn",
				props: [HOME],
				npcs: below("grandpa", 6)
			}
		},
		{
			id: "py-fix",
			language: "python",
			tier: "intro",
			title: "Виправ робота",
			task: ["У початковій програмі три помилки.", "Виправ команди так, щоб герой пройшов 3 клітинки до вказівника та вивів `Привіт`. Запускай програму після виправлень і перевіряй повідомлення Python."],
			lesson: {
				title: "Помилки — це нормально",
				text: [
					"Повідомлення Python допомагає знайти причину помилки та рядок коду. Виправляй помилки по черзі.",
					"Часті помилки: забули дужки, написали Hero з великої літери, забули лапки навколо слів.",
					"Команди героя через крапку ще називають методами. Це просто **що вміє герой**."
				],
				example: "hero.move()    # дужки є\nprint(\"Ура\")    # слова в лапках\n"
			},
			starter: "hero.move\nHero.move(2)\nprint(Привіт)\n",
			map: straight(3, "F"),
			blocks: ["move"],
			goals: [{ type: "finish" }],
			uses: ["print"],
			prints: "Привіт",
			stars: {
				three: 4,
				two: 6
			},
			hint: "`hero.move()`, `hero.move(2)`, `print(\"Привіт\")`.",
			hints: [
				"Python показує номер рядка з помилкою. Почни з нього.",
				"Рядок 1 без дужок, у рядку 2 велика літера H, у рядку 3 слово без лапок.",
				"hero.____()\nhero.move(_)\nprint(\"______\")"
			],
			scene: {
				theme: "autumn",
				props: [HOME],
				npcs: below("grandpa", 4)
			}
		}
	],
	pyBoxes: [
		{
			id: "py-box-first",
			language: "python",
			tier: "intro",
			title: "Змінна з числом",
			task: ["Дрова лежать за 3 клітинки. Початкова змінна `steps` має значення 0.", "Зміни значення `steps` на 3. Запусти програму: герой має дійти до дров і взяти їх."],
			lesson: {
				title: "Що таке змінна",
				text: [
					"Рядок `steps = 0` створює змінну з назвою steps і присвоює їй значення 0. Уяви змінну як підписану скриньку для значення.",
					"`hero.move(steps)` — герой іде стільки кроків, скільки вказано у змінній steps. Нижні рядки вже готові.",
					"Заміни 0 на інше число й натисни **Запустити**."
				],
				example: "steps = 5   # у змінній steps лежить 5\n"
			},
			starter: "steps = 0\n# Нижче все готово.\nhero.move(steps)\nhero.collect()\n",
			map: straight(3),
			blocks: ["move", "collect"],
			goals: [{ type: "crystals" }],
			uses: ["variable"],
			stars: {
				three: 4,
				two: 6
			},
			hint: "Перший рядок має бути `steps = 3`.",
			hints: [
				"Скільки клітинок до дров?",
				"Герой іде стільки кроків, скільки вказано у змінній steps. Присвой змінній це число.",
				"`steps = _`"
			],
			scene: {
				theme: "autumn",
				item: "wood",
				props: [HOME, {
					kind: "woodshed",
					x: 3,
					y: -1
				}]
			}
		},
		{
			id: "py-box-twice",
			language: "python",
			tier: "intro",
			title: "Одна змінна, два рази",
			task: ["Шлях до яблука складається з двох ділянок по 4 клітинки: праворуч, потім униз.", "Присвой змінній `steps` значення 4. Готові команди мають провести героя обома ділянками та взяти яблуко."],
			lesson: {
				title: "Одну змінну можна використовувати багато разів",
				text: ["Герой бере число зі змінної steps двічі: коли йде вправо і коли йде вниз.", "Тому число міняєш лише в одному місці, у рядку steps = …"],
				example: "steps = 2\n# герой іде 2 кроки, повертає, і ще 2 кроки\n"
			},
			starter: "steps = 0\n# Нижче все готово.\nhero.move(steps)\nhero.turn_right()\nhero.move(steps)\nhero.collect()\n",
			map: corner(4, 4),
			blocks: [
				"move",
				"turnRight",
				"collect"
			],
			goals: [{ type: "crystals" }],
			uses: ["variable"],
			stars: {
				three: 7,
				two: 10
			},
			hint: "Перший рядок має бути `steps = 4`.",
			hints: [
				"Скільки клітинок у кожній частині стежки?",
				"Обидві частини однакові, тому одне число в змінній підходить для обох.",
				"`steps = _`"
			],
			scene: {
				theme: "autumn",
				item: "apple",
				props: [HOME]
			}
		},
		{
			id: "py-box-new",
			language: "python",
			tier: "intro",
			title: "Нове число в змінній",
			task: ["До яблука потрібно пройти 2 клітинки праворуч і 4 вниз.", "Залиш перше присвоєння `steps = 2`. Після повороту зміни друге присвоєння, щоб герой пройшов 4 клітинки вниз і взяв яблуко."],
			lesson: {
				title: "Нове число замінює старе",
				text: ["Змінна має поточне значення. Нове присвоєння замінює попереднє значення.", "У цій програмі команди виконуються згори вниз. Кожен виклик hero.move(steps) використовує поточне значення steps."],
				example: "apples = 5   # у змінній 5\napples = 7   # тепер у змінній 7, а 5 зникло\n"
			},
			starter: "steps = 2\nhero.move(steps)\nhero.turn_right()\nsteps = 2\nhero.move(steps)\nhero.collect()\n",
			map: corner(2, 4),
			blocks: [
				"move",
				"turnRight",
				"collect"
			],
			goals: [{ type: "crystals" }],
			uses: ["variable"],
			stars: {
				three: 8,
				two: 11
			},
			hint: "Друге присвоєння steps = … стоїть після повороту. Присвой змінній значення 4.",
			hints: [
				"Скільки клітинок униз після повороту?",
				"Друге присвоєння steps = … виконується після повороту. Зміни його значення.",
				"steps = 2\n...\nsteps = _"
			],
			scene: {
				theme: "autumn",
				item: "apple",
				props: [HOME]
			}
		},
		{
			id: "py-box-two",
			language: "python",
			tier: "intro",
			title: "Дві змінні",
			task: ["До гарбуза 5 клітинок праворуч і 2 вниз.", "Присвой змінній `forward` кількість кроків праворуч, а `down` — кількість кроків униз. Запусти програму, щоб герой узяв гарбуз."],
			lesson: {
				title: "У кожної змінної своя назва",
				text: [
					"Змінних може бути скільки завгодно. Їх розрізняють за назвою.",
					"Назва підказує, що лежить усередині: forward — скільки вперед, down — скільки вниз.",
					"У цих завданнях використовуй назви латинськими літерами без пробілів."
				],
				example: "forward = 1\ndown = 6\n"
			},
			starter: "forward = 0\ndown = 0\n# Нижче все готово.\nhero.move(forward)\nhero.turn_right()\nhero.move(down)\nhero.collect()\n",
			map: corner(5, 2),
			blocks: [
				"move",
				"turnRight",
				"collect"
			],
			goals: [{ type: "crystals" }],
			uses: ["variable"],
			stars: {
				three: 8,
				two: 11
			},
			hint: "`forward = 5` і `down = 2`.",
			hints: [
				"Скільки клітинок управо? А скільки вниз?",
				"Присвой forward кількість кроків праворуч, а down — кількість кроків униз.",
				"forward = _\ndown = _"
			],
			scene: {
				theme: "autumn",
				item: "carrot",
				props: [HOME]
			}
		},
		{
			id: "py-box-make",
			language: "python",
			tier: "intro",
			title: "Створи змінну",
			task: ["Дрова лежать за 6 клітинок.", "Створи змінну `steps` зі значенням 6 у першому рядку, перед готовими командами героя. Запусти програму: герой має взяти дрова."],
			lesson: {
				title: "Як створити змінну",
				text: [
					"Напиши назву, знак присвоєння = і значення. Наприклад, `distance = 4` створює змінну distance зі значенням 4.",
					"Знак = означає присвоєння: ліворуч назва змінної, праворуч значення або вираз.",
					"Змінна так зветься, бо число в ній можна змінити."
				],
				example: "coins = 10   # нова змінна coins, у ній 10\n"
			},
			starter: "# Створи тут змінну steps.\n\nhero.move(steps)\nhero.collect()\n",
			map: straight(6),
			blocks: ["move", "collect"],
			goals: [{ type: "crystals" }],
			uses: ["variable"],
			stars: {
				three: 4,
				two: 6
			},
			hint: "Перед `hero.move(steps)` додай рядок `steps = 6`.",
			hints: [
				"Чого бракує Python у рядку `hero.move(steps)`?",
				"Змінної steps ще немає. Створи її перед командами героя.",
				"steps = _\nhero.move(steps)\nhero.collect()"
			],
			gift: {
				name: "Скринька",
				skill: "steps = 6: ти робиш змінні сам."
			},
			scene: {
				theme: "autumn",
				item: "wood",
				props: [HOME, {
					kind: "woodshed",
					x: 6,
					y: -1
				}]
			}
		},
		{
			id: "py-box-case",
			language: "python",
			tier: "practice",
			title: "Велика чи мала літера",
			task: ["Робот створив змінну, але програма не працює.", "Виправ назви змінної так, щоб вони збігалися в усіх рядках. Герой має пройти 4 клітинки та взяти яблуко."],
			lesson: {
				title: "Steps і steps — різні змінні",
				text: ["Для Python велика й мала літери різні. Steps і steps — дві різні назви.", "Тому назву змінної пиши щоразу однаково, літера в літеру."],
				example: "score = 1\nScore = 5    # це вже інша змінна\nprint(score)  # 1\n"
			},
			starter: "Steps = 4\nhero.move(steps)\nhero.collect()\n",
			map: straight(4),
			blocks: ["move", "collect"],
			goals: [{ type: "crystals" }],
			uses: ["variable"],
			stars: {
				three: 4,
				two: 6
			},
			hint: "У першому рядку Steps з великої літери, а нижче steps з малої. Зроби обидві однаковими.",
			hints: [
				"Порівняй назву змінної в першому і в другому рядку. Чи вони однакові?",
				"Steps і steps для Python різні. Зроби літери однаковими.",
				"_teps = 4\nhero.move(steps)"
			],
			scene: {
				theme: "autumn",
				item: "apple",
				props: [HOME]
			}
		},
		{
			id: "py-variable",
			language: "python",
			tier: "practice",
			title: "Команди і змінна",
			task: ["Шлях до джерела складається з трьох ділянок по 3 клітинки: праворуч, униз, праворуч.", "Допиши програму з готовою змінною `steps`. Передавай її в кожен виклик `hero.move()`, додай потрібні повороти та доведи героя до джерела."],
			lesson: {
				title: "Усе разом",
				text: ["Змінна steps уже задана. Допиши команди руху й повороту. `hero.move(steps)` бере число зі змінної.", "Поворот праворуч — `hero.turn_right()`, ліворуч — `hero.turn_left()`."],
				example: "steps = 2\nhero.move(steps)\nhero.turn_left()\n"
			},
			starter: "steps = 3\n",
			map: [
				"##########",
				"#S...#####",
				"####.#####",
				"####.#####",
				"####...F##",
				"##########"
			],
			blocks: [
				"move",
				"turnLeft",
				"turnRight"
			],
			goals: [{ type: "finish" }],
			uses: ["variable"],
			stars: {
				three: 9,
				two: 12
			},
			hint: "`hero.move(steps)`, поворот праворуч, `hero.move(steps)`, поворот ліворуч, `hero.move(steps)`.",
			hints: [
				"З яких частин складається стежка? Скільки в кожній клітинок?",
				"Три рази `hero.move(steps)`, а між ними поворот праворуч і поворот ліворуч.",
				"hero.move(steps)\nhero.turn_right()\nhero.move(_____)\nhero.turn____()\nhero.move(steps)"
			],
			scene: {
				theme: "autumn",
				finish: "well",
				props: [HOME]
			}
		}
	],
	pyMath: [
		{
			id: "py-plus",
			language: "python",
			tier: "practice",
			title: "Два шматки стежки",
			task: ["Довжини двох ділянок прямої стежки задано змінними `first` і `second`.", "Обчисли їхню суму в дужках `hero.move()`, щоб герой дійшов до дров, і додай команду збирання."],
			lesson: {
				title: "Python уміє рахувати",
				text: ["Зі змінними можна рахувати: + додати, - відняти, * помножити.", "`hero.move(first + second)`: Python спершу додає, а потім герой іде стільки кроків."],
				example: "a = 2\nb = 5\nprint(a + b)   # 7\nprint(b - a)   # 3\nprint(a * b)   # 10\n"
			},
			starter: "first = 3\nsecond = 4\n",
			map: straight(7),
			blocks: ["move", "collect"],
			goals: [{ type: "crystals" }],
			uses: ["variable"],
			stars: {
				three: 7,
				two: 10
			},
			hint: "`hero.move(first + second)`, а потім `hero.collect()`.",
			hints: [
				"Скільки разом клітинок у двох ділянках?",
				"Python може додати сам: first + second прямо в дужках.",
				"hero.move(first + ______)\nhero.collect()"
			],
			gift: {
				name: "Рахівниця",
				skill: "+, - і *: Python рахує за тебе."
			},
			scene: {
				theme: "autumn",
				item: "wood",
				props: [HOME, {
					kind: "woodshed",
					x: 7,
					y: -1
				}]
			}
		},
		{
			id: "py-double",
			language: "python",
			tier: "practice",
			title: "Удвічі далі",
			task: ["Змінна `n` має значення 3. Дрова лежать удвічі далі.", "Використай вираз `n * 2` у виклику `hero.move()`, потім візьми дрова."],
			lesson: {
				title: "Множимо",
				text: ["Зірочка * означає **помножити**: n * 2 — удвічі більше, ніж у змінній n.", "Якщо `n = 3`, то n * 2 дає 6."],
				example: "n = 5\nhero.move(n * 2)   # 10 кроків\n"
			},
			starter: "n = 3\n",
			map: straight(6),
			blocks: ["move", "collect"],
			goals: [{ type: "crystals" }],
			uses: ["variable"],
			stars: {
				three: 5,
				two: 7
			},
			hint: "`hero.move(n * 2)`, а потім `hero.collect()`.",
			hints: [
				"Скільки це — удвічі більше, ніж 3?",
				"У дужках hero.move можна рахувати: n * 2.",
				"hero.move(n * _)\nhero.collect()"
			],
			scene: {
				theme: "autumn",
				item: "wood",
				props: [HOME, {
					kind: "woodshed",
					x: 6,
					y: -1
				}]
			}
		},
		{
			id: "py-total",
			language: "python",
			tier: "practice",
			title: "Решта в змінній",
			task: ["У героя 20 гривень, хліб коштує 7 гривень.", "Обчисли решту та присвой результат змінній `change`. Виведи `Решта: 13`, використовуючи змінну, і доведи героя до продавчині."],
			lesson: {
				title: "Результат — у змінну",
				text: [
					"Результат обчислення можна присвоїти змінній: `change = money - price`.",
					"Python спочатку обчислює праву частину виразу, а потім присвоює результат змінній ліворуч.",
					"print може сказати слова і число разом. Пиши їх через кому: `print(\"Решта:\", change)`."
				],
				example: "apples = 4\npears = 3\ntotal = apples + pears\nprint(\"Разом:\", total)   # Разом: 7\n"
			},
			starter: "money = 20\nprice = 7\n",
			map: straight(4, "F"),
			blocks: ["move"],
			goals: [{ type: "finish" }],
			uses: ["variable", "print"],
			prints: "Решта: 13",
			stars: {
				three: 9,
				two: 12
			},
			hint: "`change = money - price`, потім `print(\"Решта:\", change)` і `hero.move(4)`.",
			hints: [
				"Решта — це скільки було грошей мінус ціна.",
				"Створи змінну change, присвой їй результат money - price та виведи її значення через print().",
				"change = money - _____\nprint(\"Решта:\", ______)\nhero.move(4)"
			],
			scene: {
				theme: "autumn",
				props: [HOME],
				npcs: below("girl", 5)
			}
		},
		{
			id: "py-count",
			language: "python",
			tier: "practice",
			title: "Рахуємо гриби",
			task: ["На стежці три гриби.", "Збери всі три. Після кожного збирання збільшуй змінну `mushrooms` на 1. Наприкінці виведи `Грибів: 3`, використовуючи значення змінної."],
			lesson: {
				title: "Змінна-лічильник",
				text: ["`mushrooms = mushrooms + 1` — це не задачка з математики. Це команда.", "Вона збільшує поточне значення змінної на 1. Якщо було 0, після присвоєння стане 1."],
				example: "score = 0\nscore = score + 1   # тепер 1\nscore = score + 1   # тепер 2\nprint(\"Очки:\", score)   # Очки: 2\n"
			},
			starter: "mushrooms = 0\n",
			map: [
				"######",
				"#Sccc#",
				"######"
			],
			blocks: ["move", "collect"],
			goals: [{ type: "crystals" }],
			uses: ["variable", "print"],
			prints: "Грибів: 3",
			stars: {
				three: 18,
				two: 22
			},
			hint: "Тричі: `hero.move()`, `hero.collect()`, `mushrooms = mushrooms + 1`. Потім `print(\"Грибів:\", mushrooms)`.",
			hints: [
				"Що треба зробити біля кожного гриба, крім того, щоб узяти його?",
				"Після кожного `hero.collect()` додай 1 у змінну: `mushrooms = mushrooms + 1`.",
				"hero.move()\nhero.collect()\nmushrooms = mushrooms + _\n...\nprint(\"Грибів:\", _________)"
			],
			scene: {
				theme: "autumn",
				item: "apple",
				props: [HOME],
				npcs: [{
					who: "villager",
					x: 5,
					y: 2
				}]
			}
		}
	],
	pyTypes: [
		{
			id: "py-text-box",
			language: "python",
			tier: "intro",
			title: "Змінна зі словами",
			task: ["Дід біля вказівника чекає на привітання `Добрий день!`.", "Присвой змінній `greeting` цей текст у лапках. Готова програма має вивести привітання та довести героя до вказівника."],
			lesson: {
				title: "Змінна може містити рядок",
				text: ["Змінна може містити не лише число, а й текстовий рядок. Рядок у коді записують у лапках: \"Привіт\".", "`print(greeting)` без лапок каже не слово greeting, а те, що лежить у змінній."],
				example: "word = \"Привіт!\"\nprint(word)   # Привіт!\n"
			},
			starter: "greeting = \"...\"\n# Нижче все готово.\nprint(greeting)\nhero.move(5)\n",
			map: straight(5, "F"),
			blocks: ["move"],
			goals: [{ type: "finish" }],
			uses: ["variable", "print"],
			prints: "Добрий день!",
			stars: {
				three: 4,
				two: 6
			},
			hint: "`greeting = \"Добрий день!\"` — з лапками і знаком оклику.",
			hints: [
				"Що хоче почути дід?",
				"Присвой змінній greeting потрібний рядок у лапках.",
				"`greeting = \"_____ ____!\"`"
			],
			scene: {
				theme: "autumn",
				props: [HOME],
				npcs: below("grandpa", 6)
			}
		},
		{
			id: "py-text-number",
			language: "python",
			tier: "intro",
			title: "Слова і число",
			task: ["Героя звати Тарас, він приніс 3 яблука.", "Присвой змінній `name` ім'я як рядок, а `apples` — ціле число. Готова програма має вивести `Тарас приніс яблук: 3` і довести героя до мети."],
			lesson: {
				title: "Слова в лапках, число без лапок",
				text: [
					"Текстове значення записують у лапках: `name = \"Оля\"`.",
					"Число пишуть без лапок: `apples = 5`.",
					"print може сказати кілька речей одразу. Їх пишуть через кому, а Python ставить між ними пробіл."
				],
				example: "name = \"Оля\"\napples = 5\nprint(name, \"має\", apples)   # Оля має 5\n"
			},
			starter: "name = \"?\"\napples = 0\n# Нижче все готово.\nprint(name, \"приніс яблук:\", apples)\nhero.move(4)\n",
			map: straight(4, "F"),
			blocks: ["move"],
			goals: [{ type: "finish" }],
			uses: ["variable", "print"],
			prints: "Тарас приніс яблук: 3",
			stars: {
				three: 6,
				two: 9
			},
			hint: "`name = \"Тарас\"` і `apples = 3`.",
			hints: [
				"Як звати героя? Скільки яблук він приніс?",
				"Ім'я — рядок, тому його записують у лапках. Число — без лапок.",
				"name = \"_____\"\napples = _"
			],
			scene: {
				theme: "autumn",
				finish: "grandma",
				props: [HOME]
			}
		},
		{
			id: "py-types",
			language: "python",
			tier: "intro",
			title: "5 чи \"5\"",
			task: ["Робот записав кількість кроків як рядок `\"5\"` замість числа.", "Виправ тип значення, щоб герой пройшов 5 клітинок і взяв предмет."],
			lesson: {
				title: "Число чи слова",
				text: [
					"5 без лапок — це число. Герой може пройти 5 кроків.",
					"\"5\" у лапках — це рядок, а hero.move() потребує числової кількості кроків.",
					"Подивись на змінну steps під кодом: там видно, що в ній лежить, число чи слова."
				],
				example: "print(5 + 5)       # 10: числа додаються\nprint(\"5\" + \"5\")   # 55: слова склеюються\n"
			},
			starter: "steps = \"5\"\nhero.move(steps)\nhero.collect()\n",
			map: straight(5),
			blocks: ["move", "collect"],
			goals: [{ type: "crystals" }],
			stars: {
				three: 7,
				two: 10
			},
			hint: "Прибери лапки: `steps = 5`.",
			hints: [
				"Подивись на перший рядок. Що в ньому не так з числом 5?",
				"\"5\" у лапках — рядок. Для кількості кроків потрібне число без лапок.",
				"`steps = _`"
			],
			gift: {
				name: "Лупа",
				skill: "Тепер ти відрізняєш число від слів."
			},
			scene: {
				theme: "autumn",
				item: "apple",
				props: [HOME]
			}
		},
		{
			id: "py-float-box",
			language: "python",
			tier: "intro",
			title: "Число з крапкою",
			task: ["Кошик моркви має масу 2,5 кг.", "Присвой змінній `weight` дробове число `2.5`. Програма має вивести `Кошик важить 2.5 кг` і зібрати кошик."],
			lesson: {
				title: "Не всі числа цілі",
				text: ["Два з половиною в Python пишуть так: 2.5. Між цілою частиною і дробовою ставлять крапку, а не кому.", "Дробове число записують без лапок. У Python такі числа мають тип float."],
				example: "price = 12.5   # дванадцять з половиною\n"
			},
			starter: "weight = 0\n# Нижче все готово.\nprint(\"Кошик важить\", weight, \"кг\")\nhero.move(3)\nhero.collect()\n",
			map: straight(3),
			blocks: ["move", "collect"],
			goals: [{ type: "crystals" }],
			uses: ["variable", "print"],
			prints: "Кошик важить 2.5 кг",
			stars: {
				three: 5,
				two: 7
			},
			hint: "`weight = 2.5` — з крапкою, без лапок.",
			hints: [
				"Як записати два з половиною в Python?",
				"Дробову частину відділяють крапкою, і число пишуть без лапок.",
				"`weight = _._`"
			],
			scene: {
				theme: "autumn",
				item: "carrot",
				props: [HOME]
			}
		},
		{
			id: "py-bool",
			language: "python",
			tier: "intro",
			title: "Так чи ні",
			task: ["Хвіртка біля хати зачинена.", "Присвой змінній `door_open` логічне значення `True` без лапок. Готова програма має вивести `Хвіртка відчинена: True` і довести героя до мети."],
			lesson: {
				title: "True і False",
				text: [
					"Буває, що треба зберегти лише **так** чи **ні**. Для цього в Python є True і False.",
					"True означає **так**, False означає **ні**. Пишуть їх з великої літери і без лапок.",
					"Тепер ти знаєш чотири типи даних: цілі числа (int), дробові числа (float), рядки (str) і логічні значення (bool)."
				],
				example: "is_raining = False   # дощу немає\n"
			},
			starter: "door_open = False\n# Нижче все готово.\nprint(\"Хвіртка відчинена:\", door_open)\nhero.move(4)\n",
			map: straight(4, "F"),
			blocks: ["move"],
			goals: [{ type: "finish" }],
			uses: ["variable", "print"],
			prints: "Хвіртка відчинена: True",
			stars: {
				three: 4,
				two: 6
			},
			hint: "`door_open = True` — з великої літери, без лапок.",
			hints: [
				"Яке логічне значення відповідає **так**?",
				"True пишуть з великої літери і без лапок.",
				"`door_open = ____`"
			],
			scene: {
				theme: "autumn",
				finish: "home",
				props: [HOME]
			}
		}
	],
	pyAsk: [{
		id: "py-ask",
		language: "python",
		tier: "practice",
		title: "Як вас звати?",
		task: ["Допиши програму, яка підходить до діда, отримує його ім'я через `input()` і зберігає відповідь у змінній.", "Виведи `Добрий день,` та отримане ім'я через `print()`. Приклад відповіді: `Іван`; результат: `Добрий день, Іван`. На інших полях ім'я змінюється."],
		lesson: {
			title: "Як спитати",
			text: [
				"`input(\"Як вас звати?\")` ставить питання й чекає відповіді. Тут відповідає дід.",
				"Відповідь зберігають у змінній: `name = input(\"Як вас звати?\")`.",
				"Ти не знаєш наперед, що скаже дід. Але змінна name запам'ятає відповідь."
			],
			example: "pet = input(\"Як звати кота?\")   # відповідь: Мурчик\nprint(\"Привіт,\", pet)           # Привіт, Мурчик\n"
		},
		starter: "hero.move(3)\n# Спитай діда, як його звати.\n",
		map: straight(3, "F"),
		inputs: ["Іван"],
		prints: "Добрий день, Іван",
		fields: [{
			map: straight(3, "F"),
			inputs: ["Петро"],
			prints: "Добрий день, Петро"
		}, {
			map: straight(3, "F"),
			inputs: ["Остап"],
			prints: "Добрий день, Остап"
		}],
		blocks: ["move"],
		goals: [{ type: "finish" }],
		uses: [
			"input",
			"variable",
			"print"
		],
		stars: {
			three: 5,
			two: 7
		},
		hint: "`name = input(\"Як вас звати?\")`, а потім `print(\"Добрий день,\", name)`.",
		hints: [
			"Що треба дізнатися в діда? Куди покласти відповідь?",
			"`name = input(\"Як вас звати?\")` питає й кладе відповідь у змінну. Потім скажи її через print.",
			"name = input(\"___ ___ ______?\")\nprint(\"Добрий день,\", ____)"
		],
		gift: {
			name: "Сурма",
			skill: "input(): герой питає."
		},
		scene: {
			theme: "autumn",
			props: [HOME],
			npcs: below("grandpa", 4)
		}
	}, {
		id: "py-ask-two",
		language: "python",
		tier: "practice",
		title: "Звідки ти?",
		task: ["Підійди до мисливця. Отримай через два виклики `input()` спочатку ім'я, потім назву села. Збережи відповіді в окремих змінних.", "Виведи обидві відповіді через пробіл. Приклад: `Богдан`, `Липівка` → `Богдан Липівка`. Програма має працювати і з іншими відповідями."],
		lesson: {
			title: "Два питання — дві змінні",
			text: ["Питати можна кілька разів. Перший `input()` отримує першу відповідь, другий — другу.", "Зберігай кожну відповідь в окремій змінній з назвою, яка підказує, що там."],
			example: "food = input(\"Що їси?\")     # каша\ndrink = input(\"Що п'єш?\")   # чай\nprint(food, drink)          # каша чай\n"
		},
		starter: "hero.move(2)\n# Спитай ім'я, потім село.\n",
		map: straight(2, "F"),
		inputs: ["Богдан", "Липівка"],
		prints: "Богдан Липівка",
		fields: [{
			map: straight(2, "F"),
			inputs: ["Степан", "Гаї"],
			prints: "Степан Гаї"
		}],
		blocks: ["move"],
		goals: [{ type: "finish" }],
		uses: [
			"input",
			"variable",
			"print"
		],
		stars: {
			three: 8,
			two: 11
		},
		hint: "`name = input(\"Як тебе звати?\")`, `village = input(\"Звідки ти?\")`, `print(name, village)`.",
		hints: [
			"Скільки питань треба поставити?",
			"Два `input()`, кожен у свою змінну. Потім print з обома змінними через кому.",
			"name = input(\"Як тебе звати?\")\nvillage = _____(\"Звідки ти?\")\nprint(____, _______)"
		],
		scene: {
			theme: "autumn",
			props: [HOME],
			npcs: below("hunter", 3)
		}
	}],
	pyConvert: [
		{
			id: "py-sum-bug",
			language: "python",
			tier: "practice",
			title: "3 + 4 = 34?",
			task: ["Робот додає два введені числа як текст: для 3 і 4 отримує 34.", "Виправ програму: прочитай обидва значення через `input()`, перетвори їх на цілі числа через `int()` і виведи суму у форматі `Разом: 7`. Доведи героя до мети. На іншому полі числа змінюються."],
			lesson: {
				title: "input() дає слова",
				text: ["Функція `input()` повертає рядок. \"3\" + \"4\" склеюються в \"34\", як два написи.", "Перетворити рядок на ціле число можна через `int()`: `int(\"3\")` дає 3. Тоді 3 + 4 дасть 7."],
				example: "print(\"3\" + \"4\")             # 34\nprint(int(\"3\") + int(\"4\"))   # 7\n"
			},
			starter: "a = input(\"Перше число?\")\nb = input(\"Друге число?\")\nprint(\"Разом:\", a + b)\nhero.move(2)\n",
			map: straight(2, "F"),
			inputs: ["3", "4"],
			prints: "Разом: 7",
			fields: [{
				map: straight(2, "F"),
				inputs: ["5", "1"],
				prints: "Разом: 6"
			}],
			blocks: ["move"],
			goals: [{ type: "finish" }],
			uses: [
				"input",
				"int",
				"print"
			],
			stars: {
				three: 11,
				two: 14
			},
			hint: "`a = int(input(\"Перше число?\"))` і так само b.",
			hints: [
				"Чому вийшло 34, а не 7? Що повертає `input()`: число чи рядок?",
				"Перетвори кожну відповідь input() на ціле число за допомогою int().",
				"a = int(input(\"Перше число?\"))\nb = ___(input(\"Друге число?\"))"
			],
			gift: {
				name: "Перетворювач",
				skill: "int(): зі слів виходить число."
			},
			scene: {
				theme: "autumn",
				props: [HOME],
				npcs: below("grandpa", 3)
			}
		},
		{
			id: "py-input",
			language: "python",
			tier: "practice",
			title: "Дід підкаже кроки",
			task: ["Дід повідомляє кількість клітинок до дров. Отримай відповідь через `input()` і перетвори її на ціле число.", "Перемісти героя на отриману кількість кроків і візьми дрова. Наприклад, відповідь `3` означає три кроки. Одна програма має працювати на всіх трьох полях."],
			lesson: {
				title: "input() повертає рядок",
				text: [
					"Функція `input()` повертає рядок. Навіть \"3\" для Python — це напис, а не число.",
					"Перетворити рядок на ціле число можна через `int()`: `int(\"3\")` дає 3.",
					"Тому відповідь загортають в `int()`: `steps = int(input(\"Скільки кроків?\"))`."
				],
				example: "age = int(input(\"Скільки тобі років?\"))   # \"11\" стало числом 11\nprint(age + 1)                           # 12\n"
			},
			starter: "# Спитай діда, скільки кроків.\n",
			map: straight(3),
			inputs: ["3"],
			fields: [{
				map: straight(5),
				inputs: ["5"]
			}, {
				map: straight(7),
				inputs: ["7"]
			}],
			blocks: ["move", "collect"],
			goals: [{ type: "crystals" }],
			uses: ["input"],
			stars: {
				three: 6,
				two: 9
			},
			hint: "`steps = int(input(\"Скільки кроків?\"))`, потім `hero.move(steps)` і `hero.collect()`.",
			hints: [
				"Що повертає `input()`: число чи рядок? А чим ходить герой?",
				"Перетвори відповідь через int(), збережи число у змінній та використай його для руху.",
				"steps = ___(input(\"Скільки кроків?\"))\nhero.move(_____)\nhero.collect()"
			],
			scene: {
				theme: "autumn",
				item: "wood",
				props: [HOME],
				npcs: [{
					who: "grandpa",
					x: 1,
					y: 2
				}]
			}
		},
		{
			id: "py-two-answers",
			language: "python",
			tier: "practice",
			title: "Два числа",
			task: ["Мисливець повідомляє два числа: кількість кроків прямо, потім кількість кроків після повороту праворуч.", "Отримай обидві відповіді через `input()`, перетвори на цілі числа та збережи в окремих змінних. Наприклад, `3` і `2`: три кроки прямо, поворот праворуч, два кроки, збирання гарбуза."],
			lesson: {
				title: "Два числа від мисливця",
				text: ["Тут усе як раніше: два питання, дві змінні.", "Перетвори кожну відповідь через int(): для кількості кроків потрібне ціле число."],
				example: "a = int(input(\"Перше число?\"))   # 4\nb = int(input(\"Друге число?\"))   # 6\n"
			},
			starter: "# Спитай, скільки йти прямо, а потім скільки вниз.\n",
			map: corner(3, 2),
			inputs: ["3", "2"],
			fields: [{
				map: corner(5, 3),
				inputs: ["5", "3"]
			}, {
				map: corner(2, 4),
				inputs: ["2", "4"]
			}],
			blocks: [
				"move",
				"turnLeft",
				"turnRight",
				"collect"
			],
			goals: [{ type: "crystals" }],
			uses: ["input", "variable"],
			stars: {
				three: 12,
				two: 15
			},
			hint: "Дві змінні з `int(input(…))`, потім `hero.move(перша)`, `hero.turn_right()`, `hero.move(друга)`, `hero.collect()`.",
			hints: [
				"Скільки питань треба поставити мисливцю?",
				"Дві змінні, кожна з `int(input(…))`. Потім вправо, поворот праворуч, униз.",
				"forward = int(input(\"Скільки прямо?\"))\ndown = ___(_____(\"Скільки вниз?\"))\nhero.move(forward)\nhero.turn_right()\nhero.move(____)\nhero.collect()"
			],
			scene: {
				theme: "autumn",
				item: "carrot",
				props: [HOME],
				npcs: [{
					who: "hunter",
					x: 1,
					y: 2
				}]
			}
		},
		{
			id: "py-float-input",
			language: "python",
			tier: "practice",
			title: "Скільки важить?",
			task: ["Дійди до бабусі та отримай через `input()` масу кошика в кілограмах. Перетвори відповідь на дробове число через `float()`.", "Виведи масу у форматі `Кошик важить 2.5 кг` для відповіді `2.5`. Використовуй отримане значення, а не фіксоване число."],
			lesson: {
				title: "Слова в число з крапкою",
				text: ["`int()` перетворює рядок із цілим числом на число. Рядок \"2.5\" він не зрозуміє.", "Для чисел з крапкою є `float()`: `float(\"2.5\")` дає 2.5."],
				example: "price = float(input(\"Скільки коштує?\"))   # \"7.5\" стало 7.5\n"
			},
			starter: "hero.move(3)\n# Спитай вагу кошика.\n",
			map: straight(3, "F"),
			inputs: ["2.5"],
			prints: "Кошик важить 2.5 кг",
			fields: [{
				map: straight(3, "F"),
				inputs: ["3.5"],
				prints: "Кошик важить 3.5 кг"
			}],
			blocks: ["move"],
			goals: [{ type: "finish" }],
			uses: [
				"input",
				"float",
				"print"
			],
			stars: {
				three: 6,
				two: 9
			},
			hint: "`weight = float(input(\"Скільки важить?\"))`, потім `print(\"Кошик важить\", weight, \"кг\")`.",
			hints: [
				"Вага з крапкою. Чи впорається з нею `int()`?",
				"Для чисел з крапкою є `float()`. Загорни в нього `input()`.",
				"weight = _____(input(\"Скільки важить?\"))\nprint(\"Кошик важить\", ______, \"кг\")"
			],
			scene: {
				theme: "autumn",
				finish: "grandma",
				props: [HOME]
			}
		},
		{
			id: "py-to-text",
			language: "python",
			tier: "practice",
			title: "Число в слова",
			task: ["Робот намагається з'єднати текст і число, але Python повідомляє про помилку.", "Виправ програму, перетворивши число на рядок через `str()`. Виведи `Яблук: 3` та доведи героя до мети."],
			lesson: {
				title: "Слова і число не склеюються",
				text: ["Знак + склеює слова зі словами: \"Добрий\" + \" день\". А слова з числом не склеює.", "`str()` перетворює число на рядок: `str(3)` дає \"3\". Тепер їх можна склеїти."],
				example: "coins = 5\nprint(\"Монет: \" + str(coins))   # Монет: 5\n"
			},
			starter: "apples = 3\nprint(\"Яблук: \" + apples)\nhero.move(2)\n",
			map: straight(2, "F"),
			blocks: ["move"],
			goals: [{ type: "finish" }],
			uses: ["str", "print"],
			prints: "Яблук: 3",
			stars: {
				three: 6,
				two: 9
			},
			hint: "`print(\"Яблук: \" + str(apples))`.",
			hints: [
				"Python повідомляє, що не можна з'єднати рядок і число через +. Що потрібно перетворити?",
				"`str(apples)` перетворює число на рядок, який можна з'єднати з іншим рядком.",
				"`print(\"Яблук: \" + ___(apples))`"
			],
			gift: {
				name: "Перо",
				skill: "str(): із числа виходять слова."
			},
			scene: {
				theme: "autumn",
				finish: "grandma",
				props: [HOME]
			}
		},
		{
			id: "py-change",
			language: "python",
			tier: "practice",
			title: "Решта",
			task: ["У героя 20 гривень. Дійди до продавчині та отримай через `input()` цілу ціну хліба у гривнях.", "Перетвори ціну через `int()`, обчисли решту та виведи її після `Решта:`. Приклад: ціна `12` → `Решта: 8`. На іншому полі ціна змінюється."],
			lesson: {
				title: "Віднімаємо",
				text: ["Решта — це скільки грошей було мінус ціна. У Python це 20 - price.", "Ціну отримуєш через input(). Перетвори відповідь на ціле число через int()."],
				example: "money = 50\nprice = 30\nprint(\"Залишилось:\", money - price)   # Залишилось: 20\n"
			},
			starter: "hero.move(4)\n# Спитай ціну хліба.\n",
			map: straight(4, "F"),
			inputs: ["12"],
			prints: "Решта: 8",
			fields: [{
				map: straight(4, "F"),
				inputs: ["15"],
				prints: "Решта: 5"
			}],
			blocks: ["move"],
			goals: [{ type: "finish" }],
			uses: [
				"input",
				"int",
				"print"
			],
			stars: {
				three: 7,
				two: 10
			},
			hint: "`price = int(input(\"Скільки коштує хліб?\"))`, потім `print(\"Решта:\", 20 - price)`.",
			hints: [
				"Решта — це скільки було мінус ціна. А ціну дізнаєшся в продавчині.",
				"Спитай ціну через `int(input(…))`, а потім скажи 20 - price.",
				"price = int(input(\"Скільки коштує хліб?\"))\nprint(\"Решта:\", __ - _____)"
			],
			scene: {
				theme: "autumn",
				props: [HOME],
				npcs: below("girl", 5)
			}
		},
		{
			id: "py-market",
			language: "python",
			tier: "practice",
			title: "На ярмарку",
			task: ["Бабуся просить купити 3 кг яблук. Дійди до ярмарку та отримай через `input()` ціну одного кілограма в гривнях.", "Перетвори ціну через `float()`, помнож на 3 і виведи суму після `Разом:`. Приклад: ціна `12.5` → `Разом: 37.5`. На іншому полі ціна змінюється."],
			lesson: {
				title: "Множимо",
				text: ["Ціна може містити дробову частину, наприклад 12.5. Перетвори відповідь через float().", "Три кілограми коштують утричі більше: price * 3. Зірочка * — це **помножити**."],
				example: "price = float(\"2.5\")\nprint(price * 3)   # 7.5\n"
			},
			starter: "# Дійди до ярмарку, спитай ціну й порахуй суму.\n",
			map: straight(4, "F"),
			inputs: ["12.5"],
			prints: "Разом: 37.5",
			fields: [{
				map: straight(4, "F"),
				inputs: ["8.5"],
				prints: "Разом: 25.5"
			}],
			blocks: ["move"],
			goals: [{ type: "finish" }],
			uses: [
				"input",
				"float",
				"print"
			],
			stars: {
				three: 9,
				two: 12
			},
			hint: "`price = float(input(\"Скільки коштує кілограм?\"))`, потім `total = price * 3` і `print(\"Разом:\", total)`.",
			hints: [
				"Ціна з копійками. Яким перетворенням зробити з неї число?",
				"`float(input(…))` дає ціну, а price * 3 — ціну трьох кілограмів.",
				"price = float(input(\"Скільки коштує кілограм?\"))\ntotal = price * _\nprint(\"Разом:\", _____)"
			],
			scene: {
				theme: "autumn",
				props: [HOME],
				npcs: [{
					who: "villager",
					x: 5,
					y: 2
				}]
			}
		},
		{
			id: "py-stairs",
			language: "python",
			tier: "challenge",
			title: "Сходинки до джерела",
			task: ["Отримай від діда через `input()` довжину сходинки `n` у клітинках, перетвори її на ціле число та збережи у змінній.", "Пройди `n` клітинок праворуч, `n` униз і `2 * n` праворуч, додаючи потрібні повороти. Приклад: `2` означає ділянки 2, 2 і 4 клітинки. Герой має дійти до джерела."],
			lesson: {
				title: "Рахуємо в дужках",
				text: ["`hero.move(n * 2)` — удвічі більше кроків, ніж лежить у змінній n.", "Якщо `n = 3`, герой пройде 6 кроків."],
				example: "n = 4\nprint(n * 2)   # 8\n"
			},
			starter: "# Спитай довжину сходинки.\n",
			map: stairs(2),
			inputs: ["2"],
			fields: [{
				map: stairs(3),
				inputs: ["3"]
			}],
			blocks: [
				"move",
				"turnLeft",
				"turnRight"
			],
			goals: [{ type: "finish" }],
			uses: ["input", "variable"],
			stars: {
				three: 12,
				two: 15
			},
			hint: "`n = int(input(…))`; вправо n, поворот праворуч, вниз n, поворот ліворуч, і `hero.move(n * 2)`.",
			hints: [
				"Скільки разів треба спитати діда?",
				"Один `int(input(…))` у змінну n. Перші дві ділянки — n, остання — n * 2.",
				"n = int(input(\"Яка довжина сходинки?\"))\nhero.move(n)\nhero.turn_right()\nhero.move(_)\nhero.turn_left()\nhero.move(n * _)"
			],
			scene: {
				theme: "autumn",
				finish: "well",
				props: [HOME],
				npcs: [{
					who: "grandpa",
					x: 1,
					y: 2
				}]
			}
		}
	]
};
var pythonLevels = Object.values(pythonLevelGroups).flat();
/** The reference solution of each level of `pythonLevels`, as Python code. Keys are level ids. */
var pythonSolutions = {
	"py-print": "print(\"Добрий день!\")\nhero.move(5)\n",
	"py-fix": "hero.move()\nhero.move(2)\nprint(\"Привіт\")\n",
	"py-double": "n = 3\nhero.move(n * 2)\nhero.collect()\n",
	"py-total": "money = 20\nprice = 7\nchange = money - price\nprint(\"Решта:\", change)\nhero.move(4)\n",
	"py-sum-bug": "a = int(input(\"Перше число?\"))\nb = int(input(\"Друге число?\"))\nprint(\"Разом:\", a + b)\nhero.move(2)\n",
	"py-box-first": "steps = 3\nhero.move(steps)\nhero.collect()\n",
	"py-box-twice": "steps = 4\nhero.move(steps)\nhero.turn_right()\nhero.move(steps)\nhero.collect()\n",
	"py-box-new": "steps = 2\nhero.move(steps)\nhero.turn_right()\nsteps = 4\nhero.move(steps)\nhero.collect()\n",
	"py-box-two": "forward = 5\ndown = 2\nhero.move(forward)\nhero.turn_right()\nhero.move(down)\nhero.collect()\n",
	"py-box-make": "steps = 6\nhero.move(steps)\nhero.collect()\n",
	"py-box-case": "steps = 4\nhero.move(steps)\nhero.collect()\n",
	"py-text-box": "greeting = \"Добрий день!\"\nprint(greeting)\nhero.move(5)\n",
	"py-text-number": "name = \"Тарас\"\napples = 3\nprint(name, \"приніс яблук:\", apples)\nhero.move(4)\n",
	"py-types": "steps = 5\nhero.move(steps)\nhero.collect()\n",
	"py-float-box": "weight = 2.5\nprint(\"Кошик важить\", weight, \"кг\")\nhero.move(3)\nhero.collect()\n",
	"py-bool": "door_open = True\nprint(\"Хвіртка відчинена:\", door_open)\nhero.move(4)\n",
	"py-methods": "hero.move()\nhero.move()\nhero.move()\nhero.collect()\n",
	"py-move-number": "hero.move(6)\nhero.collect()\n",
	"py-turns": "hero.move(3)\nhero.turn_right()\nhero.move(3)\nhero.collect()\n",
	"py-variable": "steps = 3\nhero.move(steps)\nhero.turn_right()\nhero.move(steps)\nhero.turn_left()\nhero.move(steps)\n",
	"py-ask": "hero.move(3)\nname = input(\"Як вас звати?\")\nprint(\"Добрий день,\", name)\n",
	"py-ask-two": "hero.move(2)\nname = input(\"Як тебе звати?\")\nvillage = input(\"Звідки ти?\")\nprint(name, village)\n",
	"py-input": "steps = int(input(\"Скільки кроків?\"))\nhero.move(steps)\nhero.collect()\n",
	"py-two-answers": "forward = int(input(\"Скільки прямо?\"))\ndown = int(input(\"Скільки вниз?\"))\nhero.move(forward)\nhero.turn_right()\nhero.move(down)\nhero.collect()\n",
	"py-float-input": "hero.move(3)\nweight = float(input(\"Скільки важить?\"))\nprint(\"Кошик важить\", weight, \"кг\")\n",
	"py-to-text": "apples = 3\nprint(\"Яблук: \" + str(apples))\nhero.move(2)\n",
	"py-plus": "first = 3\nsecond = 4\nhero.move(first + second)\nhero.collect()\n",
	"py-count": "mushrooms = 0\nhero.move()\nhero.collect()\nmushrooms = mushrooms + 1\nhero.move()\nhero.collect()\nmushrooms = mushrooms + 1\nhero.move()\nhero.collect()\nmushrooms = mushrooms + 1\nprint(\"Грибів:\", mushrooms)\n",
	"py-change": "hero.move(4)\nprice = int(input(\"Скільки коштує хліб?\"))\nprint(\"Решта:\", 20 - price)\n",
	"py-market": "hero.move(4)\nprice = float(input(\"Скільки коштує кілограм?\"))\ntotal = price * 3\nprint(\"Разом:\", total)\n",
	"py-stairs": "n = int(input(\"Яка довжина сходинки?\"))\nhero.move(n)\nhero.turn_right()\nhero.move(n)\nhero.turn_left()\nhero.move(n * 2)\n"
};
// src/levels/chapters.ts
var chapters = [
	{
		id: "sequence",
		title: "Послідовність",
		skill: "Скласти план із кроків і поворотів та виконати його по черзі.",
		levels: [
			"g3-steps",
			"g3-turn",
			"g3-gate",
			"g3-logs",
			"g3-finish",
			"g3-zigzag"
		]
	},
	{
		id: "loops",
		title: "Цикли",
		skill: "Знаходити команди, що повторюються, та використовувати цикл із заданою кількістю повторень.",
		levels: [
			"g4-road",
			"g4-repeat",
			"g4-corner",
			"g4-stairs",
			"g4-sled",
			"b-loop",
			"g6-nested"
		]
	},
	{
		id: "conditions",
		title: "Умови",
		skill: "Перевіряти умову та виконувати відповідні команди залежно від результату.",
		levels: [
			"g4-if",
			"g4-fence",
			"g5-snake",
			"b-branch"
		]
	},
	{
		id: "while",
		title: "Цикли з умовою",
		skill: "У Python цикл while виконується, поки умова істинна. Блок «повторити до» виконується, поки умова зупинки хибна.",
		levels: [
			"g4-until",
			"b-until",
			"g5-bridge",
			"g5-way-home",
			"g6-spiral",
			"g6-maze"
		]
	},
	{
		id: "logic",
		title: "Правда чи ні",
		skill: "Скласти умову з частин: «і», «або», «не». Умова може бути істинною або хибною.",
		levels: [
			"l-mill",
			"l-fish",
			"l-drift"
		]
	},
	{
		id: "store",
		title: "Склад і ходки",
		skill: "Носити не більше, ніж уміщається в руки: рахувати ходки й вертатися на склад, коли руки повні.",
		levels: [
			"s-woodshed",
			"s-two-hands",
			"s-trips",
			"s-last-trip"
		]
	},
	{
		id: "gates",
		title: "Важелі й ворота",
		skill: "Перевірити стан, перш ніж діяти: тягнути лише вимкнений важіль, склавши умову з «і» та «не».",
		levels: [
			"w-lever",
			"w-careful",
			"w-row",
			"w-yard"
		]
	},
	{
		id: "pick",
		title: "Що тут лежить?",
		skill: "Спитати, що саме лежить під ногами, і взяти лише потрібне: питання з вибором у самому блоці.",
		levels: [
			"k-carrots",
			"k-eggs",
			"k-garden"
		]
	},
	{
		id: "puzzles",
		title: "Пастки й сили",
		skill: "Обійти пастки й знайти найкоротший шлях, коли сил мало: подумати, перш ніж іти.",
		levels: [
			"p-thin-ice",
			"p-field",
			"p-cold",
			"p-fires",
			"p-stairs",
			"p-river",
			"p-fork"
		]
	},
	{
		id: "enemies",
		title: "Вороги",
		skill: "Стежити за ворогом: вдарити вчасно і не підставити спину.",
		levels: [
			"g5-spirit",
			"g5-glade",
			"g5-guards",
			"g6-bear"
		]
	},
	{
		id: "guards",
		title: "Вартові й патрулі",
		skill: "Вороги ходять і помічають героя: чекати слушної миті, реагувати на ворога й не трапитися йому на очі.",
		levels: [
			"v-ambush",
			"v-unseen",
			"v-patrol"
		]
	},
	{
		id: "counter",
		title: "Лічильник",
		skill: "Рахувати змінною, що змінюється в циклі: щоразу на крок більше.",
		levels: ["c-apples", "c-spiral"]
	},
	{
		id: "functions",
		title: "Власні блоки (функції)",
		skill: "Скласти свій блок із команд, що повторюються, і викликати його, де потрібно: у програмі, у циклі, в «якщо».",
		levels: [
			"f-stairs",
			"b-define",
			"f-apples",
			"c-stones",
			"f-bushes",
			"c-rocks"
		]
	}
];
/** What each chapter of «Python: перші кроки» is called and teaches. */
var pythonStartTitles = {
	pyHero: {
		title: "Команди героя",
		skill: "Писати героєві команди: крок, кілька кроків, поворот, взяти, сказати. І читати помилки."
	},
	pyBoxes: {
		title: "Змінна",
		skill: "Створювати змінні, присвоювати їм значення та використовувати їх у командах."
	},
	pyMath: {
		title: "Рахуємо",
		skill: "Додавати, віднімати й множити числа зі змінних і присвоювати результат змінній."
	},
	pyTypes: {
		title: "Типи даних",
		skill: "Розрізняти цілі та дробові числа, рядки й логічні значення True та False."
	},
	pyAsk: {
		title: "Питаємо",
		skill: "Отримувати введені дані через input() та зберігати їх у змінній."
	},
	pyConvert: {
		title: "Слова чи число",
		skill: "Перетворювати рядки на числа через int() і float(), числа на рядки через str() та застосовувати ці перетворення в задачах."
	}
};
/**
* «Python: перші кроки»: six small chapters only for Python, before the course, for students who meet variables,
* `print` and `input()` for the first time. They are not in `chapters`, the course of blocks and Python alike; see
* `courseChapters`.
*/
var pythonStartChapters = Object.keys(pythonLevelGroups).map((id) => ({
	id,
	...pythonStartTitles[id],
	levels: pythonLevelGroups[id].map((l) => l.id)
}));
/** Whether a chapter is one of «Python: перші кроки», the chapters before the course. */
var isPythonStartChapter = (chapter) => pythonStartChapters.includes(chapter);
/** The words before a chapter's title: «Вступ 1»…«Вступ 6» for «Python: перші кроки», «Глава N» for the course. */
var chapterLabel = (chapter) => isPythonStartChapter(chapter) ? `Вступ ${pythonStartChapters.indexOf(chapter) + 1}` : `Глава ${chapters.indexOf(chapter) + 1}`;
/** The chapters a student sees: the Python course starts with the chapters of «Python: перші кроки». */
var courseChapters = (language) => language === "python" ? [...pythonStartChapters, ...chapters] : chapters;
/** Every level of the course and of «Python: перші кроки». */
var allLevels = [...pythonLevels, ...levels];
/** The chapter of a level, or undefined for a level outside the course (a teacher's task). */
var chapterOf = (levelId) => courseChapters("python").find((c) => c.levels.includes(levelId));
/** The levels of a chapter, in order. */
var chapterLevels = (chapter) => chapter.levels.flatMap((id) => allLevels.find((l) => l.id === id) ?? []);
/** The first chapter has bigger blocks and a bigger field for the youngest. */
var isFirstChapter = (levelId) => chapters[0]?.levels.includes(levelId) === true;
// src/levels/solutions.ts
var BYPASS = [
	"turnLeft",
	"move",
	"turnRight",
	"move",
	"move",
	"turnRight",
	"move",
	"turnLeft"
];
/** The shortest known solution of each level, for tests and for checking new levels. Keys are level ids. */
var solutions = {
	"g3-steps": [
		"move",
		"move",
		"move",
		"move",
		"collect"
	],
	"g3-turn": [
		"move",
		"move",
		"turnRight",
		"move",
		"move",
		"collect"
	],
	"g3-finish": [
		"move",
		"turnRight",
		"move",
		"move",
		"turnLeft",
		"move",
		"move",
		"move"
	],
	"g4-repeat": [{
		repeat: 5,
		body: [
			"move",
			"move",
			"collect"
		]
	}],
	"g4-stairs": [{
		repeat: 4,
		body: [
			"move",
			"turnLeft",
			"move",
			"turnRight"
		]
	}],
	"g4-if": [{
		repeat: 8,
		body: ["move", {
			if: "onCrystal",
			then: ["collect"]
		}]
	}],
	"g4-until": [{
		until: "wallAhead",
		body: ["move"]
	}, "collect"],
	"g5-spirit": [
		"move",
		"attack",
		{
			repeat: 5,
			body: ["move"]
		}
	],
	"g5-glade": [
		"move",
		"turnRight",
		"move",
		"move",
		"collect",
		"turnLeft",
		"move",
		"attack",
		"move",
		"move",
		"move",
		"turnLeft",
		"move",
		"collect",
		"turnRight",
		"turnRight",
		"move",
		"move",
		"move",
		"collect"
	],
	"g5-guards": [{
		repeat: 9,
		body: [{
			if: "enemyAhead",
			then: ["attack"],
			else: ["move"]
		}]
	}],
	"g6-nested": [{
		repeat: 4,
		body: [
			{
				repeat: 3,
				body: ["move"]
			},
			"collect",
			"turnRight"
		]
	}],
	"g6-maze": [{
		until: "atFinish",
		body: [{
			if: "wallAhead",
			then: ["turnLeft"],
			else: ["move"]
		}]
	}],
	"g3-gate": [
		"move",
		"move",
		"turnLeft",
		"move",
		"move"
	],
	"g3-logs": [
		"move",
		"move",
		"collect",
		"move",
		"move",
		"move",
		"turnRight",
		"move",
		"move",
		"collect"
	],
	"g3-zigzag": [
		"move",
		"turnRight",
		"move",
		"turnLeft",
		"move",
		"turnRight",
		"move",
		"turnLeft",
		"move",
		"turnRight",
		"move",
		"turnLeft",
		"move"
	],
	"g4-road": [{
		repeat: 11,
		body: ["move"]
	}],
	"g4-corner": [
		{
			repeat: 6,
			body: ["move"]
		},
		"turnRight",
		{
			repeat: 4,
			body: ["move"]
		},
		"collect"
	],
	"g4-sled": [{
		repeat: 5,
		body: [
			"move",
			"turnRight",
			"move",
			"turnLeft"
		]
	}, "move"],
	"g4-fence": [
		{
			repeat: 6,
			body: ["move", {
				if: "onCrystal",
				then: ["collect"]
			}]
		},
		"turnRight",
		{
			repeat: 4,
			body: ["move", {
				if: "onCrystal",
				then: ["collect"]
			}]
		}
	],
	"g5-snake": [{
		repeat: 14,
		body: [{
			if: "wallAhead",
			then: ["turnRight"],
			else: ["move"]
		}]
	}],
	"g5-bridge": [
		{
			until: "wallAhead",
			body: ["move"]
		},
		"turnRight",
		{
			until: "wallAhead",
			body: ["move"]
		},
		"collect"
	],
	"g5-way-home": [{
		until: "atFinish",
		body: ["move", {
			if: "onCrystal",
			then: ["collect"]
		}]
	}],
	"g6-spiral": [{
		until: "atFinish",
		body: [{
			if: "wallAhead",
			then: ["turnRight"],
			else: ["move"]
		}]
	}],
	"g6-bear": [
		{
			until: "enemyAhead",
			body: ["move"]
		},
		{
			repeat: 3,
			body: ["attack"]
		},
		{
			until: "atFinish",
			body: [{
				if: "wallAhead",
				then: ["turnRight"],
				else: ["move"]
			}]
		}
	],
	"p-thin-ice": [
		"move",
		"turnRight",
		"move",
		"turnLeft",
		"move",
		"move",
		"turnLeft",
		"move",
		"turnRight",
		"move"
	],
	"p-field": [
		"move",
		"move",
		"turnRight",
		{
			repeat: 4,
			body: ["move"]
		},
		"turnLeft",
		"move"
	],
	"p-cold": [
		"turnLeft",
		"turnLeft",
		{
			repeat: 3,
			body: ["move"]
		},
		"collect",
		"turnLeft",
		"turnLeft",
		{
			repeat: 5,
			body: ["move"]
		},
		"collect",
		{
			repeat: 3,
			body: ["move"]
		},
		"collect"
	],
	"p-fires": [
		"turnLeft",
		"move",
		"turnRight",
		"move",
		"move",
		"turnLeft",
		"move",
		"move",
		"collect",
		"turnLeft",
		"turnLeft",
		{
			repeat: 6,
			body: ["move"]
		},
		"collect",
		"turnRight",
		{
			repeat: 4,
			body: ["move"]
		},
		"collect"
	],
	"p-stairs": [{
		until: "atFinish",
		body: [{
			if: "trapAhead",
			then: [
				"turnLeft",
				"move",
				"turnRight"
			],
			else: ["move"]
		}]
	}],
	"p-river": [{
		until: "atFinish",
		body: [{
			if: "trapAhead",
			then: [
				"turnLeft",
				"move",
				"turnRight",
				"move",
				"move",
				"turnRight",
				"move",
				"turnLeft"
			],
			else: ["move"]
		}]
	}],
	"p-fork": [{
		until: "atFinish",
		body: [{
			if: "wallAhead",
			then: ["turnRight"],
			else: ["move"]
		}]
	}],
	"c-apples": [{ set: 1 }, {
		repeat: 4,
		body: [
			{
				repeat: "counter",
				body: ["move"]
			},
			"collect",
			{ change: 1 }
		]
	}],
	"c-spiral": [{ set: 1 }, {
		repeat: 5,
		body: [
			{
				repeat: "counter",
				body: ["move"]
			},
			"turnRight",
			{ change: 1 }
		]
	}],
	"f-stairs": [
		"call",
		"call",
		"call",
		"call",
		"call"
	],
	"f-apples": [
		"move",
		"call",
		"move",
		"move",
		"move",
		"call",
		"move",
		"move",
		"move",
		"move",
		"call",
		"move"
	],
	"f-bushes": [{
		until: "atFinish",
		body: [{
			if: "wallAhead",
			then: ["call"],
			else: ["move"]
		}]
	}],
	"c-stones": [
		"move",
		"call",
		"move",
		"move",
		"call",
		"move",
		"call",
		"move"
	],
	"c-rocks": [{ set: 1 }, {
		repeat: 3,
		body: [
			{
				repeat: "counter",
				body: ["move"]
			},
			"call",
			"collect",
			{ change: 1 }
		]
	}],
	"b-loop": [{
		repeat: 6,
		body: [
			"move",
			"move",
			"collect"
		]
	}],
	"b-branch": [{
		repeat: 13,
		body: [{
			if: "wallAhead",
			then: ["turnRight"],
			else: ["move"]
		}]
	}],
	"b-until": [{
		until: "wallAhead",
		body: ["move"]
	}, "collect"],
	"b-define": [
		"call",
		"call",
		"call",
		"call"
	],
	"l-mill": [{
		until: "atFinish",
		body: [{
			if: { or: ["wallAhead", "trapAhead"] },
			then: ["turnRight"],
			else: ["move"]
		}]
	}],
	"l-fish": [
		"move",
		{
			until: { not: "onCrystal" },
			body: ["collect", "move"]
		},
		"turnRight",
		{
			until: "atFinish",
			body: ["move"]
		}
	],
	"s-woodshed": [
		"move",
		"move",
		"collect",
		"move",
		"move",
		"collect",
		"move",
		"store"
	],
	"s-two-hands": [
		{
			repeat: 2,
			body: ["move", "collect"]
		},
		"turnRight",
		"turnRight",
		{
			repeat: 3,
			body: ["move"]
		},
		"store",
		"turnRight",
		"turnRight",
		{
			repeat: 4,
			body: ["move"]
		},
		"collect",
		"turnRight",
		"turnRight",
		{
			repeat: 4,
			body: ["move"]
		},
		"store"
	],
	"s-trips": [{ forever: [
		{
			until: "handsFull",
			body: ["move", {
				if: "onCrystal",
				then: ["collect"]
			}]
		},
		"turnRight",
		"turnRight",
		{
			until: "atStorehouse",
			body: ["move"]
		},
		"store",
		"turnRight",
		"turnRight"
	] }],
	"s-last-trip": [{ forever: [
		{
			until: { or: ["handsFull", "wallAhead"] },
			body: ["move", {
				if: "onCrystal",
				then: ["collect"]
			}]
		},
		"turnRight",
		"turnRight",
		{
			until: "atStorehouse",
			body: ["move"]
		},
		"store",
		"turnRight",
		"turnRight"
	] }],
	"w-lever": [
		{
			repeat: 2,
			body: ["move"]
		},
		"pull",
		{
			repeat: 3,
			body: ["move"]
		}
	],
	"w-careful": [
		{
			repeat: 2,
			body: ["move"]
		},
		"pull",
		{
			repeat: 4,
			body: ["move"]
		},
		"pull",
		{
			repeat: 3,
			body: ["move"]
		}
	],
	"w-row": [{
		until: "atFinish",
		body: ["move", {
			if: { and: ["onLever", { not: "leverOn" }] },
			then: ["pull"]
		}]
	}],
	"w-yard": [{
		until: "atFinish",
		body: [{
			if: { and: ["onLever", { not: "leverOn" }] },
			then: ["pull"]
		}, {
			if: "wallAhead",
			then: ["turnRight"],
			else: ["move"]
		}]
	}],
	"k-carrots": [{
		repeat: 6,
		body: ["move", {
			if: { itemIs: "carrot" },
			then: ["collect"]
		}]
	}],
	"k-eggs": [{
		until: "wallAhead",
		body: ["move", {
			if: { itemIs: "egg" },
			then: ["collect"]
		}]
	}],
	"k-garden": [{
		until: "atFinish",
		body: [{
			if: { itemIs: "carrot" },
			then: ["collect"]
		}, {
			if: "wallAhead",
			then: ["turnRight"],
			else: ["move"]
		}]
	}],
	"v-ambush": [{ forever: [{
		if: "enemyAhead",
		then: ["attack"],
		else: ["wait"]
	}] }],
	"v-unseen": [
		"turnRight",
		{
			repeat: 2,
			body: ["move"]
		},
		"turnLeft",
		{
			repeat: 8,
			body: ["move"]
		}
	],
	"v-patrol": [{
		until: "atFinish",
		body: [{
			if: "enemyAhead",
			then: ["attack"],
			else: ["move", {
				if: "onCrystal",
				then: ["collect"]
			}]
		}]
	}],
	"l-drift": [{
		until: "atFinish",
		body: [{
			if: { and: [{ not: "wallAhead" }, { not: "trapAhead" }] },
			then: ["move"]
		}, {
			if: { or: ["wallAhead", "trapAhead"] },
			then: ["turnRight"]
		}]
	}]
};
/** The custom block of the solutions that call one, by level id. */
var definitions = {
	"f-stairs": {
		name: "сходинка",
		body: [
			"move",
			"turnLeft",
			"move",
			"turnRight"
		]
	},
	"f-apples": {
		name: "по гриб",
		body: [
			"turnLeft",
			"move",
			"collect",
			"turnRight",
			"turnRight",
			"move",
			"turnLeft"
		]
	},
	"c-stones": {
		name: "обійти",
		body: BYPASS
	},
	"f-bushes": {
		name: "обійти",
		body: BYPASS
	},
	"c-rocks": {
		name: "обійти",
		body: BYPASS
	},
	"b-define": {
		name: "сходинка",
		body: [
			"move",
			"turnRight",
			"move",
			"turnLeft"
		]
	}
};
/** The solution of a level as a program, with its custom block when it has one. Empty for an unknown level. */
var solutionProgram = (levelId) => buildProgram(solutions[levelId] ?? [], definitions[levelId]);
// src/core/xp.ts
/** XP for any pass of a level of this tier. */
var TIER_XP = {
	intro: 10,
	practice: 20,
	challenge: 35
};
/** XP for each star: fewer blocks give more stars. */
var STAR_XP = 5;
/** XP when the level passes and no run of it failed before. */
var FIRST_TRY_XP = 10;
/** The most XP a level gives: three stars at the first try. */
var maxXp = (tier) => TIER_XP[tier] + 15 + 10;
/** XP of one run of a level of this tier (`level.tier ?? "intro"`). A failed run gives none. */
var xpFor = (tier, run) => run.stars <= 0 ? 0 : TIER_XP[tier] + Math.min(run.stars, 3) * 5 + (run.firstTry ? 10 : 0);
/** XP a run adds to the hero: only the part above the best earlier run of the level, so replays give nothing to farm. */
var xpGain = (xp, bestBefore) => Math.max(0, xp - bestBefore);
/** Total XP at which each hero level starts. Level 1 starts at 0. */
var HERO_LEVELS = [
	0,
	100,
	250,
	450,
	700,
	1e3,
	1350,
	1750,
	2200,
	2700
];
var heroLevelOf = (totalXp) => {
	const index = HERO_LEVELS.reduce((found, start, i) => totalXp >= start ? i : found, 0);
	return {
		level: index + 1,
		from: HERO_LEVELS[index] ?? 0,
		next: HERO_LEVELS[index + 1] ?? null
	};
};
// src/core/heroes.ts
var HEROES = [
	{
		id: "ninja",
		name: "Воїн",
		about: "Меч, щит і синій плащ. З ним починається пригода.",
		heroLevel: 1
	},
	{
		id: "robot",
		name: "Трудяга",
		about: "Селянин у синьому. Рубає, носить і нікуди не поспішає.",
		heroLevel: 2
	},
	{
		id: "rover",
		name: "Лучник",
		about: "Стріляє здалеку. Перший на нових стежках.",
		heroLevel: 3
	},
	{
		id: "bee",
		name: "Фіолетовий воїн",
		about: "Спритний і швидкий. Шолом із пером видно здалеку.",
		heroLevel: 4
	},
	{
		id: "knight",
		name: "Червоний лицар",
		about: "У червоних обладунках. Стежку не звертає.",
		heroLevel: 1,
		price: 60
	},
	{
		id: "eskimo",
		name: "Фіолетовий лучник",
		about: "Тятива напнута, око пильне. Зима йому не страшна.",
		heroLevel: 1,
		price: 80
	},
	{
		id: "cavegirl",
		name: "Лісоруб",
		about: "З сокирою в руках. Знає кожен кущ на стежці.",
		heroLevel: 2,
		price: 100
	},
	{
		id: "woman",
		name: "Червоний лучник",
		about: "Уже обійшов пів світу і не схибив жодного разу.",
		heroLevel: 2,
		price: 120
	},
	{
		id: "samurai",
		name: "Золотий лучник",
		about: "Спокійний і точний. Кожен постріл у нього продуманий.",
		heroLevel: 3,
		price: 150
	},
	{
		id: "knight-gold",
		name: "Золотий лицар",
		about: "Обладунки сяють, як сонце. Для справжніх майстрів.",
		heroLevel: 5,
		price: 250
	}
];
/** Whether the student may play a hero: the hero level is reached, and a hero with a price is bought (`owned`). */
var heroOpen = (hero, heroLevel, owned = []) => heroLevel >= hero.heroLevel && (hero.price === void 0 || owned.includes(hero.id));
/** Whether the shop sells a hero to the student now: it has a price, is not bought, the level is reached and the coins are enough. */
var canBuyHero = (hero, heroLevel, owned, coins) => hero.price !== void 0 && !owned.includes(hero.id) && heroLevel >= hero.heroLevel && coins >= hero.price;
/** Coins spent on the bought heroes. Unknown ids and heroes without a price cost nothing. */
var heroesCost = (owned) => HEROES.reduce((sum, h) => sum + (h.price !== void 0 && owned.includes(h.id) ? h.price : 0), 0);
// src/core/coins.ts
/**
* Coins: what the student earns by passing levels and spends in the shop (heroes, later the estate). Like XP, the
* coins of a level come from its best run, so replaying a level gives only the coins of new stars. All of it is pure
* functions, the same in the browser and on a server.
*/
/** Coins for any pass of a level of this tier. */
var TIER_COINS = {
	intro: 10,
	practice: 15,
	challenge: 25
};
/** Coins for each star. */
var STAR_COINS = 5;
/** Coins of one run of a level of this tier. A failed run gives none. */
var coinsFor = (tier, stars) => stars <= 0 ? 0 : TIER_COINS[tier] + Math.min(stars, 3) * 5;
/** Coins a run adds: only the part above the best earlier run of the level. */
var coinGain = (coins, bestBefore) => Math.max(0, coins - bestBefore);
/** Coins of the best run of each level, from the stars of the best runs by level id. Other ids give nothing. */
var levelCoins = (levels, bestStars) => levels.reduce((sum, l) => sum + coinsFor(l.tier ?? "intro", Object.hasOwn(bestStars, l.id) ? bestStars[l.id] ?? 0 : 0), 0);
/** The coins the student has now: earned by levels, plus other income (the estate), less what they spent. */
var walletOf = (wallet) => Math.max(0, wallet.earned + (wallet.income ?? 0) - wallet.spent);
// src/core/tiny-swords.ts
/**
* Pieces of the Tiny Swords ground tileset (`tiny-swords:tileset/ground`, 10 columns of 64×64) for maps built in
* code. Grass and sand are autotiles: a cell takes the tile whose open edges (north 1, east 2, south 4, west 8) are
* the sides where its neighbour is not the same ground. The edges are soft and see-through, so grass laid over sand
* shows a sandy border, as the islands of the pack are drawn. The manifest describes the same tiles (`tiles`).
*/
var TINY_SWORDS_GROUND = "tiny-swords:tileset/ground";
var TINY_SWORDS_WATER = "tiny-swords:tileset/water";
var COLUMNS$1 = 10;
/** The tile number of a tileset cell, counted from 1 as tile layers count them. */
var tinySwordsTile = (col, row) => row * COLUMNS$1 + col + 1;
/** The cell of each edge mask in a 4×4 block of the tileset: entry i is [col, row] for mask i. */
var BLOCK = [
	[1, 1],
	[1, 0],
	[2, 1],
	[2, 0],
	[1, 2],
	[1, 3],
	[2, 2],
	[2, 3],
	[0, 1],
	[0, 0],
	[3, 1],
	[3, 0],
	[0, 2],
	[0, 3],
	[3, 2],
	[3, 3]
];
/** The first column of each ground's block. */
var BLOCK_COLUMN = {
	grass: 0,
	sand: 5
};
/** The tile of `ground` whose open edges are `mask`. */
var groundTileOf = (ground, mask) => {
	const [col, row] = BLOCK[mask & 15] ?? [1, 1];
	return tinySwordsTile(BLOCK_COLUMN[ground] + col, row);
};
/** A few pebbles on the sand: a dug bed, a plot for a tree. */
var SAND_DETAIL = tinySwordsTile(9, 0);
/**
* The grass of a map of `width × height` cells whose top-left is level cell (x, y): every cell that is not `low`
* (a path, a pond) gets grass with edges toward the low cells; 0 on the low cells, where the sand below shows.
*/
var grassOver = (low, area) => {
	const out = [];
	for (let j = 0; j < area.height; j++) for (let i = 0; i < area.width; i++) {
		const x = area.x + i;
		const y = area.y + j;
		if (low(x, y)) {
			out.push(0);
			continue;
		}
		const mask = (low(x, y - 1) ? 1 : 0) | (low(x + 1, y) ? 2 : 0) | (low(x, y + 1) ? 4 : 0) | (low(x - 1, y) ? 8 : 0);
		out.push(groundTileOf("grass", mask));
	}
	return out;
};
// src/core/estate-map.ts
/**
* How a day of the estate looks: a Tiny Swords farm drawn as a tile map around the ring of paths of `estateDay`.
* Sand lies under the whole farm and grass over it, with soft edges toward the paths and the pond; the farmhouse
* stands over the door, the orchard over the top path, the bed under the bottom path and the hen house beside the
* nests; a meadow with trees lies around. Only looks: the map of the day stays the rules.
*/
/** The pictures of the farm, all from the public Tiny Swords pack. */
var ART$1 = (id) => `tiny-swords:${id}`;
var FARMHOUSE_ART = ART$1("prop/house-blue");
var HEN_HOUSE_ART = ART$1("prop/house-yellow");
/** Timber for the hen house not built yet. */
var HEN_HOUSE_PLOT_ART = ART$1("prop/house-construction");
var ORCHARD_TREE_ART = ART$1("decor/tree");
/** A scarecrow stands where the bed will be, until the seeds are bought. */
var BED_PLOT_ART = ART$1("decor/scarecrow");
/** The hens of the hen house: the pack has sheep. */
var HEN_ART = ART$1("animal/sheep");
/** The stages of a carrot in the bed, from just sown (1) to ripe (4): the pack grows pumpkins. */
var CARROT_STAGES = [
	ART$1("decor/grass-small"),
	ART$1("decor/grass-large"),
	ART$1("decor/pumpkin-small"),
	ART$1("decor/pumpkin-large")
];
var SHRUBS$2 = [
	ART$1("decor/bush-small"),
	ART$1("decor/bush-medium"),
	ART$1("decor/bush-large"),
	ART$1("decor/rock-medium")
];
var FLOWERS$1 = [
	ART$1("decor/mushroom-small"),
	ART$1("decor/grass-small"),
	ART$1("decor/mushroom-medium")
];
/** Dug ground: a bed or a plot for a tree, a piece of the ground tileset with pebbles. */
var soilAt = (x, y) => ({
	asset: TINY_SWORDS_GROUND,
	x,
	y,
	tiles: [
		(SAND_DETAIL - 1) % 10,
		Math.floor((SAND_DETAIL - 1) / 10),
		1,
		1
	],
	layer: "ground"
});
/** Rows above the yard: the farmhouse is four tiles tall. */
var ABOVE = 4;
var BELOW = 3;
/** The same numbers for the same estate on any computer: the meadow stays where it is from day to day. */
var hashOf$1 = (x, y, salt) => {
	let h = Math.imul(x * 374761393 + y * 668265263 + salt * 0x7fffffff, 0x4bf19f61) >>> 0;
	h = Math.imul(h ^ h >>> 13, 0x41c64e6d) >>> 0;
	return ((h ^ h >>> 16) >>> 0) / 4294967296;
};
/** The cells the field shows: the yard with meadow around, square like the fields of the course. */
var areaOf$1 = (width, height) => {
	const side = Math.max(width + 8, height + ABOVE + BELOW);
	const extra = side - (height + ABOVE + BELOW);
	return {
		x: -Math.floor((side - width) / 2),
		y: -4 - Math.floor(extra / 2),
		width: side,
		height: side
	};
};
/** The look of a day: its tile map and the pictures that stand on it. */
var estateLook = (layout) => {
	const { rows, trees, right, bottom, carrots, coop, nests, carrotFrames, frame, maxTrees } = layout;
	const { width, height } = frame;
	const area = areaOf$1(width, height);
	const size = {
		width: area.width,
		height: area.height
	};
	const pondX = width - 6;
	const pondY = height;
	const pondCells = [
		0,
		1,
		2,
		3,
		4
	].flatMap((i) => [
		0,
		1,
		2
	].map((j) => ({
		x: pondX + i,
		y: pondY + j,
		corner: (i === 0 || i === 4) && (j === 0 || j === 2)
	}))).filter((c) => !c.corner);
	const pondSet = new Set(pondCells.map(({ x, y }) => `${x},${y}`));
	const pond = new Set(pondCells.flatMap(({ x, y }) => [
		-1,
		0,
		1
	].flatMap((dx) => [
		-1,
		0,
		1
	].map((dy) => `${x + dx},${y + dy}`))));
	const busy = (x, y) => x >= -1 && x <= width && y >= -4 && y <= bottom + 1 || x >= -4 && x < 0 && y >= 1 && y <= 6 || pond.has(`${x},${y}`);
	const ring = /* @__PURE__ */ new Set();
	rows.forEach((row, y) => [...row].forEach((c, x) => c !== "#" && ring.add(`${x},${y}`)));
	const low = (x, y) => ring.has(`${x},${y}`) || pondSet.has(`${x},${y}`);
	const tileLayers = [{
		name: "ground",
		kind: "ground",
		data: Array.from({ length: size.width * size.height }, () => groundTileOf("sand", 0))
	}, {
		name: "grass",
		kind: "ground",
		data: grassOver(low, area)
	}];
	const sprites = pondCells.map(({ x, y }) => ({
		asset: TINY_SWORDS_WATER,
		x,
		y,
		tiles: [
			0,
			0,
			1,
			1
		],
		layer: "ground"
	}));
	sprites.push({
		asset: FARMHOUSE_ART,
		x: 1,
		y: 0
	});
	if (coop) sprites.push({
		asset: HEN_HOUSE_ART,
		x: -2,
		y: 4
	});
	else sprites.push({
		asset: HEN_HOUSE_PLOT_ART,
		x: -2,
		y: 4
	});
	for (let i = 0; i < trees; i++) sprites.push({
		asset: ORCHARD_TREE_ART,
		x: 3 + i,
		y: 0,
		frame: 0
	});
	const yardEnd = trees + 6;
	for (let y = 1; y <= bottom; y++) for (let x = right + 1; x < yardEnd; x++) sprites.push({
		asset: SHRUBS$2[(x + y * 3) % SHRUBS$2.length] ?? "",
		x,
		y
	});
	if (carrots) for (let i = 0; i < trees; i++) {
		const x = 3 + i;
		const y = bottom + 1;
		sprites.push(soilAt(x, y));
		sprites.push({
			asset: CARROT_STAGES[(carrotFrames[i] ?? 1) - 1] ?? CARROT_STAGES[0] ?? "",
			x,
			y
		});
	}
	else {
		sprites.push(soilAt(3, bottom + 1));
		sprites.push({
			asset: BED_PLOT_ART,
			x: 4,
			y: bottom + 1
		});
	}
	if (coop) for (let n = 0; n < nests; n += 2) sprites.push({
		asset: HEN_ART,
		x: 0,
		y: 2 + n,
		frame: n % 4,
		...n % 4 === 0 ? {} : { flip: true }
	});
	for (let x = 3 + trees; x < 3 + maxTrees; x++) sprites.push(soilAt(x, 0));
	for (let y = area.y; y < area.y + area.height; y++) for (let x = area.x; x < area.x + area.width; x++) {
		if (busy(x, y)) continue;
		const edge = x === area.x || y === area.y || x === area.x + area.width - 1 || y === area.y + area.height - 1;
		const r = hashOf$1(x, y, 2);
		if (edge && r < .45) sprites.push({
			asset: ORCHARD_TREE_ART,
			x,
			y,
			frame: 0
		});
		else if (!edge && r < .05) sprites.push({
			asset: SHRUBS$2[Math.floor(r * 1e3) % SHRUBS$2.length] ?? "",
			x,
			y
		});
		else if (!edge && r < .11) sprites.push({
			asset: FLOWERS$1[Math.floor(r * 1e3) % FLOWERS$1.length] ?? "",
			x,
			y
		});
	}
	sprites.push({
		asset: HEN_ART,
		x: pondX - 1,
		y: pondY + 1,
		frame: 0
	});
	return {
		tilemap: {
			tileset: TINY_SWORDS_GROUND,
			x: area.x,
			y: area.y,
			...size,
			layers: tileLayers
		},
		sprites
	};
};
// src/core/estate.ts
/** The trees every estate starts with, and how many more the student can plant. */
var START_TREES = 3;
var MAX_TREES = 8;
var ESTATE_UPGRADES = [
	{
		id: "tree",
		name: "Ялинка",
		about: "Ще одне дерево в саду. Ряд довшає, тож рахувати кроки вже не вийде.",
		price: 30,
		max: 5
	},
	{
		id: "carrots",
		name: "Грядка гарбузів",
		about: "Гарбузи вздовж нижньої стежки, за другим поворотом.",
		price: 60,
		max: 1
	},
	{
		id: "coop",
		name: "Кошара",
		about: "Вівці пасуться біля хати, а ягнята розбігаються не щодня: перевір, чи є ягня.",
		price: 90,
		max: 1,
		needs: "carrots"
	},
	{
		id: "patches",
		name: "Розчищене подвір'я",
		about: "Кінець двору замітає менше, тож день коротшає.",
		price: 40,
		max: 1
	},
	{
		id: "flowers",
		name: "Живопліт",
		about: "Кущі посеред двору. Лише для краси.",
		price: 15,
		max: 1
	},
	{
		id: "dog",
		name: "Баранчик",
		about: "Стереже двір. Лише для краси.",
		price: 35,
		max: 1
	},
	{
		id: "cat",
		name: "Овечка",
		about: "Гріється біля хати. Лише для краси.",
		price: 50,
		max: 1
	}
];
/** The first day of a new estate. */
var NEW_ESTATE = {
	upgrades: {},
	day: 1
};
var upgradeOf = (id) => ESTATE_UPGRADES.find((u) => u.id === id);
/** How many times an upgrade is bought, within its limit (stored data can be anything). */
var upgradeCount = (upgrades, id) => {
	const n = Math.round(upgrades[id] ?? 0);
	return Number.isFinite(n) ? Math.min(Math.max(n, 0), upgradeOf(id)?.max ?? 0) : 0;
};
/** Whether the student can buy one more of an upgrade now. */
var canBuyUpgrade = (upgrade, upgrades, coins) => upgradeCount(upgrades, upgrade.id) < upgrade.max && (upgrade.needs === void 0 || upgradeCount(upgrades, upgrade.needs) > 0) && coins >= upgrade.price;
/** The upgrades after one more purchase. */
var buyUpgrade = (upgrades, id) => ({
	...upgrades,
	[id]: Math.min(upgradeCount(upgrades, id) + 1, upgradeOf(id)?.max ?? 0)
});
/** The coins spent on the estate. */
var upgradesCost = (upgrades) => ESTATE_UPGRADES.reduce((sum, u) => sum + u.price * upgradeCount(upgrades, u.id), 0);
/** The days a new student has before passing any level. */
var ESTATE_START_DAYS = 3;
/** The days the student has opened: one for each passed level of the course and three to start with. */
var estateDays = (passedLevels) => Math.max(0, Math.round(passedLevels)) + 3;
/** Whether the student may start the day after `state.day`. No timers: days come only from learning. */
var canStartDay = (state, passedLevels) => state.day < estateDays(passedLevels);
/** Coins for each thing gathered, and for a day when the hero gathered everything and came home. */
var PRODUCE_COINS = {
	apple: 2,
	carrot: 3,
	egg: 4
};
var FULL_DAY_COINS = 5;
/** Cells of the yard after the trees; some of them are snowed in on a day. */
var YARD = 3;
var NESTS = 3;
var RIPE_APPLE = .6;
var RIPE_CARROT = .5;
var EGG = .4;
/** The name of the custom block when the palette has «procedure». */
var ESTATE_PROCEDURE = "обійти ряд";
/** Days of each season, starting with autumn: the harvest time. */
var SEASON_DAYS = 7;
var SEASONS = [
	"autumn",
	"winter",
	"spring",
	"summer"
];
/** The same numbers for the same day on any computer (mulberry32). */
var randomOf = (seed) => {
	let a = seed >>> 0;
	return () => {
		a = a + 0x6d2b79f5 >>> 0;
		let t = a;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
};
/** Which of `count` places have something today; with `atLeastOne` one of them always has. */
var pick = (random, count, chance, atLeastOne) => {
	const picked = Array.from({ length: count }, () => random() < chance);
	if (atLeastOne && count > 0 && !picked.includes(true)) picked[Math.floor(random() * count)] = true;
	return picked;
};
/** The season of a day: a week each, from autumn. */
var estateSeason = (day) => SEASONS[Math.floor((Math.max(1, day) - 1) / SEASON_DAYS) % SEASONS.length] ?? "autumn";
/** Blocks in the order of the palette. */
var PALETTE_ORDER = [
	"move",
	"turnLeft",
	"turnRight",
	"collect",
	"attack",
	"store",
	"wait",
	"pull",
	"sow",
	"feed",
	"chop",
	"water",
	"build",
	"wallAhead",
	"enemyAhead",
	"trapAhead",
	"onCrystal",
	"atFinish",
	"handsFull",
	"atStorehouse",
	"onLever",
	"leverOn",
	"itemIs",
	"bedEmpty",
	"sheepHungry",
	"woodAhead",
	"ripeAhead",
	"itemAhead",
	"atSite",
	"stock",
	"repeat",
	"forever",
	"repeatUntil",
	"if",
	"ifElse",
	"not",
	"gt",
	"lt",
	"equals",
	"and",
	"or",
	"counter",
	"procedure",
	"variables",
	"myBlocks"
];
/** The blocks of the estate: those of every level the student passed, and always the hero's walk and «взяти». */
var estatePalette = (passed) => {
	const have = /* @__PURE__ */ new Set([
		"move",
		"turnLeft",
		"turnRight",
		"collect",
		...passed.flatMap((l) => l.blocks)
	]);
	return PALETTE_ORDER.filter((b) => have.has(b));
};
/** What the student bought for looks: flowers in the middle of the yard (x from 2 to trees + 2 is a wall every day), a cat and a dog. */
var petsOf = (upgrades, trees, coop) => {
	const sprites = [];
	if (upgradeCount(upgrades, "flowers") > 0) {
		sprites.push({
			asset: "tiny-swords:decor/bush-large",
			x: trees + 1,
			y: 2
		});
		sprites.push({
			asset: "tiny-swords:decor/bush-medium",
			x: trees + 2,
			y: 2
		});
	}
	if (upgradeCount(upgrades, "cat") > 0) sprites.push({
		asset: "tiny-swords:animal/sheep",
		x: coop ? trees + 2 : 2,
		y: coop ? 3 : 2,
		clip: "idle"
	});
	if (upgradeCount(upgrades, "dog") > 0) sprites.push({
		asset: "tiny-swords:animal/sheep",
		x: coop ? trees + 2 : 3,
		y: coop ? 4 : 2,
		clip: "idle",
		flip: true
	});
	return sprites;
};
var taskOf = (upgrades, day) => [
	`День ${day} на хуторі. Збери все, що достигло, і повернись до хати.`,
	[
		"Не всі гриби під ялинками виростають одразу, а кінець двору щодня інший.",
		upgradeCount(upgrades, "carrots") > 0 ? "Гарбузи на нижній стежці теж дозрівають не всі." : "",
		upgradeCount(upgrades, "coop") > 0 ? "Ягнята з кошари розбігаються не щодня." : ""
	].filter((s) => s !== "").join(" "),
	"Програма лишається на завтра: склади її так, щоб вона працювала щодня."
];
/**
* The level of a day. The yard is a ring of paths: from the door along the orchard, down the far end of the yard,
* back along the carrot bed and up past the hen house to the door. The trees, the bed and the hen house come from
* the upgrades; the ripe apples, carrots, eggs and the snowed-in end of the yard come from the day number.
*/
/** What the day number decides: how far the yard is snowed in, and which apples, carrots and eggs are there. */
var dayChances = (upgrades, day) => {
	const random = randomOf(day * 7919 + 17);
	const trees = 3 + upgradeCount(upgrades, "tree");
	const carrots = upgradeCount(upgrades, "carrots") > 0;
	const coop = upgradeCount(upgrades, "coop") > 0;
	return {
		trees,
		carrots,
		coop,
		drift: Math.floor(random() * (upgradeCount(upgrades, "patches") > 0 ? 2 : 3)),
		ripe: pick(random, trees, RIPE_APPLE, true),
		ready: pick(random, carrots ? trees : 0, RIPE_CARROT, true),
		eggs: pick(random, coop ? NESTS : 0, EGG, false)
	};
};
/** Frames of the carrot: 1 just sown, 2 and 3 growing, 4 ripe. */
var SOWN = 1;
var RIPE_FRAME = 4;
/**
* How each carrot of the bed looks today: ripe when it is ready, else grown for the days since it was last picked
* (ready on a day before), so a carrot picked yesterday is sown again today.
*/
var carrotFrames = (upgrades, day) => {
	const { ready } = dayChances(upgrades, day);
	const before = [1, 2].map((back) => day - back >= 1 ? dayChances(upgrades, day - back).ready : []);
	return ready.map((ripe, i) => {
		if (ripe) return RIPE_FRAME;
		const since = before.findIndex((r) => r[i] === true);
		return since < 0 ? 3 : SOWN + since;
	});
};
/** The map of the biggest estate: the farm is drawn for it, so the house, the hen house and the pond never move. */
var FARM_FRAME = {
	width: 15,
	height: 7
};
var estateDay = (state, blocks) => {
	const { upgrades } = state;
	const day = Math.max(1, Math.round(state.day));
	const { trees, carrots, coop, drift, ripe, ready, eggs } = dayChances(upgrades, day);
	const width = trees + YARD + 4;
	const right = trees + YARD + 2 - drift;
	const bottom = coop ? 5 : 3;
	const produce = [];
	const rows = [];
	for (let y = 0; y <= bottom + 1; y++) {
		let row = "";
		for (let x = 0; x < width; x++) if (!(x >= 1 && x <= right && y >= 1 && y <= bottom && (y === 1 || y === bottom || x === 1 || x === right))) row += "#";
		else if (x === 1 && y === 1) row += "F";
		else if (x === 2 && y === 1) row += "S";
		else if (y === 1 && ripe[x - 3] === true) {
			row += "c";
			produce.push({
				x,
				y,
				kind: "apple"
			});
		} else if (y === bottom && ready[x - 3] === true) {
			row += "c";
			produce.push({
				x,
				y,
				kind: "carrot"
			});
		} else if (x === 1 && eggs[y - 2] === true) {
			row += "c";
			produce.push({
				x,
				y,
				kind: "egg"
			});
		} else row += ".";
		rows.push(row);
	}
	const look = estateLook({
		rows,
		trees,
		right,
		bottom,
		carrots,
		coop,
		nests: NESTS,
		carrotFrames: carrotFrames(upgrades, day),
		frame: FARM_FRAME,
		maxTrees: 8
	});
	const scene = {
		theme: estateSeason(day),
		item: "apple",
		finish: "home",
		tilemap: look.tilemap,
		sprites: [...look.sprites, ...petsOf(upgrades, trees, coop)],
		itemsAt: produce.map(({ x, y, kind }) => ({
			x,
			y,
			item: kind
		}))
	};
	return {
		day,
		level: {
			id: `estate-${day}`,
			title: `Хутір · день ${day}`,
			task: taskOf(upgrades, day),
			map: rows,
			dir: "right",
			blocks,
			goals: [{ type: "crystals" }, { type: "finish" }],
			procedure: ESTATE_PROCEDURE,
			hint: "Повторюй, доки не повернешся додому: якщо тут щось є, візьми; якщо попереду стіна, поверни праворуч, інакше зроби крок.",
			scene
		},
		produce
	};
};
/** Whether a level is a day of the estate (its id), so the game shows it as one. */
var isEstateLevel = (levelId) => /^estate-\d+$/.test(levelId);
/**
* The harvest of a run: what the hero took before the run ended, even when it failed, and the bonus of a full day.
* The bonus asks for one program from the morning: a day done in more `pieces` («Продовжити звідси») is work by hand,
* and pays only for what the hero gathered.
*/
var estateHarvest = (day, result, pieces = 1) => {
	const left = result.world.crystals;
	const taken = (kind) => day.produce.filter((p) => p.kind === kind && !left.has(cellKey(p.x, p.y))).length;
	const apple = taken("apple");
	const carrot = taken("carrot");
	const egg = taken("egg");
	const full = result.passed && pieces <= 1;
	return {
		apple,
		carrot,
		egg,
		full,
		coins: apple * PRODUCE_COINS.apple + carrot * PRODUCE_COINS.carrot + egg * PRODUCE_COINS.egg + (full ? 5 : 0)
	};
};
// src/core/advice.ts
/**
* Advice after a run, made from what the hero did with this very program: what is missing («взяти», a turn,
* more repeats) and what is extra (a «взяти» on an empty cell, turns that cancel out). The level `hint` stays
* the general idea; the advice points at this program.
*
* Pure, so the browser and a server give the same advice.
*/
/** At most this many tips: more would be a lecture. */
var MAX_ADVICE = 3;
/** The item after «дійшов до …» and the word for it after «не взяв …», for one item and for several. */
var NOUNS = {
	crystal: {
		to: ["золота", "золота"],
		it: ["його", "його"]
	},
	wood: {
		to: ["дров", "дров"],
		it: ["їх", "їх"]
	},
	apple: {
		to: ["гриба", "грибів"],
		it: ["його", "їх"]
	},
	fish: {
		to: ["м'яса", "м'яса"],
		it: ["його", "його"]
	},
	key: {
		to: ["стріли", "стріл"],
		it: ["її", "їх"]
	},
	campfire: {
		to: ["вогнища", "вогнищ"],
		it: ["його", "їх"]
	},
	carrot: {
		to: ["гарбуза", "гарбузів"],
		it: ["його", "їх"]
	},
	egg: {
		to: ["ягняти", "ягнят"],
		it: ["його", "їх"]
	},
	meat: {
		to: ["м'яса", "м'яса"],
		it: ["його", "його"]
	},
	gold: {
		to: ["злитка", "злитків"],
		it: ["його", "їх"]
	}
};
var usedBlocks = (program) => {
	const used = /* @__PURE__ */ new Set();
	for (const block of Object.values(program)) if (typeof block === "object" && block !== null && "opcode" in block && typeof block.opcode === "string") used.add(block.opcode);
	return used;
};
var few = (n) => n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14);
var times = (n) => n % 10 === 1 && n % 100 !== 11 ? "раз" : few(n) ? "рази" : "разів";
var steps = (n) => n % 10 === 1 && n % 100 !== 11 ? "крок" : few(n) ? "кроки" : "кроків";
/** Fewest moves from a cell to the finish, or null when walls cut it off. */
var distanceToFinish = (world, from) => {
	const finish = world.finish;
	if (finish === null) return null;
	const seen = /* @__PURE__ */ new Set([cellKey(from.x, from.y)]);
	let wave = [from];
	for (let d = 0; wave.length > 0; d++) {
		if (wave.some((c) => c.x === finish.x && c.y === finish.y)) return d;
		const next = [];
		for (const c of wave) for (const [dx, dy] of [
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1]
		]) {
			const x = c.x + dx;
			const y = c.y + dy;
			const key = cellKey(x, y);
			if (x < 0 || y < 0 || x >= world.width || y >= world.height || world.walls.has(key) || seen.has(key)) continue;
			seen.add(key);
			next.push({
				x,
				y
			});
		}
		wave = next;
	}
	return null;
};
/** Turns that undo each other (left then right) and three turns one way, which is one turn the other way. */
var wastedTurns = (frames) => {
	let cancel = false;
	let triple = false;
	frames.forEach((frame, i) => {
		const prev = frames[i - 1]?.action;
		if (frame.action === "turnLeft" && prev === "turnRight" || frame.action === "turnRight" && prev === "turnLeft") cancel = true;
		if ((frame.action === "turnLeft" || frame.action === "turnRight") && prev === frame.action && frames[i - 2]?.action === frame.action) triple = true;
	});
	return {
		cancel,
		triple
	};
};
/** The hero walked into an enemy: it has to be struck first. */
var bumpAdvice = (level, n) => {
	const canAsk = level.blocks.includes("enemyAhead") && (level.blocks.includes("if") || level.blocks.includes("ifElse"));
	return [`На ${n}-й дії герой наткнувся на ворога. Спершу «вдарити», а тоді вже крок.`, ...canAsk ? ["Щоб не рахувати, спитай: «якщо попереду ворог? то вдарити, інакше крок»."] : []];
};
/** The hero walked into a shut gate: some lever is still off. */
var gateAdvice = (level, world, gate) => {
	const own = world.gateLevers.get(cellKey(gate.x, gate.y));
	const levers = [...leversOf(world, cellKey(gate.x, gate.y))];
	const off = levers.filter((key) => !world.leversOn.has(key)).length;
	const offText = `ще ${off} ${off === 1 ? "важіль вимкнено" : few(off) ? "важелі вимкнено" : "важелів вимкнено"}`;
	const which = levers.map((key) => `(${key.replace(",", ", ")})`).join(", ");
	const tips = [own === void 0 ? `Ворота зачинені: ${offText}. Ворота відчиняться, коли всі важелі увімкнено.` : `Ці ворота зачинені: ${offText}. Їх відчиняють ${levers.length === 1 ? "важіль" : "важелі"} на ${which}.`];
	if (level.blocks.includes("leverOn")) tips.push("Важіль, який уже увімкнено, від «потягнути» вимкнеться. Спитай «важіль увімкнено?» і тягни лише той, що вимкнений.");
	return tips;
};
var crashAdvice = (level, result, has) => {
	const n = result.frames.length;
	const before = result.frames[n - 2]?.world ?? startWorld(level);
	const ahead = cellAhead(result.world);
	if (enemyAt(result.world, ahead.x, ahead.y) !== void 0) return bumpAdvice(level, n);
	if (isClosedGate(result.world, ahead.x, ahead.y)) return gateAdvice(level, result.world, ahead);
	const leftFree = !wallAhead(applyAction(before, "turnLeft").world);
	const rightFree = !wallAhead(applyAction(before, "turnRight").world);
	const tips = [`${`На ${n}-й дії герой урізався в перешкоду.`} ${leftFree && !rightFree ? "Перед цим кроком треба повернути ліворуч ↺." : rightFree && !leftFree ? "Перед цим кроком треба повернути праворуч ↻." : leftFree && rightFree ? "Перед цим кроком треба повернути: подивись, куди веде стежка." : "Тут глухий кут: схоже, герой раніше пішов не туди."}`];
	if (has("repeat")) tips.push("Якщо цей крок у «повторити», перевір число повторень: можливо, воно завелике.");
	return tips;
};
var itemAdvice = (level, result, has) => {
	const left = result.world.crystals;
	if (!level.goals.some((g) => g.type === "crystals" || g.type === "store") || left.size === 0) return [];
	const item = level.scene?.item ?? "crystal";
	const noun = NOUNS[item];
	const verb = item === "campfire" ? "запалив" : "взяв";
	const start = startWorld(level);
	const visited = /* @__PURE__ */ new Set([cellKey(start.hero.x, start.hero.y), ...result.frames.map((f) => cellKey(f.world.hero.x, f.world.hero.y))]);
	const missed = [...left].filter((key) => visited.has(key)).length;
	const unreached = left.size - missed;
	const tips = [];
	const passed = `Герой дійшов до ${noun.to[missed === 1 ? 0 : 1]}, але не ${verb} ${noun.it[missed === 1 ? 0 : 1]}.`;
	const block = collectText(level.scene);
	if (missed > 0 && !has("collect")) tips.push(`У програмі немає блока «${block}». ${passed}`);
	else if (missed > 0) tips.push(`${passed} Постав «${block}» одразу після кроку, яким він туди стає.`);
	if (unreached > 0) tips.push(`Ще ${unreached} — там, куди герой не дійшов: потрібно більше кроків або повторень.`);
	return tips;
};
/** The goal «збери лише …»: things of other kinds taken, and things of the kind left lying. */
var pickAdvice = (level, result) => {
	const goal = level.goals.find((g) => g.type === "pick");
	if (goal === void 0 || goal.type !== "pick") return [];
	const world = result.world;
	const mine = itemCount(world, goal.item);
	const wrong = world.totalCrystals - mine.total - (world.crystals.size - mine.left);
	const name = ITEM_NAMES[goal.item];
	const tips = [];
	if (wrong > 0) tips.push(`Герой узяв ${wrong} ${wrong === 1 ? "зайву річ" : few(wrong) ? "зайві речі" : "зайвих речей"}. Перш ніж «взяти», спитай «тут ${name}?».`);
	if (mine.left > 0) tips.push(`Ще не взято: ${name}, ${mine.left}. Пройди всі клітинки, де вона може лежати.`);
	return tips;
};
/** The storehouse goal: things still in the hero's hands at the end. */
var storeAdvice = (level, result, has) => {
	if (!level.goals.some((g) => g.type === "store")) return [];
	const carrying = result.world.carrying;
	if (carrying === 0) return [];
	const tip = `Наприкінці герой ще тримав у руках: ${carrying}. Віднеси це на склад.`;
	return [has("store") ? tip : `${tip} У програмі немає блока «віднести на склад».`];
};
var finishAdvice = (level, result) => {
	if (!level.goals.some((g) => g.type === "finish") || result.world.finish === null) return [];
	const { x, y } = result.world.hero;
	if (result.world.finish.x === x && result.world.finish.y === y) return [];
	const d = distanceToFinish(result.world, {
		x,
		y
	});
	if (d === null) return [];
	return [`Програма закінчилась, коли до мети лишалось ${d} ${steps(d)}. Додай дій або збільш число повторень.`];
};
var times3 = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "удар" : few(n) ? "удари" : "ударів"}`;
/** The enemies took the hearts: say who hits and when, and how many blows a boss needs. */
var defeatAdvice = (level, result) => {
	const tips = ["Ворог, що стоїть поруч, замахується, а наступним ходом б'є. Вдар його одразу, як він підійде, і не стій до нього спиною."];
	const boss = result.world.enemies.find((e) => e.boss && e.hp > 0);
	if (boss !== void 0) tips.push(`Бос витримує ${times3(boss.maxHp)} і б'є у відповідь. Лишилось ${times3(boss.hp)}: повтори «вдарити» стільки разів.`);
	const turns = result.frames.filter((f) => f.action === "turnLeft" || f.action === "turnRight").length;
	if (level.blocks.includes("enemyAhead") && turns > 0) tips.push("Кожен поворот — теж хід: поки герой крутиться, ворог встигає вдарити.");
	return tips;
};
var enemyGoalAdvice = (level, result) => {
	if (!level.goals.some((g) => g.type === "enemies")) return [];
	const left = enemiesLeft(result.world);
	if (left === 0) return [];
	const hurt = result.world.enemies.find((e) => e.hp > 0 && e.hp < e.maxHp);
	return [`Лишилось ворогів: ${left}.${hurt === void 0 ? " Підійди до них: вороги помічають героя лише зблизька." : ` Одному ще треба ${times3(hurt.hp)}.`}`];
};
/** What is extra in a program: a «взяти» on an empty cell, turns that cancel out. */
var trapAdvice = (level, result) => {
	const tips = [`На ${result.frames.length}-й дії герой ступив на пастку. Обійди її: пастка — як стіна, тільки її не видно, поки не придивишся.`];
	if (level.blocks.includes("trapAhead")) tips.push("Спитай «попереду пастка?» перед кроком і обійди її, якщо так.");
	return tips;
};
var tiredAdvice = (level, result) => {
	const moved = result.frames.filter((f) => f.action === "move" && f.outcome !== "tired").length;
	return [`Герой зробив ${moved} ${steps(moved)} з ${level.maxSteps ?? moved} і втомився. Пошукай коротший шлях: зайві кроки туди й назад забирають сили.`];
};
var extraAdvice = (level, frames) => {
	const tips = [];
	const spotted = frames.findIndex((f) => f.events.some((e) => e.type === "enemyAlerted"));
	if (spotted >= 0 && !level.goals.some((g) => g.type === "enemies")) tips.push(`На ${spotted + 1}-й дії ворог помітив героя і рушив до нього. Вороги бачать уздовж свого ряду й стовпчика, але не крізь стіни й кущі: обійди їх поза їхнім поглядом.`);
	const empty = frames.filter((f) => f.outcome === "nothingToCollect").length;
	const canAsk = level.blocks.includes("if") && level.blocks.includes("onCrystal");
	const block = collectText(level.scene);
	const Block = block.charAt(0).toUpperCase() + block.slice(1);
	if (empty > 0) tips.push(`«${Block}» ${empty} ${times(empty)} спрацював на порожній клітинці. ${canAsk ? `Прибери зайвий «${block}» або сховай його в «якщо тут щось є?».` : `Прибери зайвий «${block}».`}`);
	const full = frames.filter((f) => f.outcome === "handsFull").length;
	if (full > 0) tips.push(`${full} ${times(full)} герой хотів узяти ще, а руки вже були повні.${level.blocks.includes("handsFull") ? " Спитай «руки повні?» і віднеси все на склад." : " Спершу віднеси те, що несеш, на склад."}`);
	const away = frames.filter((f) => f.outcome === "notStorehouse").length;
	if (away > 0) tips.push(`«Віднести на склад» ${away} ${times(away)} спрацював не на складі. Спершу дійди до складу.`);
	const emptyHands = frames.filter((f) => f.outcome === "nothingToStore").length;
	if (emptyHands > 0) tips.push(`«Віднести на склад» ${emptyHands} ${times(emptyHands)} спрацював з порожніми руками.`);
	const noLever = frames.filter((f) => f.outcome === "noLever").length;
	if (noLever > 0) tips.push(`«Потягнути важіль» ${noLever} ${times(noLever)} спрацював там, де важеля немає.`);
	const noSow = frames.filter((f) => f.outcome === "cannotSow").length;
	if (noSow > 0) tips.push(`«Посіяти» ${noSow} ${times(noSow)} спрацював не на порожній грядці.${level.blocks.includes("bedEmpty") ? " Спершу спитай «тут порожня грядка?»." : ""}`);
	const noFeed = frames.filter((f) => f.outcome === "cannotFeed").length;
	if (noFeed > 0) tips.push(`«Нагодувати» ${noFeed} ${times(noFeed)} спрацював даремно: треба стояти на годівниці з гарбузом у руках.${level.blocks.includes("sheepHungry") ? " Спершу спитай «вівці голодні?»." : ""}`);
	const missed = frames.filter((f) => f.outcome === "swingMissed").length;
	if (missed > 0) tips.push(`«Вдарити» ${missed} ${times(missed)} влучив у порожнечу: попереду не було ворога.`);
	const turns = wastedTurns(frames);
	if (turns.cancel) tips.push("Поворот ліворуч і одразу праворуч гасять один одного: прибери обидва.");
	if (turns.triple) tips.push("Три повороти в один бік — це один поворот в інший бік.");
	return tips;
};
var adviseRun = (level, program, result) => {
	const used = usedBlocks(program);
	const has = (b) => used.has(opcodeOf(b));
	const loops = has("repeat") || has("repeatUntil") || has("forever");
	if (result.passed) {
		if (level.stars === void 0 || result.stars === 3) return [];
		const tips = [`Блоків ${result.blocks}, а для трьох зірок досить ${level.stars.three}.`];
		if (!loops && level.blocks.includes("repeat")) tips.push("Знайди дії, що повторюються, і поклади їх у «повторити».");
		return [...tips, ...extraAdvice(level, result.frames)].slice(0, 3);
	}
	switch (result.reason) {
		case "crashed": return [...crashAdvice(level, result, has), ...extraAdvice(level, result.frames)].slice(0, 3);
		case "trapped": return [...trapAdvice(level, result), ...extraAdvice(level, result.frames)].slice(0, 3);
		case "tired": return [...tiredAdvice(level, result), ...extraAdvice(level, result.frames)].slice(0, 3);
		case "defeated": return [...defeatAdvice(level, result), ...extraAdvice(level, result.frames)].slice(0, 3);
		case "goalsNotMet": return [
			...pickAdvice(level, result),
			...itemAdvice(level, result, has),
			...storeAdvice(level, result, has),
			...enemyGoalAdvice(level, result),
			...finishAdvice(level, result),
			...extraAdvice(level, result.frames)
		].slice(0, 3);
		case "tooLong": return has("repeatUntil") || has("forever") ? ["Герой ходить без кінця. Перевір умову в «повторити до»: чи стане вона колись правдою?"] : [];
		default: return [];
	}
};
/** A ground of a described tileset: `"ninja-adventure:tileset/floor#path"` is the sprite and the terrain in it. */
var parseTerrainRef = (ref) => {
	const at = ref.lastIndexOf("#");
	if (at <= 0 || at === ref.length - 1) return null;
	return {
		sprite: ref.slice(0, at),
		terrain: ref.slice(at + 1)
	};
};
/** What is wrong with the painted ground of a level, for `checkLevel`. Empty for a level without one. */
var terrainIssues = (level) => {
	const paint = level.scene?.terrain;
	if (paint === void 0) return [];
	const issues = [];
	for (const [letter, ref] of Object.entries(paint.kinds)) {
		if (letter.length !== 1 || letter === ".") issues.push({
			level: "error",
			text: `Земля: «${letter}» не може позначати ґрунт, потрібна одна літера, не «.».`
		});
		if (parseTerrainRef(ref) === null) issues.push({
			level: "error",
			text: `Земля: «${ref}» не схоже на ґрунт тайлсету (пак:спрайт#ґрунт).`
		});
	}
	if (paint.base !== void 0 && parseTerrainRef(paint.base) === null) issues.push({
		level: "error",
		text: `Земля: основа «${paint.base}» не схожа на ґрунт тайлсету.`
	});
	const unknown = new Set(paint.rows.join("").split("").filter((c) => c !== "." && paint.kinds[c] === void 0));
	if (unknown.size > 0) issues.push({
		level: "warning",
		text: `Земля: літери ${[...unknown].map((c) => `«${c}»`).join(", ")} нічого не малюють.`
	});
	return issues;
};
// src/core/tilemap.ts
/** The tiles of one layer that are not empty, in level coordinates, row by row. */
var layerTiles = (map, layer) => {
	const ox = map.x ?? 0;
	const oy = map.y ?? 0;
	const tiles = [];
	for (let i = 0; i < Math.min(layer.data.length, map.width * map.height); i++) {
		const tile = layer.data[i] ?? 0;
		if (tile > 0) tiles.push({
			x: ox + i % map.width,
			y: oy + Math.floor(i / map.width),
			tile
		});
	}
	return tiles;
};
/**
* The tiles of every layer of a kind, in layer order. A layer that waits for an upgrade (`when`) is left out unless
* `waiting` is set: the field shows it only after `tilemapFor`.
*/
var tilesOfKind = (map, kind, waiting = false) => map.layers.filter((l) => l.kind === kind && (waiting || l.when === void 0)).flatMap((l) => layerTiles(map, l));
/**
* The map as the student sees it with these upgrades: a layer that waits for an upgrade stays (as an ordinary layer)
* when the upgrade is bought and goes away when it is not.
*/
var tilemapFor = (map, upgrades) => ({
	...map,
	layers: map.layers.flatMap(({ when, ...layer }) => when === void 0 || upgrades.has(when) ? [layer] : [])
});
/** The cells the map covers, in level coordinates: the field shows exactly these. */
var tilemapView = (map) => ({
	x: map.x ?? 0,
	y: map.y ?? 0,
	width: map.width,
	height: map.height
});
/**
* What is wrong with the tile map of a level, for `checkLevel`: errors that break the drawing and warnings for a map
* that does not match where the hero can go. Empty for a level without a map.
*/
var tilemapIssues = (level) => {
	const map = level.scene?.tilemap;
	if (map === void 0) return [];
	const issues = [];
	if (!(map.width >= 1 && map.height >= 1 && Number.isInteger(map.width) && Number.isInteger(map.height))) return [{
		level: "error",
		text: "Розмір карти плиток має бути цілим і не меншим за 1"
	}];
	for (const layer of map.layers) {
		if (layer.data.length !== map.width * map.height) issues.push({
			level: "error",
			text: `Шар «${layer.name}» має ${layer.data.length} плиток, а карта ${map.width}×${map.height}`
		});
		if (layer.data.some((t) => !Number.isInteger(t) || t < 0)) issues.push({
			level: "error",
			text: `У шарі «${layer.name}» є номер плитки, що не є цілим додатним`
		});
	}
	const world = parseMap(level.map, level.dir);
	const view = tilemapView(map);
	if (view.x > 0 || view.y > 0 || view.x + view.width < world.width || view.y + view.height < world.height) issues.push({
		level: "warning",
		text: "Карта плиток не вкриває всю мапу рівня: частину поля не буде намальовано"
	});
	const blocked = tilesOfKind(map, "objects", true).filter((t) => {
		return t.x >= 0 && t.y >= 0 && t.x < world.width && t.y < world.height && !world.walls.has(cellKey(t.x, t.y));
	});
	const first = blocked[0];
	if (first !== void 0) issues.push({
		level: "warning",
		text: `На стежці стоять об'єкти карти (${blocked.length}, перший на ${first.x}, ${first.y}): герой пройде крізь них. Постав там «#» або прибери об'єкт`
	});
	return issues;
};
// src/core/kit.ts
var SIGN = {
	wall: "#",
	floor: ".",
	start: "S",
	item: "c",
	finish: "F",
	trap: "x",
	storehouse: "H",
	lever: "L",
	leverOn: "l",
	gate: "G"
};
/** The smallest and the largest map a level can have, walls around it included. */
var MAP_LIMITS = {
	min: 3,
	max: 16
};
var clampSize = (n) => Math.min(MAP_LIMITS.max, Math.max(MAP_LIMITS.min, Math.round(n)));
/** A map of walls with the start in the top-left corner inside. */
var emptyMap = (width, height) => {
	const w = clampSize(width);
	const h = clampSize(height);
	return Array.from({ length: h }, (_, y) => y === 1 ? `#S${"#".repeat(w - 2)}` : "#".repeat(w));
};
var tileAt = (map, x, y) => {
	const sign = map[y]?.[x] ?? "#";
	return Object.keys(SIGN).find((t) => SIGN[t] === sign) ?? "wall";
};
/**
* The map with one cell changed. A map has one start and at most one finish: putting one moves it, and the old
* place becomes floor. The start is never painted over, so a map always keeps it.
*/
var setTile = (map, x, y, tile) => {
	if (y < 0 || y >= map.length || x < 0 || x >= (map[y]?.length ?? 0)) return map;
	if (tileAt(map, x, y) === "start") return map;
	const unique = tile === "start" || tile === "finish" || tile === "storehouse";
	return map.map((row, ry) => [...row].map((sign, rx) => {
		if (rx === x && ry === y) return SIGN[tile];
		return unique && sign === SIGN[tile] ? SIGN.floor : sign;
	}).join(""));
};
/** The map cut or grown to a new size; new cells are walls, and the start stays. */
var resizeMap = (map, width, height) => {
	const w = clampSize(width);
	const h = clampSize(height);
	const rows = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => map[y]?.[x] ?? "#").join(""));
	return rows.some((r) => r.includes("S")) ? rows : setStartAnywhere(rows);
};
var setStartAnywhere = (rows) => {
	const y = Math.min(1, rows.length - 1);
	return rows.map((row, ry) => ry === y ? `${row.slice(0, 1)}S${row.slice(2)}` : row);
};
var STEPS_AROUND = [
	[1, 0],
	[-1, 0],
	[0, 1],
	[0, -1]
];
/** Floor cells the hero can walk to from the start without stepping on a trap. */
var reachable = (map) => {
	const world = parseMap(map);
	const seen = /* @__PURE__ */ new Set([cellKey(world.hero.x, world.hero.y)]);
	const queue = [world.hero];
	for (let c = queue.shift(); c !== void 0; c = queue.shift()) for (const [dx, dy] of STEPS_AROUND) {
		const x = c.x + dx;
		const y = c.y + dy;
		const key = cellKey(x, y);
		if (x < 0 || y < 0 || x >= world.width || y >= world.height || world.walls.has(key) || world.traps.has(key) || seen.has(key)) continue;
		seen.add(key);
		queue.push({
			x,
			y
		});
	}
	return seen;
};
/** What keeps a level from being played (errors) and what would make it better (warnings). */
var checkLevel = (level) => {
	let world;
	try {
		world = parseMap(level.map, level.dir);
	} catch (e) {
		return [{
			level: "error",
			text: e instanceof Error ? e.message : String(e)
		}];
	}
	const issues = [];
	const error = (text) => issues.push({
		level: "error",
		text
	});
	const warning = (text) => issues.push({
		level: "warning",
		text
	});
	const wants = (type) => level.goals.some((g) => g.type === type);
	const has = (b) => level.blocks.includes(b);
	if (level.title.trim() === "") error("Немає назви рівня");
	if (level.goals.length === 0) error("Немає мети: збери предмети, дійди до мети або обидва");
	if (wants("crystals") && world.totalCrystals === 0) error("Мета — зібрати предмети, а на мапі немає жодного c");
	if (wants("finish") && world.finish === null) error("Мета — дійти до F, а на мапі немає F");
	if (!has("move")) error("У палітрі немає «крок уперед»: герой не зрушить");
	if (wants("crystals") && !has("collect")) error("Предмети треба брати, а в палітрі немає «взяти»");
	if (wants("store") && world.storehouse === null) error("Мета — віднести на склад, а на мапі немає складу H");
	if (wants("store") && world.totalCrystals === 0) error("Мета — віднести на склад, а на мапі немає жодного c");
	if (wants("store") && (!has("collect") || !has("store"))) error("Щоб віднести на склад, у палітрі мають бути «взяти» і «віднести на склад»");
	for (const issue of linkIssues(level, world)) issues.push(issue);
	if (world.gates.size > 0 && !gatesOpen(startWorld(level)) && !has("pull")) error("Ворота зачинені, а в палітрі немає «потягнути важіль»");
	if (world.gates.size > 0 && world.levers.size === 0) warning("На мапі є ворота, але немає важелів: ворота завжди відчинені");
	if (world.levers.size > 0 && world.gates.size === 0) warning("На мапі є важелі, але немає воріт G: важелі нічого не відчиняють");
	const pick = level.goals.find((g) => g.type === "pick");
	if (pick !== void 0 && pick.type === "pick") {
		if (itemCount(startWorld(level), pick.item).total === 0) error("Мета — зібрати лише один вид речей, а таких речей на мапі немає");
		if (!has("collect")) error("Речі треба брати, а в палітрі немає «взяти»");
	}
	if (level.capacity !== void 0 && !(level.capacity >= 1)) error("Місткість рук має бути щонайменше 1");
	const enemies = level.enemies ?? [];
	if (wants("enemies") && enemies.length === 0) error("Мета — перемогти ворогів, а ворогів на мапі немає");
	if (enemies.length > 0 && !has("attack")) (wants("enemies") ? error : warning)("На мапі є вороги, а в палітрі немає «вдарити»: їх можна лише обійти");
	const taken = /* @__PURE__ */ new Set();
	for (const e of enemies) {
		const key = cellKey(e.x, e.y);
		if (world.walls.has(key) || e.x < 0 || e.y < 0 || e.x >= world.width || e.y >= world.height) error(`Ворог на (${e.x}, ${e.y}) стоїть на стіні або поза мапою`);
		else if (e.x === world.hero.x && e.y === world.hero.y) error("Ворог стоїть на старті героя");
		else if (taken.has(key)) error(`Два вороги на одній клітинці (${e.x}, ${e.y})`);
		taken.add(key);
	}
	const open = reachable(level.map);
	const lost = [...world.crystals].filter((key) => !open.has(key)).length;
	if (lost > 0) error(`Герой не дійде до ${lost} предмет${lost === 1 ? "а" : "ів"}: їх відрізають стіни або пастки`);
	if (world.finish !== null && !open.has(cellKey(world.finish.x, world.finish.y))) error("Герой не дійде до мети F: її відрізають стіни або пастки");
	for (const e of enemies) if (world.traps.has(cellKey(e.x, e.y))) error(`Ворог на (${e.x}, ${e.y}) стоїть на пастці`);
	for (const e of enemies) {
		if (e.walk === "patrol" && (e.route ?? []).length === 0) error(`Ворог на (${e.x}, ${e.y}) патрулює, але не має маршруту route`);
		for (const c of e.route ?? []) if (world.walls.has(cellKey(c.x, c.y)) || c.x < 0 || c.y < 0 || c.x >= world.width || c.y >= world.height) error(`Маршрут ворога на (${e.x}, ${e.y}) проходить через стіну (${c.x}, ${c.y})`);
	}
	if (level.maxSteps !== void 0 && !(level.maxSteps >= 1)) error("Кроків має бути щонайменше 1");
	if (world.storehouse !== null && !open.has(cellKey(world.storehouse.x, world.storehouse.y))) error("Герой не дійде до складу H: його відрізають стіни або пастки");
	if (!wants("crystals") && !wants("store") && !wants("pick") && world.totalCrystals > 0) warning("На мапі є предмети, але мета їх не просить");
	if (!wants("finish") && world.finish !== null) warning("На мапі є F, але мета не просить до неї дійти");
	const lostEnemies = enemies.filter((e) => !open.has(cellKey(e.x, e.y))).length;
	if (wants("enemies") && lostEnemies > 0) error(`Герой не дійде до ${lostEnemies} ворог${lostEnemies === 1 ? "а" : "ів"}: їх відрізають стіни`);
	if ((level.scene?.npcs ?? []).filter((n) => !world.walls.has(cellKey(n.x, n.y)) && n.x >= 0 && n.y >= 0 && n.x < world.width && n.y < world.height).length > 0) warning("Людина стоїть на стежці: герой пройде крізь неї. Краще постав її на стіну поруч");
	for (const n of level.scene?.npcs ?? []) if (n.say !== void 0 && n.say.length > 80) warning(`Репліка людини на (${n.x}, ${n.y}) задовга: не більше 80 знаків`);
	if (level.stars !== void 0 && level.stars.two < level.stars.three) error("Для двох зірок блоків має бути не менше, ніж для трьох");
	if (level.stars === void 0) warning("Без меж для зірок будь-який розв'язок отримає три зірки");
	if (level.task.every((line) => line.trim() === "")) warning("Немає тексту завдання для учня");
	if (level.hint === void 0 || level.hint.trim() === "") warning("Немає підказки після невдалої спроби");
	for (const issue of tilemapIssues(level)) issues.push(issue);
	for (const issue of terrainIssues(level)) issues.push(issue);
	if (level.broken !== void 0) {
		const broken = buildProgram(level.broken.steps, level.broken.definition);
		const checked = checkProgram(level, broken);
		if ("error" in checked) error(`Зламана програма не підходить до рівня: ${checked.error}`);
		else if (judgeProgram(level, broken).passed) error("Зламана програма проходить рівень: у ній немає помилки");
	}
	return issues;
};
/**
* What is wrong with the links of gates and levers (`Level.links`): a link from a cell that is no gate, to a cell
* that is no lever, a gate linked twice or to no lever at all.
*/
var linkIssues = (level, world) => {
	const issues = [];
	const seen = /* @__PURE__ */ new Set();
	for (const link of level.links ?? []) {
		const { x, y } = link.gate;
		const key = cellKey(x, y);
		if (!world.gates.has(key)) {
			issues.push({
				level: "error",
				text: `Зв'язок воріт на (${x}, ${y}): там немає воріт G`
			});
			continue;
		}
		if (seen.has(key)) issues.push({
			level: "error",
			text: `Ворота на (${x}, ${y}) мають два зв'язки: залиш один`
		});
		seen.add(key);
		const lost = link.levers.filter((c) => !world.levers.has(cellKey(c.x, c.y)));
		for (const c of lost) issues.push({
			level: "error",
			text: `Ворота на (${x}, ${y}) пов'язані з (${c.x}, ${c.y}), а там немає важеля`
		});
		if (link.levers.length === lost.length) issues.push({
			level: "warning",
			text: `Ворота на (${x}, ${y}) не пов'язані з жодним важелем: вони завжди відчинені`
		});
	}
	return issues;
};
var TURN_RIGHT = {
	up: "right",
	right: "down",
	down: "left",
	left: "up"
};
var directionTo = (from, to) => to.x > from.x ? "right" : to.x < from.x ? "left" : to.y > from.y ? "down" : "up";
/** Shortest walk between two cells, without the first cell. */
var walk = (map, from, to) => {
	const world = parseMap(map);
	const back = /* @__PURE__ */ new Map([[cellKey(from.x, from.y), null]]);
	const queue = [from];
	for (let c = queue.shift(); c !== void 0; c = queue.shift()) {
		if (c.x === to.x && c.y === to.y) {
			const path = [];
			for (let p = c; p !== null && p !== void 0; p = back.get(cellKey(p.x, p.y))) path.unshift(p);
			return path.slice(1);
		}
		for (const [dx, dy] of STEPS_AROUND) {
			const x = c.x + dx;
			const y = c.y + dy;
			const key = cellKey(x, y);
			if (x < 0 || y < 0 || x >= world.width || y >= world.height || world.walls.has(key) || world.traps.has(key) || back.has(key)) continue;
			back.set(key, c);
			queue.push({
				x,
				y
			});
		}
	}
	return null;
};
var cellOf$1 = (key) => {
	const [x = 0, y = 0] = key.split(",").map(Number);
	return {
		x,
		y
	};
};
/** Items up to this many are taken in the order with the fewest steps; more are taken nearest first. */
var ORDER_LIMIT = 7;
/**
* The order of the items with the fewest steps from the start (and on to the finish when the level asks for it):
* on a level with few steps the nearest item first can be the wrong way. Empty when there are too many items.
*/
var itemOrder = (level, world) => {
	const items = [...world.crystals].map(cellOf$1);
	if (items.length === 0 || items.length > ORDER_LIMIT) return [];
	const finish = level.goals.some((g) => g.type === "finish") ? world.finish : null;
	const length = (a, b) => walk(level.map, a, b)?.length ?? 1e400;
	let best = {
		cost: 1e400,
		order: []
	};
	const visit = (at, order, cost) => {
		if (cost >= best.cost) return;
		const rest = items.filter((c) => !order.includes(c));
		if (rest.length === 0) {
			const total = finish === null ? cost : cost + length(at, finish);
			if (total < best.cost) best = {
				cost: total,
				order
			};
			return;
		}
		for (const next of rest) visit(next, [...order, next], cost + length(at, next));
	};
	visit(world.hero, [], 0);
	return best.order;
};
/** Hero actions a plain route may take before it gives up. */
var ROUTE_LIMIT = 500;
/**
* A plain route without loops: to the nearest item each time, then to the nearest enemy (struck until it falls)
* when the goal asks for it, then to the finish. An enemy in the way is struck too. The route is played on the
* real rules, so walking enemies are followed. Good to check that a level can be done and to see how long a program
* without «повторити» is. Null when the level cannot be done this way.
*/
var plainRoute = (level) => {
	if (checkLevel(level).some((i) => i.level === "error")) return null;
	let world = startWorld(level);
	const steps = [];
	/** False when the run is lost or too long. */
	const act = (action) => {
		steps.push(action);
		const done = applyAction(world, action);
		world = done.world;
		return allGoalsMet(level, world) || !isFatal(done.outcome) && world.hearts > 0 && steps.length < ROUTE_LIMIT;
	};
	const face = (want) => {
		const dir = world.hero.dir;
		if (TURN_RIGHT[TURN_RIGHT[dir]] === want) return act("turnRight") && act("turnRight");
		if (TURN_RIGHT[dir] === want) return act("turnRight");
		if (TURN_RIGHT[want] === dir) return act("turnLeft");
		return true;
	};
	/** One step toward a cell (striking an enemy in the way); false when there is no way or the run is lost. */
	const advance = (target) => {
		const next = walk(level.map, world.hero, target)?.[0];
		if (next === void 0) return false;
		if (!face(directionTo(world.hero, next))) return false;
		return act(enemyAhead(world) ? "attack" : "move");
	};
	const nearest = (cells) => cells.map((cell) => ({
		cell,
		length: walk(level.map, world.hero, cell)?.length ?? 1e400
	})).filter((c) => c.length < 1e400).sort((a, b) => a.length - b.length)[0]?.cell;
	const done = () => allGoalsMet(level, world);
	const wants = (type) => level.goals.some((g) => g.type === type);
	/** Walks to the storehouse and puts down what the hero carries. */
	const unload = () => {
		const house = world.storehouse;
		if (house === null) return false;
		while (!(world.hero.x === house.x && world.hero.y === house.y)) if (!advance(house)) return false;
		return act("store");
	};
	/** Pulls every lever that is off, nearest first, so the gates open before the hero needs them. */
	while (world.gates.size > 0 && !gatesOpen(world)) {
		const lever = nearest([...world.levers].filter((key) => !world.leversOn.has(key)).map(cellOf$1));
		if (lever === void 0) return null;
		if (world.hero.x === lever.x && world.hero.y === lever.y) {
			if (!act("pull")) return null;
		} else if (!advance(lever)) return null;
	}
	const pickGoal = level.goals.find((g) => g.type === "pick");
	/** The items the route takes: every one, or only the kind of «збери лише …». */
	const wanted = (key) => pickGoal === void 0 || pickGoal.type !== "pick" || kindAt(world, key) === pickGoal.item;
	const order = itemOrder(level, world).filter((c) => wanted(cellKey(c.x, c.y)));
	const storing = wants("store");
	const left = () => [...world.crystals].filter(wanted);
	while ((wants("crystals") || storing || pickGoal !== void 0) && left().length > 0 && !done()) {
		if (storing && world.capacity !== null && world.carrying >= world.capacity) {
			if (!unload()) return null;
			continue;
		}
		const next = order.filter((c) => world.crystals.has(cellKey(c.x, c.y)));
		const item = next.length > 0 ? next[0] : nearest(left().map(cellOf$1));
		if (item === void 0) return null;
		if (world.hero.x === item.x && world.hero.y === item.y) {
			if (!act("collect")) return null;
		} else if (!advance(item)) return null;
	}
	if (storing && world.carrying > 0 && !done() && !unload()) return null;
	while (wants("enemies") && world.enemies.some(isAlive) && !done()) {
		const enemy = nearest(world.enemies.filter(isAlive));
		if (enemy === void 0 || !advance(enemy)) return done() ? steps : null;
	}
	while (wants("finish") && world.finish !== null && !atFinish(world) && !done()) if (!advance(world.finish)) return null;
	return done() ? steps : null;
};
/** The level as a TypeScript object for `src/levels/index.ts`. */
var levelSource = (level) => {
	return JSON.stringify(level, null, 2).replace(/^(\s*)"([a-zA-Z]\w*)":/gm, "$1$2:");
};
// src/core/solve.ts
/**
* Whether a level can be passed with the blocks of its palette, and the shortest way to do it. The search tries
* every order of the hero actions the palette has (a breadth-first search over the states of the world, enemies
* and the steps left included), so it finds a way when one exists. Loops and questions only make a program
* shorter, so a level that the actions cannot pass cannot be passed at all; a level they can pass is also
* passable as a plain list of these actions.
*
* Also checks that the palette makes sense: a question needs a block to put it in, «якщо» needs a question.
*/
var ACTIONS = [
	"move",
	"turnLeft",
	"turnRight",
	"collect",
	"attack",
	"store",
	"wait",
	"pull"
];
/** States of the world the search looks at before it gives up. Big enough for any map of the editor. */
var SOLVE_LIMIT = 4e5;
/** Everything that decides what happens next, as one string. */
var stateKey = (w) => [
	w.hero.x,
	w.hero.y,
	w.hero.dir,
	w.energy ?? "-",
	w.hearts,
	w.carrying,
	[...w.crystals].sort().join(";"),
	[...w.leversOn].sort().join(";"),
	w.enemies.map((e) => `${e.x},${e.y},${e.hp},${e.heading},${e.swinging ? 1 : 0},${e.target},${e.alerted ? 1 : 0}`).join(";")
].join("|");
var pathOf = (node) => {
	const actions = [];
	for (let n = node; n !== null && n.action !== null; n = n.parent) actions.unshift(n.action);
	return actions;
};
/** The hero actions of the palette. */
var paletteActions = (level) => ACTIONS.filter((a) => level.blocks.includes(a));
/** The shortest list of hero actions from the palette that passes the level, or why there is none. */
var solveLevel = (level, limit = SOLVE_LIMIT) => {
	let start;
	try {
		start = startWorld(level);
	} catch {
		return { kind: "impossible" };
	}
	if (level.goals.length === 0) return { kind: "impossible" };
	const actions = paletteActions(level);
	const root = {
		world: start,
		action: null,
		parent: null
	};
	if (allGoalsMet(level, start)) return {
		kind: "solved",
		actions: []
	};
	const seen = /* @__PURE__ */ new Set([stateKey(start)]);
	let wave = [root];
	while (wave.length > 0) {
		const next = [];
		for (const node of wave) for (const action of actions) {
			if ((action === "attack" || action === "collect" || action === "store" || action === "wait" || action === "pull") && !node.world.enemies.some(isAlive) && wastes(node.world, action)) continue;
			const done = applyAction(node.world, action);
			if (isFatal(done.outcome) || done.world.hearts <= 0) continue;
			const child = {
				world: done.world,
				action,
				parent: node
			};
			if (allGoalsMet(level, done.world)) return {
				kind: "solved",
				actions: pathOf(child)
			};
			const key = stateKey(done.world);
			if (seen.has(key)) continue;
			seen.add(key);
			if (seen.size > limit) return { kind: "unknown" };
			next.push(child);
		}
		wave = next;
	}
	return { kind: "impossible" };
};
var wastes = (world, action) => {
	if (action === "pull") return !world.levers.has(`${world.hero.x},${world.hero.y}`);
	if (action === "store") return world.carrying === 0 || world.storehouse === null || world.hero.x !== world.storehouse.x || world.hero.y !== world.storehouse.y;
	return action === "attack" || !world.crystals.has(`${world.hero.x},${world.hero.y}`) || world.capacity !== null && world.carrying >= world.capacity;
};
var QUESTIONS = [
	"wallAhead",
	"onCrystal",
	"atFinish",
	"enemyAhead",
	"trapAhead",
	"handsFull",
	"atStorehouse",
	"onLever",
	"leverOn",
	"itemIs"
];
var ASKING = [
	"if",
	"ifElse",
	"repeatUntil"
];
var LOGIC = [
	"not",
	"and",
	"or"
];
/** Whether the blocks of the palette fit together and are enough to pass the level. */
var paletteIssues = (level) => {
	const has = (b) => level.blocks.includes(b);
	const issues = [];
	const questions = QUESTIONS.filter(has);
	if (ASKING.some(has) && questions.length === 0) issues.push({
		level: "error",
		text: "У палітрі є «якщо» або «повторити до», але немає жодного питання (блока з «?»)"
	});
	if (questions.length > 0 && !ASKING.some(has)) issues.push({
		level: "warning",
		text: "Питання з «?» нікуди вставити: додай «якщо» або «повторити до»"
	});
	if (LOGIC.some(has) && questions.length === 0) issues.push({
		level: "warning",
		text: "«не», «і», «або» без питань нічого не роблять"
	});
	if (has("procedure") && !level.blocks.some((b) => ACTIONS.includes(b))) issues.push({
		level: "error",
		text: "Свій блок нема з чого скласти: у палітрі немає дій героя"
	});
	const fields = levelFields(level);
	fields.forEach((field, i) => {
		if (solveLevel(field).kind !== "impossible") return;
		const steps = field.maxSteps === void 0 ? "" : ` (кроків дозволено: ${field.maxSteps})`;
		const where = fields.length === 1 ? "Рівень" : `Поле ${i + 1}`;
		issues.push({
			level: "error",
			text: `${where} не пройти блоками палітри${steps}: перевір блоки, мапу й ворогів`
		});
	});
	return issues;
};
// src/core/python/ideas.ts
/**
* The ideas a Python program uses, for levels that teach them (`Level.uses`): a level about variables passes only
* when the program keeps a value in a variable and reads it back, not when it reaches the goal with numbers alone.
*/
var children = (e) => {
	switch (e.k) {
		case "number":
		case "string":
		case "constant":
		case "name": return [];
		case "list": return e.items;
		case "attribute": return [e.object];
		case "index": return [e.object, e.index];
		case "call": return [e.fn, ...e.args];
		case "unary": return [e.arg];
		case "binary":
		case "bool": return [e.left, e.right];
		case "compare": return e.operands;
	}
};
var allExprs = (e) => [e, ...children(e).flatMap(allExprs)];
/** The expressions a statement reads, and the statements inside it. */
var statementParts = (s) => {
	switch (s.k) {
		case "expr": return {
			exprs: [s.expr],
			bodies: []
		};
		case "assign": return {
			exprs: s.target.k === "index" ? [s.value, s.target] : [s.value],
			bodies: []
		};
		case "augassign": return {
			exprs: [s.value, s.target],
			bodies: []
		};
		case "if": return {
			exprs: [s.test],
			bodies: [s.body, s.orelse]
		};
		case "while": return {
			exprs: [s.test],
			bodies: [s.body]
		};
		case "for": return {
			exprs: [s.iter],
			bodies: [s.body]
		};
		case "def": return {
			exprs: [],
			bodies: [s.body]
		};
		case "return": return {
			exprs: s.value === null ? [] : [s.value],
			bodies: []
		};
		case "global":
		case "pass":
		case "break":
		case "continue": return {
			exprs: [],
			bodies: []
		};
	}
};
var allStatements = (body) => body.flatMap((s) => [s, ...statementParts(s).bodies.flatMap(allStatements)]);
var usageOf = (program) => {
	const statements = allStatements(program);
	const exprs = statements.flatMap((s) => statementParts(s).exprs.flatMap(allExprs));
	const assigned = statements.flatMap((s) => (s.k === "assign" || s.k === "augassign") && s.target.k === "name" ? [s.target.id] : s.k === "for" ? [s.target] : []);
	return {
		assigned: new Set(assigned),
		read: new Set(exprs.flatMap((e) => e.k === "name" ? [e.id] : [])),
		called: new Set(exprs.flatMap((e) => e.k === "call" && e.fn.k === "name" ? [e.fn.id] : []))
	};
};
var uses = (usage, idea) => {
	switch (idea) {
		case "variable": return [...usage.assigned].some((name) => usage.read.has(name));
		case "print":
		case "input":
		case "int":
		case "float":
		case "str": return usage.called.has(idea);
	}
};
var MISSING = {
	variable: "Герой дійшов, але без змінної. Поклади число в змінну, наприклад steps = 3, і пиши steps замість числа.",
	print: "Герой дійшов, але нічого не сказав. Додай print(…): так герой каже слова вголос.",
	input: "Програма не спитала. Відповідь дає input(\"…\"): на іншому полі вона буде інша.",
	int: "Відповідь input() — це текст. Зроби з неї число: int(input(\"…\")).",
	float: "Число з крапкою, тому зроби з відповіді таке число: float(input(\"…\")).",
	str: "Тут треба зробити з числа слова: str(…)."
};
/** What the program still has to use, as a message for the student, or null when it uses every idea of the level. */
var missingIdea = (level, program) => {
	const ideas = level.uses ?? [];
	if (ideas.length === 0) return null;
	const usage = usageOf(program);
	const missing = ideas.find((idea) => !uses(usage, idea));
	return missing === void 0 ? null : MISSING[missing];
};
/** What is wrong with the printed lines, or null when the program printed the line the level asks for. */
var missingPrint = (level, output) => {
	const want = level.prints;
	if (want === void 0 || output.some((line) => line.trim() === want)) return null;
	return `Програма мала надрукувати «${want}», а ${output.length === 0 ? "нічого не надрукувала" : `надрукувала «${output.at(-1) ?? ""}»`}.`;
};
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
/** Steps one `hero.move(n)` may ask for. */
var MAX_MOVE_STEPS = 100;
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
var KEYWORDS$1 = /* @__PURE__ */ new Set([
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
				kind: KEYWORDS$1.has(word) ? "keyword" : "name",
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
// src/core/python/interpreter.ts
/**
* Runs the tree of a program. Synchronous and pure apart from the host, so the browser and the server get the same
* run. Every statement and expression is a step; a program that takes too many stops, so an endless loop cannot
* hang a tab or the server.
*/
/** Steps of the interpreter in one run. A course program needs a few thousand. */
var MAX_PY_STEPS = 2e5;
/** Functions running inside each other. */
var MAX_PY_DEPTH = 100;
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
		if (KEYWORDS$1.has(lower)) return `Python розрізняє великі й малі літери: пиши «${lower}»`;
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
		if (last?.k === "expr" && last.expr.k === "name" && KEYWORDS$1.has(last.expr.id.toLowerCase())) throw new PyError(`Python розрізняє великі й малі літери: пиши «${last.expr.id.toLowerCase()}»`, token.line);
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
// src/core/read.ts
var isRecord$2 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
/** Scratch reads a text that is not a number as 0; a count is rounded. */
var numberOf$1 = (value) => {
	const n = Number(value);
	return Number.isFinite(n) ? n : 0;
};
var readProgram = (program) => {
	const blockAt = (id) => {
		if (typeof id !== "string" || !Object.hasOwn(program, id)) return null;
		const b = program[id];
		if (!isRecord$2(b) || typeof b.opcode !== "string") return null;
		return {
			opcode: b.opcode,
			next: b.next,
			inputs: isRecord$2(b.inputs) ? b.inputs : {},
			fields: isRecord$2(b.fields) ? b.fields : {},
			mutation: b.mutation,
			topLevel: b.topLevel
		};
	};
	const inputOf = (block, name) => {
		const input = block.inputs[name];
		return Array.isArray(input) ? input[1] : null;
	};
	const proccodeOf = (block) => block !== null && isRecord$2(block.mutation) && typeof block.mutation.proccode === "string" ? block.mutation.proccode : null;
	/** A list the mutation keeps as JSON text: the argument ids or names. */
	const listOf = (block, key) => {
		const text = block !== null && isRecord$2(block.mutation) ? block.mutation[key] : void 0;
		try {
			const list = typeof text === "string" ? JSON.parse(text) : [];
			return Array.isArray(list) ? list.map(String) : [];
		} catch {
			return [];
		}
	};
	/** A variable field `[name, id]`: the counter or a variable the student made. */
	const variableOf = (field) => {
		const [name, id] = Array.isArray(field) ? field : [];
		return id === "eb-counter" ? "counter" : { variable: String(name ?? "") };
	};
	/** The variable a «задати» or «змінити» sets: nothing for the counter. */
	const target = (block) => {
		const v = variableOf(block.fields.VARIABLE);
		return typeof v === "object" && "variable" in v ? { variable: v.variable } : {};
	};
	const seen = /* @__PURE__ */ new Set();
	const visit = (id) => {
		if (typeof id !== "string" || seen.has(id) || seen.size > 300) return null;
		seen.add(id);
		return blockAt(id);
	};
	const slot = (ref) => {
		const block = visit(ref);
		if (block === null) return null;
		const sensor = sensorOfOpcode(block.opcode);
		if (sensor !== void 0) return sensor;
		if (block.opcode === opcodeOf("itemIs")) return { itemIs: itemOfField(block.fields[ITEM_FIELD]) };
		const comparison = comparisonOfOpcode(block.opcode);
		if (comparison !== void 0) return {
			compare: comparison,
			of: [amount(inputOf(block, "OPERAND1")), amount(inputOf(block, "OPERAND2"))]
		};
		if (block.opcode === "operator_not") return { not: slot(inputOf(block, "OPERAND")) };
		const pair = () => [slot(inputOf(block, "OPERAND1")), slot(inputOf(block, "OPERAND2"))];
		if (block.opcode === "operator_and") return { and: pair() };
		if (block.opcode === "operator_or") return { or: pair() };
		return null;
	};
	const amount = (ref) => {
		if (Array.isArray(ref)) return ref[0] === 12 ? variableOf([ref[1], ref[2]]) : numberOf$1(ref[1]);
		const block = visit(ref);
		if (block === null) return 0;
		if (block.opcode === "data_variable") return variableOf(block.fields.VARIABLE);
		if (block.opcode === opcodeOf("stock")) return { stock: stockOfField(block.fields[ITEM_FIELD]) };
		if (block.opcode === "argument_reporter_string_number") {
			const field = block.fields.VALUE;
			return { param: String(Array.isArray(field) ? field[0] : "") };
		}
		const field = block.fields.NUM ?? block.fields.TEXT;
		return Array.isArray(field) ? numberOf$1(field[0]) : 0;
	};
	const stack = (first) => {
		const steps = [];
		for (let block = visit(first); block !== null; block = visit(block.next)) {
			const s = stepOf(block);
			if (s !== null) steps.push(s);
		}
		return steps;
	};
	const stepOf = (block) => {
		const action = actionOfOpcode(block.opcode);
		if (action !== void 0) return action;
		switch (block.opcode) {
			case "control_repeat": {
				const times = amount(inputOf(block, "TIMES"));
				return {
					repeat: typeof times === "number" ? Math.max(0, Math.round(times)) : times,
					body: stack(inputOf(block, "SUBSTACK"))
				};
			}
			case "control_forever": return { forever: stack(inputOf(block, "SUBSTACK")) };
			case "control_repeat_until": return {
				until: slot(inputOf(block, "CONDITION")),
				body: stack(inputOf(block, "SUBSTACK"))
			};
			case "control_if": return {
				if: slot(inputOf(block, "CONDITION")),
				then: stack(inputOf(block, "SUBSTACK"))
			};
			case "control_if_else": return {
				if: slot(inputOf(block, "CONDITION")),
				then: stack(inputOf(block, "SUBSTACK")),
				else: stack(inputOf(block, "SUBSTACK2"))
			};
			case SET_OPCODE: return {
				set: amount(inputOf(block, "VALUE")),
				...target(block)
			};
			case CHANGE_OPCODE: return {
				change: amount(inputOf(block, "VALUE")),
				...target(block)
			};
			case CALL_OPCODE: return {
				call: procedureTitle(proccodeOf(block) ?? ""),
				args: listOf(block, "argumentids").map((id) => amount(inputOf(block, id)))
			};
			default: return null;
		}
	};
	const tops = Object.keys(program).flatMap((id) => {
		const block = blockAt(id);
		return block !== null && block.topLevel === true ? [{
			id,
			block
		}] : [];
	});
	const scripts = tops.filter((t) => t.block.opcode === START_OPCODE).map((t) => {
		seen.add(t.id);
		return stack(t.block.next);
	});
	const definitions = [];
	for (const t of tops) {
		if (t.block.opcode !== "procedures_definition") continue;
		const prototype = blockAt(inputOf(t.block, "custom_block"));
		const proccode = proccodeOf(prototype);
		if (proccode === null || definitions.some((d) => d.proccode === proccode)) continue;
		seen.add(t.id);
		definitions.push({
			proccode,
			name: procedureTitle(proccode),
			params: listOf(prototype, "argumentnames"),
			body: stack(t.block.next)
		});
	}
	return {
		scripts,
		definitions: definitions.map(({ proccode: _, ...d }) => d)
	};
};
// src/core/python/convert.ts
/** Blocks programs as Python code, as a student would write them. */
var METHOD = new Map(PYTHON_METHODS.map((m) => [m.action ?? m.sensor, m.name]));
/** A Python name for the words of a block or a variable: letters, digits and `_`, not a digit first, not a keyword. */
var identifier = (name) => {
	const word = name.trim().replace(/[^\p{L}\p{N}_]+/gu, "_") || "_";
	const safe = /^\p{N}/u.test(word) ? `_${word}` : word;
	return KEYWORDS.has(safe) ? `${safe}_` : safe;
};
var KEYWORDS = new Set("False None True and as assert break class continue def del elif else for from global if import in is lambda not or pass return try while with yield hero".split(" "));
/** A condition. An empty slot is `False`, as Scratch reads it. */
var question = (q, uses) => {
	if (q === null) return "False";
	if (typeof q === "string") return `hero.${METHOD.get(q)}()`;
	if ("itemIs" in q) return `hero.${ITEM_METHOD}("${q.itemIs}")`;
	if ("compare" in q) return `${amount(q.of[0], uses)} ${q.compare === "=" ? "==" : q.compare} ${amount(q.of[1], uses)}`;
	if ("not" in q) return `not ${question(q.not, uses)}`;
	const [a, b] = "and" in q ? q.and : q.or;
	return `(${question(a, uses)} ${"and" in q ? "and" : "or"} ${question(b, uses)})`;
};
var newUses = () => ({
	read: /* @__PURE__ */ new Set(),
	set: /* @__PURE__ */ new Set()
});
/** The Python name of the variable a step sets: the counter when it names none. */
var variableName = (variable) => variable === void 0 ? COUNTER_NAME : identifier(variable);
/** A number slot: a number, a variable or a parameter. A variable read goes to `uses`. */
var amount = (value, uses) => {
	if (typeof value === "number") return String(value);
	if (value !== "counter" && "param" in value) return identifier(value.param);
	if (value !== "counter" && "stock" in value) return `hero.${STOCK_METHOD}("${value.stock}")`;
	const name = variableName(value === "counter" ? void 0 : value.variable);
	uses.read.add(name);
	return name;
};
/** The blocks of a program as Python lines. */
var lines = (steps, indent, procedure, uses) => {
	if (steps.length === 0) return [`${indent}pass`];
	const inner = `${indent}    `;
	return steps.flatMap((s) => {
		if (s === "call") return [`${indent}${procedure}()`];
		if (typeof s === "string") return [`${indent}hero.${METHOD.get(s)}()`];
		if ("call" in s) return [`${indent}${identifier(s.call)}(${s.args.map((a) => amount(a, uses)).join(", ")})`];
		if ("set" in s) {
			const name = variableName(s.variable);
			uses.set.add(name);
			return [`${indent}${name} = ${amount(s.set, uses)}`];
		}
		if ("change" in s) {
			const name = variableName(s.variable);
			uses.read.add(name);
			uses.set.add(name);
			return [`${indent}${name} += ${amount(s.change, uses)}`];
		}
		if ("repeat" in s) return [`${indent}for _ in range(${amount(s.repeat, uses)}):`, ...lines(s.body, inner, procedure, uses)];
		if ("forever" in s) return [`${indent}while True:`, ...lines(s.forever, inner, procedure, uses)];
		if ("until" in s) return [`${indent}while not ${question(s.until, uses)}:`, ...lines(s.body, inner, procedure, uses)];
		const branch = [`${indent}if ${question(s.if, uses)}:`, ...lines(s.then, inner, procedure, uses)];
		return s.else === void 0 ? branch : [
			...branch,
			`${indent}else:`,
			...lines(s.else, inner, procedure, uses)
		];
	});
};
/**
* A function: its `def` line, `global` for the variables it sets, and its body. On a level with the counter a function
* says `global` for it always, as the course writes it.
*/
var functionLines = (level, name, params, body, procedure, uses) => {
	const own = newUses();
	const code = lines(body, "    ", procedure, own);
	for (const v of own.read) uses.read.add(v);
	for (const v of own.set) uses.set.add(v);
	const globals = /* @__PURE__ */ new Set([...level.blocks.includes("counter") ? [COUNTER_NAME] : [], ...own.set]);
	return [
		`def ${identifier(name)}(${params.map(identifier).join(", ")}):`,
		...[...globals].map((g) => `    global ${g}`),
		...code
	];
};
/** `= 0` for each variable the program reads, the counter first. */
var startLines = (uses) => [...uses.read].sort((a, b) => Number(b === COUNTER_NAME) - Number(a === COUNTER_NAME)).map((v) => `${v} = 0`);
/**
* The program in Python, and how many lines it has that the blocks do not (the start values of the variables). The
* code plays as the blocks do: `parity.test.ts` checks it on every level.
*/
var toPython = (level, steps, definition) => {
	const procedure = identifier(definition?.name ?? procedureName(level));
	const uses = newUses();
	const main = lines(steps, "", procedure, uses);
	const def = definition === void 0 ? [] : functionLines(level, definition.name ?? procedureName(level), definition.params ?? [], definition.body, procedure, uses);
	const start = startLines(uses);
	return {
		source: [
			...start,
			...def,
			...main
		].join("\n"),
		extra: start.length
	};
};
/** The solution of a library level in Python. Empty for an unknown level. */
var solutionSource = (level) => {
	const steps = solutions[level.id];
	return steps === void 0 ? "" : toPython(level, steps, definitions[level.id]).source;
};
/**
* A program of the blocks editor in Python, for the view under the blocks. It writes the code as `toPython` does;
* an empty condition is `False`, as in Scratch. Python has no scripts that run side by side, so only the first
* «коли прапорець натиснуто» script is shown, with a note about the others.
*/
var programSource = (level, program) => {
	const { scripts, definitions } = readProgram(program);
	const book = bookSignatures(level);
	const header = book.length === 0 ? [] : [`# Книга команд: ${book.join(", ")}`, ""];
	const procedure = identifier(procedureName(level));
	const uses = newUses();
	const defs = definitions.flatMap((d) => [...functionLines(level, d.name, d.params, d.body, procedure, uses), ""]);
	const [first, ...others] = scripts;
	const main = first === void 0 ? ["# Немає блока «коли прапорець натиснуто»: програма не почнеться."] : first.length === 0 ? ["# Додай блоки під «коли прапорець натиснуто»."] : lines(first, "", procedure, uses);
	const note = others.length === 0 ? [] : ["", `# Ще скриптів «коли прапорець натиснуто»: ${others.length}. У Python програма одна, тут лише перший.`];
	return [
		...header,
		...startLines(uses),
		...defs,
		...main,
		...note
	].join("\n");
};
/** The definitions of the pages of «Книга команд» (`level.library`), each once, as `readProgram` reads them. */
var libraryDefinitions = (level) => {
	const seen = /* @__PURE__ */ new Set();
	return (level.library ?? []).flatMap((page) => readProgram(page).definitions.slice(0, 1)).filter((d) => !seen.has(d.name) && (seen.add(d.name), true));
};
/** The functions of «Книга команд» as Python calls them: «пройти(кроки)». */
var bookSignatures = (level) => libraryDefinitions(level).map((d) => `${identifier(d.name)}(${d.params.map(identifier).join(", ")})`);
/**
* «Книга команд» in Python: the start values of the variables its functions use, and a `def` for each page. A Python
* program runs after this code, so it calls them as built-in functions, and its own `def` of a name takes their place.
*/
var librarySource = (level) => {
	const pages = libraryDefinitions(level);
	const uses = newUses();
	const procedure = identifier(procedureName(level));
	const defs = pages.flatMap((d) => functionLines(level, d.name, d.params, d.body, procedure, uses));
	return {
		source: [...startLines(uses), ...defs].join("\n"),
		names: pages.map((d) => identifier(d.name))
	};
};
// src/core/python/size.ts
/**
* The size of a Python program for the stars of a level, counted like the blocks of the same program in Scratch:
* a statement is one block, and so are a call, a variable read, `and`, `or`, `not` and an operator in an
* expression. Numbers and texts are free, as the number fields of blocks are. `while not …:` counts as one
* «повторити до», and `range(…)` in a `for` as part of «повторити».
*/
var programSize = (body) => body.reduce((n, s) => n + statementSize(s), 0);
var statementSize = (s) => {
	switch (s.k) {
		case "expr": return s.expr.k === "call" ? callArgsSize(s.expr) + 1 : 1 + exprSize(s.expr);
		case "assign":
		case "augassign": return 1 + targetSize(s.target) + exprSize(s.value);
		case "if": return 1 + exprSize(s.test) + programSize(s.body) + programSize(s.orelse);
		case "while": return 1 + exprSize(s.test.k === "unary" && s.test.op === "not" ? s.test.arg : s.test) + programSize(s.body);
		case "for": return 1 + iterableSize(s.iter) + programSize(s.body);
		case "def": return 1 + programSize(s.body);
		case "return": return 1 + (s.value === null ? 0 : exprSize(s.value));
		case "global":
		case "pass": return 0;
		case "break":
		case "continue": return 1;
	}
};
var targetSize = (t) => t.k === "name" ? 0 : exprSize(t.object) + exprSize(t.index);
var isRange = (e) => e.k === "call" && e.fn.k === "name" && e.fn.id === "range";
var iterableSize = (e) => isRange(e) ? callArgsSize(e) : exprSize(e);
var callArgsSize = (e) => e.args.reduce((n, a) => n + exprSize(a), e.fn.k === "attribute" ? exprSize(e.fn.object) - 1 : 0);
var exprSize = (e) => {
	switch (e.k) {
		case "number":
		case "string":
		case "constant": return 0;
		case "name": return 1;
		case "list": return 1 + e.items.reduce((n, x) => n + exprSize(x), 0);
		case "attribute": return exprSize(e.object);
		case "index": return 1 + exprSize(e.object) + exprSize(e.index);
		case "call": return 1 + callArgsSize(e);
		case "unary": return (e.op === "-" && e.arg.k === "number" ? 0 : 1) + exprSize(e.arg);
		case "binary":
		case "bool": return 1 + exprSize(e.left) + exprSize(e.right);
		case "compare": return e.ops.length + e.operands.reduce((n, x) => n + exprSize(x), 0);
	}
};
// src/core/python/judge.ts
/**
* Runs a Python program on a level and grades it, as `judgeProgram` does for blocks. Pure and synchronous:
* the browser plays the frames, and the server runs the same text again and trusts only its own result.
*/
/** Lines of `print` kept for the student. */
var MAX_OUTPUT_LINES = 200;
/** A tree of code with every line set to 0. */
var onLine0 = (node) => {
	if (Array.isArray(node)) return node.map(onLine0);
	if (typeof node !== "object" || node === null || node instanceof Set) return node;
	return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, k === "line" ? 0 : onLine0(v)]));
};
/** Runs a Python program on one field: the map of `level` only, without its other `fields`. */
var judgePythonField = (level, source) => runAlone(pythonRun(level, source, soloStage(level)));
/**
* The run of a Python program on a stage: alone on a level, or one worker of a crew. It gives the turn away after
* each action (`ProgramSteps`).
*/
function* pythonRun(level, source, stage) {
	const { session } = stage;
	let program;
	try {
		program = parse(source);
	} catch (error) {
		if (!(error instanceof PyError)) throw error;
		return resultOf(level, {
			...session,
			reason: "badProgram"
		}, 0, {
			detail: error.message,
			line: error.line
		});
	}
	const size = programSize(program);
	if (program.length === 0) return resultOf(level, {
		...session,
		reason: "noStart"
	}, 0);
	const library = librarySource(level);
	const own = new Set(program.flatMap((s) => s.k === "def" ? [s.name] : []));
	const fromBook = new Set(library.names.filter((n) => !own.has(n)));
	const libraryBody = library.source === "" ? [] : onLine0(parse(library.source));
	const output = [];
	const answers = level.inputs ?? [];
	let asked = 0;
	let boxes = [];
	const keepBoxes = level.language === "python" || level.blocks.includes("variables");
	const calls = /* @__PURE__ */ new Set();
	const bookCalls = /* @__PURE__ */ new Set();
	const counted = level.blocks.includes("counter");
	const printsAtEnd = level.prints !== void 0 || (level.uses ?? []).includes("print");
	const host = {
		act: (action, line, globals) => {
			const counter = counted ? { counter: str(globals.get("лічильник") ?? 0) } : {};
			if (!stage.act(action, {
				blockId: null,
				line,
				...keepBoxes ? { boxes: boxesOf(globals) } : {},
				...counter
			})) return;
			if (printsAtEnd && session.reason === null) return;
			throw new Halt(false);
		},
		sense: (sensor) => heroSense(session, sensor),
		count: (kind) => heroCount(session, kind),
		allows: (method) => level.blocks.includes(method.block),
		print: (text) => {
			if (output.length < 200) output.push(text);
		},
		stopped: (globals) => {
			if (keepBoxes) boxes = boxesOf(globals);
		},
		called: (name, args) => {
			calls.add(`${name}(${args.map((a) => str(a)).join(", ")})`);
			if (fromBook.has(name)) bookCalls.add(name);
		},
		input: (prompt, line) => {
			const answer = answers[asked];
			if (answer === void 0) {
				const tail = answers.length === 0 ? "на цьому рівні ніхто не відповідає на input()" : `на цьому полі є лише ${answers.length} ${answers.length === 1 ? "відповідь" : "відповіді"}`;
				throw new PyError(`input(${prompt === "" ? "" : repr(prompt)}) питає, але ${tail}`, line);
			}
			asked += 1;
			return answer;
		}
	};
	const printed = () => ({
		...output.length === 0 ? {} : { output },
		...boxes.length === 0 ? {} : { boxes },
		...calls.size === 0 ? {} : { calls: [...calls] },
		...bookCalls.size === 0 ? {} : { bookCalls: [...bookCalls] }
	});
	try {
		yield* execute([...libraryBody, ...program], host);
	} catch (error) {
		if (error instanceof Halt) {
			if (!session.done) session.reason = "tooLong";
		} else if (error instanceof PyError) return resultOf(level, {
			...session,
			reason: "badProgram"
		}, size, {
			detail: error.message,
			line: error.line,
			...printed()
		});
		else throw error;
	}
	const missing = session.reason === null && allGoalsMet(level, session.world) ? missingIdea(level, program) ?? missingPrint(level, output) : null;
	if (missing !== null) return resultOf(level, {
		...session,
		reason: "badProgram"
	}, size, {
		detail: missing,
		...printed()
	});
	return resultOf(level, session, size, printed());
}
/** Runs a Python program on every field of the level: one result for each field, in order. */
var judgePythonFields = (level, source) => levelFields(level).map((field) => judgePythonField(field, source));
/** Grades a Python program: it passes only when it passes every field of the level (see `combineFields`). */
var judgePython = (level, source) => combineFields(judgePythonFields(level, source));
// src/core/broken.ts
/** The blocks a «Зламаний робот» level opens with, or null for a level without a broken program. */
var brokenProgram = (level) => level.broken === void 0 ? null : buildProgram(level.broken.steps, level.broken.definition);
/** The broken program of a level as Python code, or null for a level without one. */
var brokenSource = (level) => level.broken === void 0 ? null : toPython(level, level.broken.steps, level.broken.definition).source;
// src/core/pieces.ts
/**
* «Продовжити звідси»: a run that ended before the goals lets the student go on from where the hero stopped, with a
* new piece of program, instead of starting over. The pieces are never run apart. Each run joins all the pieces into
* one program (`joinPrograms`, `joinSources`) and judges it from the start, and the screen plays only the frames
* after the earlier pieces (`continuedResult`). So the result is always the result of one program, and the server
* checks the same program the browser sent.
*
* This works because the judge is deterministic: a piece that ran to its end (`goalsNotMet`) gives the same frames as
* the start of any program that goes on after it.
*/
/** Pieces in one try of a level. A student who needs more should start over and write a loop. */
var MAX_PIECES = 8;
/** Most stars when the program was written in more than one piece: three stars ask for one program. */
var PIECES_STAR_CAP = 2;
/** Palette blocks a piece cannot carry over: a custom block or the counter of an earlier piece. */
var KEPT_STATE = /* @__PURE__ */ new Set([
	"procedure",
	"counter",
	"variables",
	"myBlocks"
]);
/**
* Can the student go on from where this run stopped? Only when the program simply ended before the goals: after a
* crash, a trap, the steps or hearts running out, or a run too long, the student starts over, so that obstacles keep
* their meaning. A level with several fields needs one program for every field, and a «Зламаний робот» level is about
* fixing the program it gives. In blocks, a level with a custom block or the counter keeps one program too.
*/
var canContinue = (level, result, language, pieces) => result.reason === "goalsNotMet" && pieces < 8 && levelFields(level).length === 1 && level.broken === void 0 && (language === "python" || !level.blocks.some((b) => KEPT_STATE.has(b)));
/** The stars of a program written in `pieces` pieces. The first chapter (`large`) keeps its stars: there finishing matters most. */
var piecesStars = (stars, pieces, large) => pieces > 1 && !large && stars > 2 ? 2 : stars;
var isRecord$1 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
/** The block ids an input points to: `[1, id]`, `[2, id]` or `[3, id, shadowId]`. */
var inputIds = (input) => Array.isArray(input) ? input.slice(1).filter((v) => typeof v === "string") : [];
/** The ids of every block in the script under the hat: the stack, its branches and the blocks in its slots. */
var scriptIds = (program, hat) => {
	const seen = /* @__PURE__ */ new Set();
	const visit = (id) => {
		if (typeof id !== "string" || seen.has(id) || !Object.hasOwn(program, id)) return;
		const block = program[id];
		if (!isRecord$1(block)) return;
		seen.add(id);
		visit(block.next);
		if (isRecord$1(block.inputs)) for (const input of Object.values(block.inputs)) for (const ref of inputIds(input)) visit(ref);
	};
	visit(hat);
	return [...seen];
};
/** The top-level start hats of a program: each starts a script. */
var startHats = (program) => Object.entries(program).filter(([, b]) => isRecord$1(b) && b.opcode === "event_whenflagclicked" && b.topLevel === true).map(([id]) => id);
/** How many scripts a program has: one for each top-level start hat. */
var scriptCount = (program) => startHats(program).length;
/** The only top-level start hat of a piece, or null when it has none or more than one. */
var startHat = (program) => {
	const hats = startHats(program);
	return hats.length === 1 ? hats[0] ?? null : null;
};
/** Can this piece be joined: exactly one script, under one start hat. Two scripts would run side by side. */
var isPiece = (program) => startHat(program) !== null;
/** The id a block of piece `n` has in the joined program. */
var joinedId = (n, id) => `p${n}-${id}`;
/** A copy of the block with its ids renamed for the joined program. */
var renamed = (block, rename) => ({
	...block,
	next: rename(block.next),
	parent: rename(block.parent),
	...isRecord$1(block.inputs) ? { inputs: Object.fromEntries(Object.entries(block.inputs).map(([name, input]) => [name, Array.isArray(input) ? input.map((v, i) => i === 0 ? v : rename(v)) : input])) } : {}
});
/**
* One program from the pieces, in order: the script of the first piece, then the blocks under the hat of each next
* piece, joined to the end of the stack. Blocks outside the script do nothing in a run and are left out. Null when a
* piece is not one script (`isPiece`).
*/
var joinPrograms = (pieces) => {
	const joined = {};
	let tail = null;
	for (const [n, piece] of pieces.entries()) {
		const hat = startHat(piece);
		if (hat === null) return null;
		const ids = scriptIds(piece, hat);
		const own = new Set(ids);
		const rename = (id) => n > 0 && id === hat ? null : typeof id === "string" && own.has(id) ? joinedId(n, id) : id;
		for (const id of ids) {
			if (n > 0 && id === hat) continue;
			joined[joinedId(n, id)] = renamed(piece[id], rename);
		}
		const hatBlock = piece[hat];
		const first = n === 0 ? joinedId(0, hat) : typeof hatBlock.next === "string" ? joinedId(n, hatBlock.next) : null;
		if (first === null) continue;
		if (tail !== null) {
			joined[tail] = {
				...joined[tail],
				next: first
			};
			joined[first] = {
				...joined[first],
				parent: tail
			};
		}
		let end = first;
		for (let next = joined[end]?.next; typeof next === "string" && joined[next] !== void 0; next = joined[next]?.next) end = next;
		tail = end;
	}
	return joined;
};
/** The id in the editor of a block of the joined program, when it is a block of piece `n`; null for another piece. */
var pieceBlockId = (blockId, n) => {
	const prefix = joinedId(n, "");
	return blockId !== null && blockId.startsWith(prefix) ? blockId.slice(prefix.length) : null;
};
/** One Python program from the pieces, in order. Each piece starts on a new line. */
var joinSources = (pieces) => pieces.map((p) => p.endsWith("\n") ? p : `${p}\n`).join("");
/** Lines of the earlier pieces: a line of the new piece is this many lines down in the joined program. */
var linesBefore = (pieces) => joinSources(pieces).split("\n").length - 1;
/**
* The run of the joined program as the screen plays it: only the frames after the earlier pieces, which the student
* has seen already. `done` is the number of frames of the earlier pieces. The grade is the grade of the whole program.
*/
var continuedResult = (result, done) => done <= 0 || done > result.frames.length ? result : {
	...result,
	frames: result.frames.slice(done)
};
// src/core/tiled.ts
/**
* A map drawn in Tiled (https://www.mapeditor.org/) as a level: its tile layers become `scene.tilemap`, a layer of
* the cells the hero can walk becomes the `map`, and point objects become the start, the goal, the items and the
* pictures of the scene. `scripts/tiled-to-level.ts` runs it on a `.tmj` file. See «Карта з Tiled» in the README.
*/
/** The size of a tile in pixels: Tiled maps for the field use 16 × 16 tiles, like the field's cells. */
var TILED_TILE = 16;
/** Names of the layer of walkable cells. A layer with the property `role` set to `walk` is one too. */
var WALK_NAMES = /* @__PURE__ */ new Set(["walk", "прохідність"]);
/** Tiled keeps flips and rotation in the top bits of a tile number; the field does not flip tiles. */
var FLIP_BITS = 0xf0000000;
var DEFAULT_BLOCKS = [
	"move",
	"turnLeft",
	"turnRight",
	"repeat"
];
var DIRECTIONS = [
	"up",
	"right",
	"down",
	"left"
];
var KINDS = [
	"ground",
	"objects",
	"above"
];
var isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var listOf = (value) => Array.isArray(value) ? value : [];
var numberOf = (value) => typeof value === "number" && Number.isFinite(value) ? value : void 0;
var textOf = (value) => typeof value === "string" ? value : void 0;
/** The custom properties of a Tiled map, layer or object, by name. */
var propertiesOf = (item) => new Map(listOf(item.properties).filter(isRecord).flatMap((p) => typeof p.name === "string" ? [[p.name, p.value]] : []));
/** Tile layers and object groups in drawing order; the layers of a group come in its place. */
var flatLayers = (layers) => layers.filter(isRecord).flatMap((l) => l.type === "group" ? flatLayers(listOf(l.layers)) : [l]);
var isWalkLayer = (layer) => WALK_NAMES.has(String(layer.name ?? "").toLowerCase()) || propertiesOf(layer).get("role") === "walk";
/** How a tile layer is drawn: its `kind` property, or its name (`objects`, `above`), or ground. */
var kindOf = (layer) => {
	const named = propertiesOf(layer).get("kind") ?? layer.name;
	return KINDS.find((k) => k === named) ?? "ground";
};
/** The cell a point object stands in. */
var cellOf = (object) => ({
	x: Math.floor((numberOf(object.x) ?? 0) / 16),
	y: Math.floor((numberOf(object.y) ?? 0) / 16)
});
/** A picture of the scene from a point object with the property `sprite`: frame, clip, flip and layer are optional. */
var spriteOf = (object, asset) => {
	const props = propertiesOf(object);
	const frame = numberOf(props.get("frame"));
	const clip = textOf(props.get("clip"));
	const layer = props.get("layer");
	return {
		asset,
		...cellOf(object),
		...frame === void 0 ? {} : { frame },
		...clip === void 0 ? {} : { clip },
		...props.get("flip") === true ? { flip: true } : {},
		...layer === "ground" || layer === "object" ? { layer } : {}
	};
};
/** The text fields of the level from the map's properties `id`, `title`, `task` (lines), `blocks` and `goals` (lists). */
var levelFields$1 = (props, hasFinish, hasItems) => {
	const list = (name) => textOf(props.get(name))?.split(",").map((s) => s.trim()).filter((s) => s !== "");
	const goals = (list("goals") ?? [...hasFinish ? ["finish"] : [], ...hasItems ? ["crystals"] : []]).map((type) => ({ type }));
	return {
		id: textOf(props.get("id")) ?? "tiled",
		title: textOf(props.get("title")) ?? "Карта з Tiled",
		task: textOf(props.get("task"))?.split("\n") ?? ["Дійди до вказівника."],
		blocks: list("blocks") ?? DEFAULT_BLOCKS,
		goals
	};
};
/** Reads a Tiled map (the JSON of a `.tmj` file) as a level. */
var levelFromTiled = (json, options) => {
	const issues = [];
	const error = (text) => issues.push({
		level: "error",
		text
	});
	const warning = (text) => issues.push({
		level: "warning",
		text
	});
	const failed = () => ({
		level: null,
		issues
	});
	if (!isRecord(json)) return error("Це не карта Tiled: очікую JSON-об'єкт з файлу .tmj"), failed();
	const width = numberOf(json.width) ?? 0;
	const height = numberOf(json.height) ?? 0;
	if (json.infinite === true) error("Нескінченна карта не підходить: вимкни Infinite у властивостях карти");
	if (json.orientation !== void 0 && json.orientation !== "orthogonal") error("Карта має бути прямокутною (Orthogonal)");
	if (json.tilewidth !== 16 || json.tileheight !== 16) error(`Плитки карти мають бути 16×16 пікселів`);
	if (!(Number.isInteger(width) && Number.isInteger(height) && width >= 1 && height >= 1)) error("Розмір карти має бути цілим і не меншим за 1");
	const tilesets = listOf(json.tilesets).filter(isRecord);
	const tileset = tilesets[0];
	if (tileset === void 0 || tilesets.length > 1) error("Карта має брати плитки з одного тайлсету");
	const source = tileset === void 0 ? "" : textOf(tileset.source) ?? textOf(tileset.image) ?? textOf(tileset.name) ?? "";
	const asset = tileset === void 0 ? null : options.tileset(source);
	if (tileset !== void 0 && asset === null) error(`Тайлсет «${source}» не з паків: візьми тайлсет пака, наприклад sunnyside-16px.tsx`);
	if (issues.some((i) => i.level === "error")) return failed();
	const firstgid = numberOf(tileset?.firstgid) ?? 1;
	const cells = width * height;
	const layers = flatLayers(listOf(json.layers)).filter((l) => l.visible !== false);
	const walk = layers.filter((l) => l.type === "tilelayer" && isWalkLayer(l));
	if (walk.length === 0) error("Немає шару «walk» (або «прохідність»): намалюй на ньому клітинки, якими ходить герой");
	let flipped = 0;
	const tileNumbers = (layer) => {
		const data = listOf(layer.data).map((v) => numberOf(v) ?? 0);
		if (data.length !== cells) error(`Шар «${String(layer.name)}» має ${data.length} плиток, а карта ${width}×${height}`);
		return data.map((gid) => {
			if ((gid & FLIP_BITS) !== 0) flipped++;
			const plain = gid & 0xfffffff;
			return plain === 0 ? 0 : plain - firstgid + 1;
		});
	};
	const rows = Array.from({ length: height }, () => Array.from({ length: width }, () => "#"));
	for (const layer of walk) tileNumbers(layer).forEach((t, i) => t > 0 && (rows[Math.floor(i / width)][i % width] = "."));
	const tileLayers = layers.filter((l) => l.type === "tilelayer" && !isWalkLayer(l)).map((l) => {
		const when = textOf(propertiesOf(l).get("upgrade"));
		return {
			name: String(l.name ?? ""),
			kind: kindOf(l),
			data: tileNumbers(l),
			...when === void 0 ? {} : { when }
		};
	});
	if (flipped > 0) warning(`Перевернутих плиток: ${flipped}. Поле не перевертає плитки, тож вони стоять як у тайлсеті`);
	let dir;
	let starts = 0;
	let finishes = 0;
	let items = 0;
	const sprites = [];
	const mark = (object, tile, what) => {
		const { x, y } = cellOf(object);
		const row = rows[y];
		if (row === void 0 || x < 0 || x >= width) return error(`${what} поза картою (${x}, ${y})`);
		if (row[x] !== ".") return error(`${what} на ${x}, ${y} стоїть не на клітинці шару walk`);
		row[x] = tile;
	};
	for (const object of layers.filter((l) => l.type === "objectgroup").flatMap((l) => listOf(l.objects).filter(isRecord))) {
		const role = String(object.type ?? object.class ?? object.name ?? "").toLowerCase();
		const sprite = textOf(propertiesOf(object).get("sprite"));
		if (role === "start") {
			starts++;
			mark(object, "S", "Старт");
			const d = propertiesOf(object).get("dir");
			dir = DIRECTIONS.find((v) => v === d) ?? dir;
		} else if (role === "finish") {
			finishes++;
			mark(object, "F", "Мета");
		} else if (role === "item") {
			items++;
			mark(object, "c", "Предмет");
		} else if (sprite !== void 0) sprites.push(spriteOf(object, sprite));
		else warning(`Об'єкт «${String(object.name ?? "")}» без ролі (start, finish, item) і без властивості sprite: пропускаю`);
	}
	if (starts !== 1) error(`На карті має бути один об'єкт start, а є ${starts}`);
	if (issues.some((i) => i.level === "error")) return failed();
	const level = {
		...levelFields$1(propertiesOf(json), finishes > 0, items > 0),
		map: rows.map((r) => r.join("")),
		...dir === void 0 ? {} : { dir },
		scene: {
			tilemap: {
				tileset: asset,
				width,
				height,
				layers: tileLayers
			},
			...sprites.length === 0 ? {} : { sprites }
		}
	};
	return {
		level,
		issues: [...issues, ...checkLevel(level)]
	};
};
// src/core/sunnyside.ts
/**
* Pieces of the Sunnyside World tileset (`sunnyside:tileset/16px`, 64 columns) for maps built in code, and the corner
* brush that Tiled's terrain sets use (`tiled/sunnyside-16px.tsx`), so code and Tiled draw the same edges.
*/
var SUNNYSIDE_TILESET = "sunnyside:tileset/16px";
var COLUMNS = 64;
/** The tile number of a tileset cell, counted from 1 as tile layers count them. */
var sunnysideTile = (col, row) => row * COLUMNS + col + 1;
/**
* The autotiles of the Sunnyside GameMaker project: entry i is the tile (cell index) whose EMPTY corners are the bits
* of i, top-left 1, top-right 2, bottom-left 4, bottom-right 8. 0 is no tile.
*/
var SUNNYSIDE_TERRAIN = {
	path: [
		449,
		450,
		451,
		452,
		453,
		454,
		455,
		456,
		513,
		514,
		515,
		516,
		517,
		518,
		519,
		0
	],
	soil: [
		460,
		461,
		462,
		463,
		464,
		465,
		466,
		467,
		524,
		525,
		526,
		527,
		528,
		529,
		530,
		0
	],
	water: [
		470,
		471,
		472,
		473,
		474,
		475,
		476,
		477,
		534,
		535,
		536,
		537,
		538,
		539,
		540,
		0
	]
};
/** The plain grass and its variants with a few blades and spots. */
var GRASS = sunnysideTile(2, 1);
var GRASS_VARIANTS = [
	sunnysideTile(1, 2),
	sunnysideTile(2, 2),
	sunnysideTile(3, 2),
	sunnysideTile(5, 2)
];
/** Small things on the grass that stand like objects: bushes, a rock, a stump. */
var SHRUBS = [
	sunnysideTile(28, 2),
	sunnysideTile(29, 2),
	sunnysideTile(30, 2),
	sunnysideTile(28, 4),
	sunnysideTile(31, 4),
	sunnysideTile(31, 5)
];
/** Flowers that lie flat. */
var FLOWERS = [
	sunnysideTile(31, 1),
	sunnysideTile(31, 2),
	sunnysideTile(31, 3)
];
/** A building of 3 × 4 tiles: its top-left tileset cell. The door is in the middle of the bottom row. */
var FARMHOUSE = {
	col: 32,
	row: 34
};
var HEN_HOUSE = {
	col: 32,
	row: 18
};
/**
* The tiles of a terrain over a map of `width × height` cells whose top-left is level cell (x, y): every corner of
* every given cell is filled, and each tile shows the edges of its four corners, as Tiled's terrain brush paints them.
* 0 where no corner is filled.
*/
var terrainTiles = (terrain, cells, area) => {
	const filled = /* @__PURE__ */ new Set();
	for (const { x, y } of cells) for (const [dx, dy] of [
		[0, 0],
		[1, 0],
		[0, 1],
		[1, 1]
	]) filled.add(`${x + dx},${y + dy}`);
	const tiles = SUNNYSIDE_TERRAIN[terrain];
	const out = [];
	for (let j = 0; j < area.height; j++) for (let i = 0; i < area.width; i++) {
		const x = area.x + i;
		const y = area.y + j;
		const cell = tiles[[
			`${x},${y}`,
			`${x + 1},${y}`,
			`${x},${y + 1}`,
			`${x + 1},${y + 1}`
		].reduce((mask, key, bit) => filled.has(key) ? mask : mask | 1 << bit, 0)] ?? 0;
		out.push(cell === 0 ? 0 : cell + 1);
	}
	return out;
};
/** An empty layer for a map. */
var emptyLayer = (map) => Array.from({ length: map.width * map.height }, () => 0);
// src/core/assets.ts
var isDirectional = (frames) => !Array.isArray(frames);
/** The frames a clip plays facing `direction`, and whether to flip them. Empty when the clip has no such direction. */
var clipFrames = (clip, direction = "down") => {
	const { frames } = clip;
	if (!isDirectional(frames)) return {
		frames,
		flip: false
	};
	const own = frames[direction];
	if (own !== void 0) return {
		frames: own,
		flip: false
	};
	const mirrored = clip.mirror?.[direction];
	const other = mirrored === void 0 ? void 0 : frames[mirrored];
	return other === void 0 ? {
		frames: [],
		flip: false
	} : {
		frames: other,
		flip: true
	};
};
/** Where frame `index` of the sprite's grid (or the clip's own picture) is. */
var frameRect = (sprite, index, clip, flip = false) => {
	const file = clip?.file ?? sprite.file;
	const size = clip?.size ?? sprite.size;
	const [w, h] = clip?.frame ?? sprite.frame ?? size;
	const columns = Math.max(1, Math.floor(size[0] / w));
	return {
		file,
		sx: index % columns * w,
		sy: Math.floor(index / columns) * h,
		w,
		h,
		flip
	};
};
/** Which of `count` frames shows `ms` milliseconds into a clip: looping, or holding the last frame. */
var frameIndexAt = (count, fps, loop, ms) => {
	if (count <= 0) return 0;
	const step = Math.floor(Math.max(0, ms) * fps / 1e3);
	return loop ? step % count : Math.min(step, count - 1);
};
/** The frame to draw `ms` milliseconds into a clip, or null when the sprite has no such clip or direction. */
var frameAt = (sprite, clipName, direction, ms) => {
	const clip = sprite.clips?.[clipName];
	if (clip === void 0) return null;
	const { frames, flip } = clipFrames(clip, direction);
	const index = frames[frameIndexAt(frames.length, clip.fps, clip.loop, ms)];
	return index === void 0 ? null : frameRect(sprite, index, clip, flip);
};
/** How long a clip plays once, in milliseconds. */
var clipDuration = (clip, direction = "down") => clipFrames(clip, direction).frames.length * 1e3 / clip.fps;
/** Every frame index a clip uses, over all directions. */
var clipIndices = (clip) => isDirectional(clip.frames) ? Object.values(clip.frames).flatMap((f) => f ?? []) : clip.frames;
/** Mistakes in a manifest that would draw the wrong part of a picture or nothing. Picture sizes are checked by the caller. */
var packProblems = (pack) => {
	const problems = [];
	const ids = /* @__PURE__ */ new Set();
	for (const sprite of pack.sprites) {
		if (ids.has(sprite.id)) problems.push(`${sprite.id}: the id is used twice`);
		ids.add(sprite.id);
	}
	for (const sprite of pack.sprites) {
		if (sprite.portrait !== void 0 && !ids.has(sprite.portrait)) problems.push(`${sprite.id}: no portrait ${sprite.portrait}`);
		for (const [name, clip] of Object.entries(sprite.clips ?? {})) {
			const size = clip.size ?? sprite.size;
			const [w, h] = clip.frame ?? sprite.frame ?? size;
			const cells = Math.floor(size[0] / w) * Math.floor(size[1] / h);
			if (clip.fps <= 0) problems.push(`${sprite.id} ${name}: fps must be positive`);
			const indices = clipIndices(clip);
			if (indices.length === 0) problems.push(`${sprite.id} ${name}: no frames`);
			for (const i of indices) if (!Number.isInteger(i) || i < 0 || i >= cells) problems.push(`${sprite.id} ${name}: frame ${i} is outside the ${cells} cells`);
		}
	}
	return problems;
};
/** The pack and the sprite of an asset reference `"<pack>:<sprite id>"`, or null when it is not one. */
var parseAssetRef = (ref) => {
	const at = ref.indexOf(":");
	if (at <= 0 || at === ref.length - 1) return null;
	return {
		pack: ref.slice(0, at),
		id: ref.slice(at + 1)
	};
};
var assetRef = (pack, id) => `${pack}:${id}`;
/** Every asset reference of a level: its sprites, the looks of its items, goal, villagers and enemies. */
var assetRefsOf = (level) => {
	const scene = level.scene ?? {};
	const refs = [
		...(scene.sprites ?? []).map((s) => s.asset),
		...(scene.npcs ?? []).map((n) => n.look),
		...(level.enemies ?? []).map((e) => e.look),
		scene.itemLook,
		scene.finishLook,
		...[scene.terrain?.base, ...Object.values(scene.terrain?.kinds ?? {})].map((ref) => ref === void 0 || !ref.includes("#") ? void 0 : ref.slice(0, ref.lastIndexOf("#")))
	];
	return [...new Set(refs.filter((r) => r !== void 0))];
};
/** The packs a level needs. */
var packsOf = (level) => [...new Set(assetRefsOf(level).flatMap((ref) => parseAssetRef(ref)?.pack ?? []))];
/** Clips a figure plays when nothing else is asked, best first. */
var IDLE_CLIPS = [
	"idle",
	"play",
	"walk",
	"grow"
];
/**
* The clip a sprite plays standing on the field: its `idle` (or the like) or the first one that loops; null when it
* has none. A clip played once (a gold bag that appears in a flash) is not how the thing stands.
*/
var restClip = (sprite) => {
	const clips = sprite.clips ?? {};
	const names = Object.keys(clips);
	return IDLE_CLIPS.find((n) => names.includes(n)) ?? names.find((n) => clips[n]?.loop !== false) ?? null;
};
/** The clip of a walking figure: `walk` or `run`, else what it plays at rest. */
var walkClip = (sprite) => sprite.clips?.walk !== void 0 ? "walk" : sprite.clips?.run !== void 0 ? "run" : restClip(sprite);
/**
* One still frame that shows what the sprite is, for an icon: the `icon` clip of a crop, the ripe last stage of a
* growing crop, the first frame of the rest clip facing down, or the whole picture.
*/
var iconFrame = (sprite) => {
	const clips = sprite.clips ?? {};
	const icon = clips.icon;
	if (icon !== void 0) {
		const { frames, flip } = clipFrames(icon);
		if (frames[0] !== void 0) return frameRect(sprite, frames[0], icon, flip);
	}
	const grow = clips.grow;
	if (grow !== void 0) {
		const { frames } = clipFrames(grow);
		const last = frames[frames.length - 1];
		if (last !== void 0) return frameRect(sprite, last, grow);
	}
	const rest = restClip(sprite);
	if (rest !== null) {
		const frame = frameAt(sprite, rest, "down", 0);
		if (frame !== null) return frame;
	}
	return frameRect(sprite, 0);
};
// src/core/story.ts
/**
* Whether the words of a level match what the student sees: a task that sends the hero home needs a house on the
* field, «firewood» needs firewood, not crystals. Only advice: the editor shows it next to the other checks.
*/
/** A word that starts with one of these stems, not in the middle of another word. */
var stems = (...list) => new RegExp(`(?:^|[^а-яіїєґ'’])(?:${list.join("|")})`, "i");
var ITEM_WORDS = {
	crystal: stems("золот"),
	wood: stems("дров", "поліно", "поліна"),
	apple: stems("гриб"),
	fish: stems("м'яс", "м’яс"),
	key: stems("стріл"),
	campfire: stems("вогнищ", "багатт"),
	carrot: stems("гарбуз"),
	egg: stems("ягн"),
	meat: stems("м'яс", "м’яс"),
	gold: stems("злит")
};
var ITEM_NAMES$1 = {
	crystal: "золото",
	wood: "дрова",
	apple: "гриби",
	fish: "м'ясо",
	key: "стріла",
	campfire: "вогнища",
	carrot: "гарбузи",
	egg: "ягнята",
	meat: "м'ясо",
	gold: "злитки"
};
var FINISH_WORDS = {
	well: stems("джерел"),
	grandma: stems("бабус", "бабц"),
	flag: stems("вказівн")
};
var FINISH_NAMES = {
	flag: "вказівник",
	well: "джерело",
	grandma: "бабуся",
	home: "дім"
};
var HOUSE_WORDS = stems("хат", "будин", "дім", "додому", "домівк", "хатин");
var ENEMY_WORDS = stems("ворог", "монстр", "гоблін", "ватаж", "підривн", "бос");
var BRIDGE_WORDS = stems("міст", "мост");
var SEASON_WORDS = {
	winter: stems("зим", "сніг", "снігу", "мороз"),
	spring: stems("весн", "дощ"),
	summer: stems("літо", "літа", "літн", "спек"),
	autumn: stems("осін", "осен", "листопад")
};
var SEASON_NAMES = {
	winter: "зима",
	spring: "весна",
	summer: "літо",
	autumn: "осінь"
};
/** Pack pictures that read as a house. */
var HOUSE_ASSET = /house|home|building|hut|cabin|barn|castle|tower|church/i;
var hasHouse = (level) => {
	const scene = level.scene ?? {};
	return (scene.props ?? []).some((p) => p.kind === "house") || (scene.sprites ?? []).some((s) => HOUSE_ASSET.test(s.asset)) || scene.finish === "home" && scene.finishLook !== void 0 && HOUSE_ASSET.test(scene.finishLook) || scene.tilemap !== void 0;
};
/** Advice where the text of a level and its field disagree. */
var storyIssues = (level) => {
	const text = [
		level.title,
		...level.task,
		level.hint ?? ""
	].join(" ").toLowerCase();
	const scene = level.scene ?? {};
	const issues = [];
	const warn = (t) => issues.push({
		level: "warning",
		text: t
	});
	let world;
	try {
		world = parseMap(level.map, level.dir);
	} catch {
		return [];
	}
	const wantsFinish = level.goals.some((g) => g.type === "finish");
	const finish = scene.finish ?? "flag";
	if (finish === "home" && !hasHouse(level)) warn("Мета «Дім», а будинку на полі немає: постав «Хату» дверима на F або картинку будинку");
	else if (HOUSE_WORDS.test(text) && !hasHouse(level)) warn("У тексті є хата чи дім, а на полі будинку немає");
	if (world.totalCrystals > 0 && scene.itemLook === void 0) {
		const item = scene.item ?? "crystal";
		const named = Object.keys(ITEM_WORDS).filter((k) => ITEM_WORDS[k].test(text));
		if (named.length > 0 && !named.includes(item)) warn(`У тексті ${named.map((k) => `«${ITEM_NAMES$1[k]}»`).join(", ")}, а на полі предмети — ${ITEM_NAMES$1[item]}`);
	}
	if (wantsFinish && world.finish !== null && scene.finishLook === void 0 && finish !== "home") {
		const named = Object.keys(FINISH_WORDS).filter((k) => FINISH_WORDS[k].test(text));
		if (named.length > 0 && !named.includes(finish)) warn(`У тексті ${named.map((k) => `«${FINISH_NAMES[k]}»`).join(", ")}, а мета на полі — ${FINISH_NAMES[finish]}`);
	}
	if (ENEMY_WORDS.test(text) && (level.enemies ?? []).length === 0) warn("У тексті є вороги, а на полі їх немає");
	if (BRIDGE_WORDS.test(text) && scene.ground !== "bridge" && !(scene.sprites ?? []).some((s) => /bridge/i.test(s.asset))) warn("У тексті є міст, а підлога рівня не «міст над водою»");
	const theme = scene.theme ?? "summer";
	const seasons = Object.keys(SEASON_WORDS).filter((k) => SEASON_WORDS[k].test(text));
	if (seasons.length > 0 && !seasons.includes(theme)) warn(`У тексті ${seasons.map((k) => `«${SEASON_NAMES[k]}»`).join(", ")}, а пора року на полі — ${SEASON_NAMES[theme]}`);
	return issues;
};
// src/core/farm-map.ts
/**
* How a working day of the farm looks, all from the Tiny Swords pack: sand under the ring of paths and grass over the
* rest, the farmhouse with the barn at the top-left corner, a fir over each cell of the forest path, dug beds on the
* bottom path, the goblins' hut beyond the far corner and the watch tower over their path once it is built. A narrow
* meadow lies around, so the farm fills the field. Only looks: the map of the day stays the rules.
*/
var ART = (id) => `tiny-swords:${id}`;
var GOBLIN_HUT_ART = ART("prop/goblin-house");
var WATCH_TOWER_ART = ART("prop/tower-blue");
var SHEEP_ART = ART("animal/sheep");
var GOLD_MINE_ART = ART("prop/gold-mine-active");
var BUILD_SITE_ART = ART("decor/sign-arrow");
var SECOND_BARN_ART = ART("prop/house-yellow");
var MILL_ART = ART("prop/house-red");
var HELPER_HOUSE_ART = ART("prop/wood-tower-yellow");
var SHRUBS$1 = [
	ART("decor/bush-small"),
	ART("decor/bush-medium"),
	ART("decor/rock-small"),
	ART("decor/grass-large")
];
/** The same numbers on any computer: the meadow stays where it is from day to day. */
var hashOf = (x, y) => {
	let h = Math.imul(x * 374761393 + y * 668265263, 0x4bf19f61) >>> 0;
	h = Math.imul(h ^ h >>> 13, 0x41c64e6d) >>> 0;
	return ((h ^ h >>> 16) >>> 0) / 4294967296;
};
/** The cells the field shows: the map with a meadow around, square like the fields of the course. */
var areaOf = (width, height) => {
	const side = Math.max(width, height) + 2;
	return {
		x: -Math.floor((side - width) / 2),
		y: -Math.floor((side - height) / 2),
		width: side,
		height: side
	};
};
var farmLook = (layout) => {
	const { rows, first, trees, right, top, bottom, beds, goblins, tower, pen, mine } = layout;
	const site = layout.site === true;
	const barn = layout.barn === true;
	const mill = layout.mill === true;
	const helper = layout.helper === true;
	const area = areaOf(Math.max(...rows.map((r) => r.length)), rows.length);
	const ring = /* @__PURE__ */ new Set();
	rows.forEach((row, y) => [...row].forEach((c, x) => c !== "#" && ring.add(`${x},${y}`)));
	const low = (x, y) => ring.has(`${x},${y}`);
	const layers = [{
		name: "ground",
		kind: "ground",
		data: Array.from({ length: area.width * area.height }, () => groundTileOf("sand", 0))
	}, {
		name: "grass",
		kind: "ground",
		data: grassOver(low, area)
	}];
	const sprites = [];
	sprites.push({
		asset: FARMHOUSE_ART,
		x: 1,
		y: top - 1
	});
	for (let i = 0; i < trees; i++) sprites.push({
		asset: ORCHARD_TREE_ART,
		x: first + i,
		y: top - 1,
		frame: 0
	});
	if (beds) for (let i = 0; i < trees; i++) sprites.push(soilAt(first + i, bottom));
	if (tower !== null) sprites.push({
		asset: WATCH_TOWER_ART,
		x: tower.x,
		y: tower.y
	});
	if (goblins) sprites.push({
		asset: GOBLIN_HUT_ART,
		x: right + 1,
		y: bottom + 1
	});
	if (pen) {
		sprites.push(soilAt(1, top + 1));
		sprites.push({
			asset: SHEEP_ART,
			x: 0,
			y: top + .6,
			flip: true
		});
		sprites.push({
			asset: SHEEP_ART,
			x: -.4,
			y: top + 1.3
		});
	}
	if (mine) sprites.push({
		asset: GOLD_MINE_ART,
		x: 2,
		y: bottom + 2
	});
	if (site) {
		sprites.push(soilAt(right, top + 1));
		sprites.push({
			asset: BUILD_SITE_ART,
			x: right - 1,
			y: top + 1
		});
	}
	if (barn) sprites.push({
		asset: SECOND_BARN_ART,
		x: right - 1,
		y: bottom + 2
	});
	if (mill) sprites.push({
		asset: MILL_ART,
		x: -.3,
		y: bottom + 2
	});
	if (helper) sprites.push({
		asset: HELPER_HOUSE_ART,
		x: right - .15,
		y: top - 1
	});
	const busy = (x, y) => x >= (pen ? -1 : 0) && x <= right + 1 && y >= top - 1 && y <= bottom + 1 || mine && x >= 1 && x <= 3 && y === bottom + 2 || barn && x >= right - 2 && x <= right && y === bottom + 2 || mill && x >= -2 && x <= 1 && y >= bottom + 2 && y <= bottom + 3 || helper && x >= right - 1 && x <= right && y >= top - 3 && y <= top - 1 || tower !== null && Math.abs(x - tower.x) <= 1 && y >= tower.y - 2 && y <= tower.y;
	for (let y = area.y; y < area.y + area.height; y++) for (let x = area.x; x < area.x + area.width; x++) {
		if (busy(x, y)) continue;
		const edge = x === area.x || y === area.y || x === area.x + area.width - 1 || y === area.y + area.height - 1;
		const r = hashOf(x, y);
		if (edge && r < .5) sprites.push({
			asset: ORCHARD_TREE_ART,
			x,
			y,
			frame: 0
		});
		else if (!edge && r < .12) sprites.push({
			asset: SHRUBS$1[Math.floor(r * 1e3) % SHRUBS$1.length] ?? "",
			x,
			y
		});
	}
	return {
		tilemap: {
			tileset: TINY_SWORDS_GROUND,
			x: area.x,
			y: area.y,
			width: area.width,
			height: area.height,
			layers
		},
		sprites
	};
};
// src/core/farm-ladder.ts
var FARM_LADDER = [
	{
		day: 1,
		blocks: [
			"move",
			"turnLeft",
			"turnRight",
			"collect",
			"store"
		],
		goal: "Мета першого дня: візьми колоди на стежці праворуч і віднеси їх у комору. Сьогодні є лише крок, повороти, «взяти» й «віднести на склад».",
		lesson: {
			title: "перший робочий день",
			text: [
				"Робітник стоїть біля хати, а праворуч на стежці лежать колоди. Хата і є комора.",
				"Дійди до колоди й візьми її. У руки влазить 3 колоди.",
				"Потім розвернись, дійди до хати й віднеси колоди в комору."
			],
			example: [
				"hero.move()        # крок уперед",
				"hero.move()",
				"hero.collect()     # узяти колоду",
				"hero.turn_left()   # два повороти: тепер обличчям до хати",
				"hero.turn_left()",
				"hero.move()",
				"hero.move()",
				"hero.move()        # стоїмо на хаті",
				"hero.store()       # віднести в комору"
			].join("\n")
		},
		fullWood: true
	},
	{
		day: 2,
		blocks: ["repeat"],
		goal: "Нова команда: «повторити». Мета дня: візьми всі три колоди на стежці й віднеси їх у комору. Кроки, які повторюються, загорни в цикл.",
		lesson: {
			title: "повторити",
			text: [
				"Замість трьох однакових рядків напиши цикл.",
				"Усе, що зсунуто під for, робітник повторить стільки разів, скільки в range().",
				"Рядок без відступу вже не в циклі: він виконається один раз, після циклу."
			],
			example: [
				"for i in range(3):",
				"    hero.move()      # крок до колоди",
				"    hero.collect()   # і взяти її",
				"hero.turn_left()     # без відступу: уже після циклу",
				"hero.turn_left()",
				"for i in range(4):",
				"    hero.move()      # чотири кроки до хати",
				"hero.store()"
			].join("\n")
		},
		fullWood: true
	},
	{
		day: 3,
		blocks: [
			"if",
			"ifElse",
			"onCrystal",
			"handsFull"
		],
		goal: "Нові команди: «якщо», «інакше» і питання «тут річ?», «руки повні?». Мета дня: бери колоду лише там, де вона лежить.",
		lesson: {
			title: "якщо",
			text: ["Колоди щодня лежать по-різному. Програма питає, а не вгадує.", "Під if пишуть те, що робити, коли відповідь True."],
			example: [
				"for i in range(4):",
				"    hero.move()",
				"    if hero.item_here():   # тут колода?",
				"        hero.collect()"
			].join("\n")
		}
	},
	{
		day: 4,
		blocks: [
			"forever",
			"wallAhead",
			"atStorehouse"
		],
		goal: "Нові команди: «завжди» і питання «попереду стіна?», «тут склад?». Мета дня: одна програма на весь день: обходь хутір колом і розвантажуйся в коморі.",
		lesson: {
			title: "завжди",
			text: ["while True повторює без кінця, аж поки скінчаться ходи дня.", "Усередині програма щоразу питає, що робити далі."],
			example: [
				"while True:",
				"    if hero.item_here() and not hero.hands_full():",
				"        hero.collect()",
				"    if hero.at_storehouse():",
				"        hero.store()",
				"    if hero.wall_ahead():",
				"        hero.turn_right()",
				"    else:",
				"        hero.move()"
			].join("\n")
		}
	},
	{
		day: 5,
		blocks: [
			"repeatUntil",
			"not",
			"and",
			"or"
		],
		goal: "Нові команди: «повторювати, поки не», «не», «і», «або». Відтепер на хуторі є й усе, що ти пройшов у курсі.",
		lesson: {
			title: "поки не",
			text: ["while not повторює, поки умова не стане правдою.", "and і or складають одне питання з двох."],
			example: [
				"while not hero.wall_ahead():",
				"    hero.move()",
				"    if hero.item_here() and not hero.hands_full():",
				"        hero.collect()"
			].join("\n")
		}
	}
];
/** The day from which the farm has every command of the ladder and what the course taught. */
var LADDER_DONE = FARM_LADDER.reduce((last, s) => Math.max(last, s.day), 1);
/** The commands the ladder has opened by this day. */
var ladderBlocks = (day) => FARM_LADDER.filter((s) => s.day <= day).flatMap((s) => s.blocks);
/** The step that opens on this day, if any. */
var ladderStep = (day) => FARM_LADDER.find((s) => s.day === day);
/** Every tree has a log on this day of the ladder. */
var ladderFullWood = (day) => ladderStep(day)?.fullWood === true;
// src/core/crafts.ts
var MAX_CRAFT_LEVEL = 5;
/** The level from which a craft makes the farm grow faster, and the one that gives its tool. */
var FASTER_LEVEL = 3;
var TOOL_LEVEL = 4;
var CRAFTS = [{
	id: "woodcutter",
	name: "Лісоруб",
	resource: "wood",
	title: "Лісник",
	steps: [
		{
			from: 0,
			gives: "Базова команда «взяти» колоду"
		},
		{
			from: 30,
			gives: "Датчик «попереду дерево з колодою?»",
			block: "woodAhead"
		},
		{
			from: 80,
			gives: "Дерева відростають швидше: за 12 ходів замість 16"
		},
		{
			from: 150,
			gives: "Сокира: блок «рубати сокирою»",
			block: "chop",
			tool: "Сокира"
		},
		{
			from: 300,
			gives: "Звання «Лісник» і знак на хаті"
		}
	]
}, {
	id: "gardener",
	name: "Городник",
	resource: "pumpkin",
	title: "Господар городу",
	steps: [
		{
			from: 0,
			gives: "«посіяти» і «тут порожня грядка?»"
		},
		{
			from: 25,
			gives: "Датчик «попереду стиглий гарбуз?»",
			block: "ripeAhead"
		},
		{
			from: 60,
			gives: "Гарбузи достигають швидше: за 18 ходів замість 24"
		},
		{
			from: 120,
			gives: "Лійка: блок «полити»",
			block: "water",
			tool: "Лійка"
		},
		{
			from: 250,
			gives: "Звання «Господар городу» і знак на хаті"
		}
	]
}];
/** The level a yield gives, from 1 to 5. */
var craftLevel = (craft, made) => craft.steps.filter((s) => made >= s.from).length || 1;
var craftProgress = (craft, made) => {
	const level = craftLevel(craft, made);
	return {
		craft,
		level,
		made,
		next: craft.steps[level]?.from ?? null
	};
};
/** The blocks the crafts gave by this yield. */
var craftBlocks = (made) => CRAFTS.flatMap((c) => c.steps.slice(0, craftLevel(c, made[c.resource])).flatMap((s) => s.block === void 0 ? [] : [s.block]));
/** The levels the crafts reached between two yields, lowest first. */
var craftUps = (before, after) => CRAFTS.flatMap((craft) => {
	const from = craftLevel(craft, before[craft.resource]);
	const to = craftLevel(craft, after[craft.resource]);
	return craft.steps.slice(from, to).map((step, i) => ({
		craft,
		level: from + i + 1,
		step
	}));
});
// src/core/farm.ts
var RESOURCES = [
	"wood",
	"pumpkin",
	"meat",
	"gold",
	"flour"
];
var RESOURCE_NAMES = {
	wood: "колоди",
	pumpkin: "гарбузи",
	meat: "м'ясо",
	gold: "золото",
	flour: "борошно"
};
/** The kind of the game that each resource is: what lies on the map, what the worker carries, what the barn counts. */
var ITEM_OF = {
	wood: "wood",
	pumpkin: BED_ITEM,
	meat: TROUGH_ITEM,
	gold: "gold",
	flour: FLOUR
};
var resourceOf = (item) => RESOURCES.find((r) => ITEM_OF[r] === item) ?? null;
var NO_AMOUNTS = {
	wood: 0,
	pumpkin: 0,
	meat: 0,
	gold: 0,
	flour: 0
};
/** Amounts with every resource, from a save that may have fewer: a resource added later counts from 0. */
var amountsOf = (a) => RESOURCES.reduce((sum, r) => ({
	...sum,
	[r]: Math.max(0, Math.round(a?.[r] ?? 0))
}), NO_AMOUNTS);
/** The amounts as the barn of a level counts them, by kind. */
var byKind = (a) => Object.fromEntries(RESOURCES.filter((r) => (a[r] ?? 0) > 0).map((r) => [ITEM_OF[r], a[r] ?? 0]));
var FARM_UNLOCKS = [
	{
		id: "beds",
		name: "Грядки",
		about: "Під кожним деревом грядка. «посіяти» і «тут порожня грядка?»: гарбуз достигає за кілька ходів."
	},
	{
		id: "basket",
		name: "Кошик",
		about: "Робітник несе 5 речей замість 3: менше ходок до комори."
	},
	{
		id: "longDay",
		name: "Ліхтар",
		about: "Робочий день довший: 160 ходів замість 120."
	},
	{
		id: "cart",
		name: "Візок",
		about: "Робітник несе 8 речей."
	},
	{
		id: "tower",
		name: "Сторожова вежа",
		about: "Вежа над стежкою гоблінів: лучник стріляє в кожного, хто підійде ближче ніж на 3 клітинки."
	},
	{
		id: "pen",
		name: "Вівчарня",
		about: "Годівниця на лівій стежці. «нагодувати» гарбузом, і за 12 ходів там лежить м'ясо. «вівці голодні?» підкаже, коли."
	},
	{
		id: "mine",
		name: "Золота шахта",
		about: "Під нижньою стежкою. Золото біля входу з'являється раз на 20 ходів. Воно важке: його беруть лише з порожніми руками."
	},
	{
		id: "workshop",
		name: "Майстерня",
		about: "«Створити змінну» і «Створити блок»: змінні зі своїми назвами і свої блоки з параметром-числом. У Python це змінні й def з параметрами."
	},
	{
		id: "book",
		name: "Книга команд",
		about: "Свій блок можна записати в книгу: він лишається в палітрі на всі наступні дні, і програма його лише викликає. У Python це готова функція."
	},
	{
		id: "spyglass",
		name: "Підзорна труба",
		about: "Датчик «у трубу видно річ?»: щось лежить на одній із трьох клітинок попереду. Робітник іде одразу туди, де є що взяти. У Python hero.item_ahead()."
	},
	{
		id: "site",
		name: "Будмайданчик",
		about: "На правій стежці, між лісом і грядками. Стань на нього й виконай «будувати»: з комори береться ціна однієї частини будівлі. У Python hero.build() і hero.at_site()."
	},
	{
		id: "abacus",
		name: "Рахівниця",
		about: "Блок-число «скільки ‹колод› у коморі» і порівняння «>», «<», «=». Програма спершу перевіряє запас, а тоді будує. У Python hero.stock(\"wood\") > 2."
	}
];
var BUILDINGS = [
	{
		id: "barn",
		name: "Комора біля грядок",
		about: "Друга комора в правому нижньому куті. Колоди з лісу можна скласти там, а гарбузи в хаті: ходки стають удвічі коротші.",
		parts: 5,
		part: { wood: 2 }
	},
	{
		id: "mill",
		name: "Млин",
		about: "Стає в лівому нижньому куті й мелить гарбуз на борошно: «віднести на склад» на млині кладе гарбузи в жорна, а борошно лягає в комору.",
		parts: 4,
		part: {
			wood: 3,
			gold: 1
		}
	},
	{
		id: "helper",
		name: "Хата помічника",
		about: "Тут живе помічник Тарас: другий робітник зі своєю програмою. Він починає день у правому верхньому куті, і поки один рубає, другий носить.",
		parts: 5,
		part: {
			wood: 4,
			gold: 1
		}
	}
];
var buildingOf = (id) => BUILDINGS.find((b) => b.id === id) ?? BUILDINGS[0];
var NEW_FARM = {
	day: 1,
	trees: 3,
	unlocked: [],
	stock: NO_AMOUNTS,
	orders: {}
};
/** The turns of a working day, and of a day with «Ліхтар». */
var DAY_TURNS = 120;
var LONG_DAY_TURNS = 160;
/** What the worker carries at once: with bare hands, a basket and a cart. */
var HANDS = 3;
var BASKET = 5;
var CART = 8;
/** Turns until a tree has wood again after it was cut, and until a sown pumpkin is ripe. */
var WOOD_REGROW = 16;
var PUMPKIN_GROW = 24;
/** Turns the sheep eat a pumpkin until the meat lies on the trough, and until the mine has gold again. */
var SHEEP_EAT = 12;
var GOLD_REGROW = 20;
/** The share of trees with wood and of beds with a ripe pumpkin in the morning. */
var WOOD_CHANCE = .7;
var RIPE_CHANCE = .4;
var has = (state, unlock) => state.unlocked.includes(unlock);
/** What the programs made so far, for the crafts. */
var producedOf = (state) => state.produced ?? NO_AMOUNTS;
/** The level of a craft on this farm. */
var craftLevelOf = (state, resource) => {
	const craft = CRAFTS.find((c) => c.resource === resource);
	return craft === void 0 ? 1 : craftLevel(craft, producedOf(state)[resource]);
};
/** Turns until a tree has wood again and until a sown pumpkin is ripe: shorter from the third level of the craft. */
var FASTER_WOOD_REGROW = 12;
var FASTER_PUMPKIN_GROW = 18;
var woodRegrowOf = (state) => craftLevelOf(state, "wood") >= 3 ? 12 : 16;
var pumpkinGrowOf = (state) => craftLevelOf(state, "pumpkin") >= 3 ? 18 : 24;
/** The parts of a building that stand, and whether it stands whole. */
var partsOf = (state, id) => Math.min(buildingOf(id).parts, Math.max(0, Math.round(state.parts?.[id] ?? 0)));
var isBuilt = (state, id) => partsOf(state, id) >= buildingOf(id).parts;
/** The building the site builds now, or null: none chosen, it stands whole, or there is no site. */
var buildingNow = (state) => {
	if (!has(state, "site") || state.building == null || isBuilt(state, state.building)) return null;
	return buildingOf(state.building);
};
/** The buildings the student may choose for the site now: not built yet, and not of a later stage. */
var buildable = (state) => has(state, "site") ? BUILDINGS.filter((b) => b.later !== true && !isBuilt(state, b.id)) : [];
/** The site builds this building from the next day; the parts of the one before stay. */
var chooseBuilding = (state, id) => buildable(state).some((b) => b.id === id) ? {
	...state,
	building: id
} : state;
var farmTurns = (state) => has(state, "longDay") ? 160 : 120;
/**
* Pages of «Книга команд»: three at first, one more for each building opened after the book, and one for each order
* that gives a page.
*/
var bookSize = (state) => {
	if (!has(state, "book")) return 0;
	const later = state.unlocked.slice(state.unlocked.indexOf("book") + 1).length;
	const given = FARM_ORDERS.filter((o) => o.bookPage === true && (state.orders[o.id] ?? 0) > 0).length;
	return 3 + later + given;
};
var farmCapacity = (state) => has(state, "cart") ? 8 : has(state, "basket") ? 5 : 3;
var treesOf = (state) => Math.min(8, Math.max(3, Math.round(state.trees)));
/**
* The blocks of the farm: the commands the first days opened one by one (`FARM_LADDER`), from the last of those days
* what the student learned in the course, and the commands of the buildings and tools.
*/
var farmPalette = (state, learned) => {
	const have = /* @__PURE__ */ new Set([...ladderBlocks(state.day), ...state.day >= LADDER_DONE ? learned : []]);
	if (has(state, "beds")) {
		have.add("itemIs");
		have.add("sow");
		have.add("bedEmpty");
	} else {
		have.delete("sow");
		have.delete("bedEmpty");
	}
	for (const [unlock, blocks] of [["pen", ["feed", "sheepHungry"]]]) for (const b of blocks) if (has(state, unlock)) have.add(b);
	else have.delete(b);
	if (has(state, "workshop")) {
		have.delete("counter");
		have.delete("procedure");
		have.add("variables");
		have.add("myBlocks");
	}
	if (has(state, "basket")) {
		have.add("attack");
		have.add("enemyAhead");
	}
	for (const b of craftBlocks(producedOf(state))) if (has(state, "beds") || b !== "ripeAhead" && b !== "water") have.add(b);
	if (has(state, "spyglass")) have.add("itemAhead");
	if (has(state, "site")) {
		have.add("build");
		have.add("atSite");
	}
	if (has(state, "abacus")) for (const b of [
		"stock",
		"gt",
		"lt",
		"equals"
	]) have.add(b);
	return PALETTE_ORDER.filter((b) => have.has(b));
};
/** The same numbers for the same day on any computer, apart from the estate's own. */
var dayRandom = (day) => randomOf(Math.max(1, Math.round(day)) * 104729 + 7);
var chances = (count, chance, random) => {
	const picked = Array.from({ length: count }, () => random() < chance);
	if (count > 0 && !picked.includes(true)) picked[Math.floor(random() * count)] = true;
	return picked;
};
/** The first column of the forest and of the beds. */
var FIRST = 3;
/** The row of the forest path and of the bed path. */
var TOP = 1;
var BOTTOM = 3;
/** The trough of the sheep pen on the left path, and the mouth of the gold mine on the bottom path. */
var TROUGH = {
	x: 1,
	y: 2
};
var MINE = {
	x: 2,
	y: BOTTOM
};
/** The mill at the left end of the bottom path, where the pumpkins pass on their way to the farmhouse. */
var MILL = {
	x: 1,
	y: BOTTOM
};
/** The chance that the mine has gold in the morning. */
var GOLD_CHANCE = .5;
/** Goblins come every third day once the farm has a basket; an order can bring them on any day. */
var GOBLIN_EVERY = 3;
var goblinDay = (state, day) => has(state, "basket") && Math.round(day) % 3 === 0;
/** How far the archer on the watch tower shoots, in steps. */
var TOWER_RANGE = 3;
/**
* Two goblins with torches walk round the ring against the worker's usual way (up the right side, back along the
* forest), one from the far corner and one from the middle of the bottom path. One hit beats a goblin; next to the
* worker a goblin swings first and hits the next turn.
*/
var goblinsOf = (right) => {
	const corners = [
		{
			x: right,
			y: TOP
		},
		{
			x: 1,
			y: TOP
		},
		{
			x: 1,
			y: BOTTOM
		},
		{
			x: right,
			y: BOTTOM
		}
	];
	const goblin = (x, y, route) => ({
		kind: "goblin",
		x,
		y,
		hp: 1,
		sight: 1,
		walk: "patrol",
		route
	});
	return [goblin(right, BOTTOM, corners), goblin(Math.ceil((1 + right) / 2), BOTTOM, [corners[3], ...corners.slice(0, 3)])];
};
/**
* The level of a working day. The farm is a ring of paths: the barn in the farmhouse at the top-left corner, the
* worker next to it, the forest along the top path and the beds along the bottom path. The day number decides which
* trees have wood and which pumpkins are ripe in the morning; a tree without wood grows it during the day.
*/
var farmDay = (state, blocks, day = state.day, goblins = goblinDay(state, day)) => {
	const trees = treesOf(state);
	const beds = has(state, "beds");
	const random = dayRandom(day);
	const drawn = chances(trees, WOOD_CHANCE, random);
	const wood = ladderFullWood(day) ? drawn.map(() => true) : drawn;
	const later = wood.map(() => 1 + Math.floor(random() * 16));
	const regrow = woodRegrowOf(state);
	const ripe = beds ? chances(trees, RIPE_CHANCE, random) : [];
	const pen = has(state, "pen");
	const mine = has(state, "mine");
	const goldReady = mine && random() < GOLD_CHANCE;
	const goldLater = 1 + Math.floor(random() * 20);
	const right = FIRST + trees;
	const width = right + 2;
	const rows = [];
	for (let y = 0; y <= 4; y++) {
		let row = "";
		for (let x = 0; x < width; x++) {
			const onRing = x >= 1 && x <= right && y >= TOP && y <= BOTTOM && (y === TOP || y === BOTTOM || x === 1 || x === right);
			const i = x - FIRST;
			if (!onRing) row += "#";
			else if (x === 1 && y === TOP) row += "H";
			else if (x === 2 && y === TOP) row += "S";
			else if (y === TOP && i >= 0 && i < trees) row += wood[i] === true ? "c" : ".";
			else if (y === BOTTOM && beds && i >= 0 && i < trees) row += ripe[i] === true ? "R" : "b";
			else if (pen && x === TROUGH.x && y === TROUGH.y) row += "t";
			else if (mine && x === MINE.x && y === MINE.y) row += goldReady ? "c" : ".";
			else row += ".";
		}
		rows.push(row);
	}
	const growingAt = [...wood.flatMap((w, i) => w ? [] : [{
		x: FIRST + i,
		y: TOP,
		turns: Math.min(regrow, later[i] ?? regrow)
	}]), ...mine && !goldReady ? [{
		...MINE,
		turns: goldLater
	}] : []];
	const tower = has(state, "tower") ? {
		x: right + 1,
		y: 2
	} : null;
	const site = has(state, "site");
	const siteAt = {
		x: right,
		y: 2
	};
	const barn = isBuilt(state, "barn");
	const mill = isBuilt(state, "mill") ? MILL : null;
	if (barn) rows[BOTTOM] = `${rows[BOTTOM]?.slice(0, right) ?? ""}H${rows[BOTTOM]?.slice(right + 1) ?? ""}`;
	const now = buildingNow(state);
	const helper = isBuilt(state, "helper");
	const look = farmLook({
		rows,
		first: FIRST,
		trees,
		right,
		top: TOP,
		bottom: BOTTOM,
		beds,
		goblins,
		tower,
		pen,
		mine,
		site,
		barn,
		mill: mill !== null,
		helper
	});
	const itemsAt = [...beds ? Array.from({ length: trees }, (_, i) => ({
		x: FIRST + i,
		y: BOTTOM,
		item: BED_ITEM
	})) : [], ...mine ? [{
		...MINE,
		item: "gold"
	}] : []];
	const scene = {
		theme: estateSeason(day),
		item: "wood",
		itemsAt,
		storehouseName: "у коморі",
		tilemap: look.tilemap,
		sprites: look.sprites
	};
	const turns = farmTurns(state);
	const step = ladderStep(day);
	return {
		id: `farm-${day}`,
		title: `Хутір · день ${day}`,
		task: [
			...step === void 0 ? [] : [step.goal],
			`Робочий день: ${turns} ходів. Усе, що робітник віднесе в комору, піде в запас.`,
			beds ? "На деревах знову виростають колоди, а посіяний гарбуз достигає за кілька ходів." : "На зрубаному дереві згодом знову виростає колода.",
			`Робітник несе не більше ${farmCapacity(state)} речей: коли руки повні, неси в комору.`,
			...pen ? ["Вівці на годівниці їдять гарбуз, а за кілька ходів там лежить м'ясо."] : [],
			...mine ? ["Золото з шахти важке: його беруть лише з порожніми руками."] : [],
			...site ? [now === null ? "Будмайданчик стоїть порожній: обери будівлю під журналом." : `На будмайданчику будується ${now.name}: «будувати» бере з комори ${priceText(now.part)} за частину.`] : [],
			...barn ? ["Друга комора стоїть у правому нижньому куті."] : [],
			...mill !== null ? ["Млин у лівому нижньому куті мелить гарбузи на борошно: «віднести на склад» там кладе їх у жорна."] : [],
			...helper ? [`${HELPER_NAME} починає день у правому верхньому куті, обличчям донизу, і робить свою програму: щоходу спершу робітник, потім він.`] : [],
			...goblins ? ["Сьогодні по стежках ходять гобліни з факелами. Ворог попереду? Бий, поки він не вдарив."] : []
		],
		map: rows,
		dir: "right",
		blocks,
		goals: [],
		capacity: farmCapacity(state),
		turns,
		grow: pumpkinGrowOf(state),
		regrow,
		feed: 12,
		...mine ? { regrowAt: [{
			...MINE,
			turns: 20
		}] } : {},
		growingAt,
		...goblins ? { enemies: goblinsOf(right) } : {},
		...tower === null ? {} : { towers: [{
			...tower,
			range: 3
		}] },
		...site || barn || mill !== null ? { barn: byKind(state.stock) } : {},
		...site ? { site: {
			...siteAt,
			part: byKind(now?.part ?? {}),
			left: now === null ? 0 : now.parts - partsOf(state, now.id)
		} } : {},
		...mill === null ? {} : { mill },
		...helper ? { helpers: [{
			x: right,
			y: TOP,
			dir: "down"
		}] } : {},
		procedure: "обійти ряд",
		...step === void 0 ? {} : { lesson: step.lesson },
		...has(state, "book") && (state.book ?? []).length > 0 ? { library: state.book } : {},
		scene
	};
};
/** The helper who lives in «Хата помічника». */
var HELPER_NAME = "Тарас";
/** «Програма Тараса»: the name after a noun. */
var HELPER_NAME_OF = "Тараса";
var isCrew = (code) => "worker" in code;
var IDLE = /* @__PURE__ */ new Set([
	"nothingToCollect",
	"handsFull",
	"notStorehouse",
	"nothingToStore",
	"cannotSow",
	"waited",
	"noLever",
	"swingMissed",
	"cannotFeed",
	"cannotWater",
	"cannotBuild"
]);
var add = (a, r, n = 1) => ({
	...a,
	[r]: a[r] + n
});
/** Reads the yield of a day from the frames: what each «взяти» took, and what each «віднести на склад» put down. */
var farmReport = (level, result, day) => {
	let load = [];
	let stored = NO_AMOUNTS;
	const byTurn = [];
	for (const frame of result.frames) {
		if (frame.outcome === "collected") {
			const kind = resourceOf(kindAt(frame.world, cellKey(frame.world.hero.x, frame.world.hero.y)));
			if (kind !== null) load = [...load, kind];
		}
		if (frame.outcome === "fed") {
			const i = load.indexOf("pumpkin");
			load = load.filter((_, j) => j !== i);
		}
		if (frame.outcome === "stored") {
			stored = load.reduce((sum, r) => add(sum, r), stored);
			load = [];
		}
		if (frame.outcome === "milled") {
			const ground = load.filter((r) => r === "pumpkin").length;
			stored = add(stored, "flour", ground);
			load = load.filter((r) => r !== "pumpkin");
		}
		byTurn.push(stored);
	}
	const carried = load.reduce((sum, r) => add(sum, r), NO_AMOUNTS);
	const built = result.frames.filter((f) => f.outcome === "built").length;
	const part = level.site?.part ?? {};
	const spent = RESOURCES.reduce((sum, r) => add(sum, r, built * (part[ITEM_OF[r]] ?? 0)), NO_AMOUNTS);
	return {
		day,
		stored,
		carried,
		byTurn,
		idle: result.frames.filter((f) => IDLE.has(f.outcome)).length,
		idleFeed: result.frames.filter((f) => f.outcome === "cannotFeed").length,
		used: result.frames.length,
		turns: level.turns ?? result.frames.length,
		goblins: level.enemies?.length ?? 0,
		beaten: result.frames.reduce((n, f) => n + f.events.filter((e) => e.type === "enemyDown").length, 0),
		stopped: result.reason === "goalsNotMet" ? null : result.reason,
		trips: result.frames.filter((f) => f.outcome === "stored").length,
		...built > 0 ? {
			built,
			spent
		} : {},
		...result.boxes === void 0 ? {} : { variables: Object.fromEntries(result.boxes.map((b) => [b.name, b.value])) },
		ownBlock: calledWithDifferentValues(result.calls ?? []),
		fromBook: (result.bookCalls ?? []).length > 0,
		...result.detail === void 0 ? {} : { detail: result.detail },
		...result.line === void 0 ? {} : { line: result.line }
	};
};
/**
* The report of a crew's day: each worker's from its own frames, and their sum. The yield by turn adds up turn by
* turn: a worker whose program stopped keeps what it brought.
*/
var crewReport = (level, result, day) => {
	const workers = (result.workers ?? [result]).map((w) => farmReport(level, w, day));
	const [first] = workers;
	if (first === void 0 || workers.length === 1) return farmReport(level, result, day);
	const sum = (pick) => workers.reduce((total, r) => RESOURCES.reduce((a, k) => add(a, k, pick(r)?.[k] ?? 0), total), NO_AMOUNTS);
	const used = result.frames.length;
	const byTurn = Array.from({ length: used }, (_, i) => sum((r) => r.byTurn[Math.min(i, r.byTurn.length - 1)]));
	const built = workers.reduce((n, r) => n + (r.built ?? 0), 0);
	const helperEvents = result.frames.flatMap((f) => (f.crew ?? []).flatMap((c) => c?.events ?? []));
	return {
		...first,
		stored: sum((r) => r.stored),
		carried: sum((r) => r.carried),
		byTurn,
		idle: workers.reduce((n, r) => n + r.idle, 0),
		idleFeed: workers.reduce((n, r) => n + (r.idleFeed ?? 0), 0),
		used,
		turns: level.turns ?? used,
		beaten: result.frames.reduce((n, f) => n + f.events.filter((e) => e.type === "enemyDown").length, 0) + helperEvents.filter((e) => e.type === "enemyDown").length,
		stopped: first.stopped ?? (workers.some((r) => r.stopped === "badProgram") ? "badProgram" : null),
		...result.detail === void 0 ? {} : { detail: result.detail },
		...built > 0 ? {
			built,
			spent: sum((r) => r.spent)
		} : {},
		ownBlock: workers.some((r) => r.ownBlock === true),
		fromBook: workers.some((r) => r.fromBook === true),
		workers
	};
};
/** Whether one own block was called with different values: `calls` are like «пройти(6)», each once. */
var calledWithDifferentValues = (calls) => {
	const names = calls.map((c) => c.slice(0, c.indexOf("(")));
	return names.some((n, i) => names.indexOf(n) !== i);
};
/** Runs the worker's program through one day of the farm. */
var runFarmDay = (state, code, blocks, day = state.day, goblins = goblinDay(state, day)) => {
	const level = farmDay(state, blocks, day, goblins);
	if (isCrew(code) && (level.helpers ?? []).length > 0) {
		const result = runFarmCrew(level, code);
		return {
			level,
			result,
			report: crewReport(level, result, day)
		};
	}
	const one = isCrew(code) ? code.worker : code;
	const result = one.language === "blocks" ? judgeField(level, one.program) : judgePythonField(level, one.source);
	return {
		level,
		result,
		report: farmReport(level, result, day)
	};
};
var crewProgram = (level, code) => (stage) => code.language === "blocks" ? blocksRun(level, code.program, stage) : pythonRun(level, code.source, stage);
/**
* The day of the worker and the helper on the level of a farm day (`farmDay` with the helper's house built). A
* mistake in the helper's program is the mistake of the day, named after him: the worker's own comes first.
*/
var runFarmCrew = (level, crew) => {
	const result = runCrew(level, [crewProgram(level, crew.worker), crewProgram(level, crew.helper)]);
	const helper = result.workers?.[1];
	if (result.reason === "badProgram" || helper?.reason !== "badProgram") return result;
	const where = helper.line === void 0 ? "" : `, рядок ${helper.line}`;
	const { line: _line, ...rest } = result;
	return {
		...rest,
		passed: false,
		stars: 0,
		reason: "badProgram",
		detail: `Програма ${HELPER_NAME_OF}${where}: ${helper.detail ?? "щось не так"}`
	};
};
/** The farm after a working day: the yield goes to the barn and the next day comes. A trial run changes nothing. */
var finishDay = (state, report) => {
	const spent = amountsOf(report.spent);
	const stock = RESOURCES.reduce((sum, r) => add(sum, r, (report.stored[r] ?? 0) - spent[r]), amountsOf(state.stock));
	const produced = RESOURCES.reduce((sum, r) => add(sum, r, report.stored[r] ?? 0), amountsOf(producedOf(state)));
	const now = buildingNow(state);
	const built = report.built ?? 0;
	if (now === null || built === 0) return {
		...state,
		day: Math.max(state.day, report.day) + 1,
		stock,
		produced
	};
	const parts = {
		...state.parts,
		[now.id]: partsOf(state, now.id) + built
	};
	const building = (parts[now.id] ?? 0) >= now.parts ? null : now.id;
	return {
		...state,
		day: Math.max(state.day, report.day) + 1,
		stock,
		produced,
		parts,
		building
	};
};
/** The price of a part in words: «3 колоди і 1 золото». */
var priceText = (part) => {
	const words = RESOURCES.filter((r) => (part[r] ?? 0) > 0).map((r) => amountText(r, part[r] ?? 0));
	return words.length <= 1 ? words[0] ?? "нічого" : `${words.slice(0, -1).join(", ")} і ${words.at(-1)}`;
};
/** The word after a number: one, two to four, five and more. */
var PRICE_WORDS = {
	wood: [
		"колода",
		"колоди",
		"колод"
	],
	pumpkin: [
		"гарбуз",
		"гарбузи",
		"гарбузів"
	],
	meat: [
		"шматок м'яса",
		"шматки м'яса",
		"шматків м'яса"
	],
	gold: [
		"золото",
		"золота",
		"золота"
	],
	flour: [
		"мірка борошна",
		"мірки борошна",
		"мірок борошна"
	]
};
/** «1 колода», «3 колоди», «12 колод». */
var amountText = (r, n) => {
	const [one, few, many] = PRICE_WORDS[r];
	const tens = Math.abs(n) % 100;
	const last = tens % 10;
	return `${n} ${tens >= 11 && tens <= 14 ? many : last === 1 ? one : last >= 2 && last <= 4 ? few : many}`;
};
var FARM_ORDERS = [
	{
		id: "wood-3",
		title: "Дрова для печі",
		text: "Сусідка просить три колоди: піч холодна. Дерева біля хати, комора в хаті.",
		needs: { wood: 3 },
		fast: 40
	},
	{
		id: "wood-8",
		title: "Запас на тиждень",
		text: "Вісім колод за день. Колода на зрубаному дереві виростає знову, але руки беруть лише три.",
		needs: { wood: 8 },
		fast: 90,
		after: "wood-3",
		unlocks: "beds"
	},
	{
		id: "pumpkin-3",
		title: "Гарбузи на ярмарок",
		text: "Три гарбузи за день. Достиглий гарбуз лежить на стежці, а порожню грядку треба засіяти.",
		needs: { pumpkin: 3 },
		fast: 80,
		after: "wood-8",
		unlocks: "basket"
	},
	{
		id: "night-guests",
		title: "Нічні гості",
		text: "Староста Петро каже: по стежках ходять гобліни з факелами. Вісім колод за день, і щоб робітник не здався.",
		needs: { wood: 8 },
		fast: 100,
		after: "pumpkin-3",
		unlocks: "tower",
		goblins: true
	},
	{
		id: "mixed-10-4",
		title: "Підвода для мірошника",
		text: "Мірошник лагодить млин: десять колод і чотири гарбузи за один день.",
		needs: {
			wood: 10,
			pumpkin: 4
		},
		fast: 110,
		after: "night-guests",
		unlocks: "longDay"
	},
	{
		id: "wood-20",
		title: "Ліс на нову хату",
		text: "Громада будує хату вчительці: двадцять колод за день.",
		needs: { wood: 20 },
		fast: 140,
		after: "mixed-10-4",
		unlocks: "cart"
	},
	{
		id: "mowers",
		title: "Обід для косарів",
		text: "Косарі в полі до вечора: шість гарбузів за день.",
		needs: { pumpkin: 6 },
		fast: 110,
		after: "wood-20",
		unlocks: "pen"
	},
	{
		id: "school",
		title: "Гарбузи для школи",
		text: "Учителька Ганна готує свято врожаю: вісім гарбузів за день. За це вона дасть підзорну трубу, з якою видно, де щось лежить.",
		needs: { pumpkin: 8 },
		fast: 120,
		after: "mowers",
		unlocks: "spyglass"
	},
	{
		id: "stew",
		title: "Юшка на свято",
		text: "Кухар Остап просить три шматки м'яса за день. Гарбуз з грядки неси не в комору, а вівцям.",
		needs: { meat: 3 },
		fast: 130,
		after: "mowers",
		unlocks: "mine"
	},
	{
		id: "bridge",
		title: "Новий міст",
		text: "Громада будує міст: два злитки золота й вісім колод за день. Золото важке, тож по нього йди з порожніми руками.",
		needs: {
			gold: 2,
			wood: 8
		},
		fast: 140,
		after: "stew",
		unlocks: "workshop"
	},
	{
		id: "fair",
		title: "Віз на ярмарок",
		text: "Усього потроху: вісім колод, чотири гарбузи, два шматки м'яса й злиток золота за один день.",
		needs: {
			wood: 8,
			pumpkin: 4,
			meat: 2,
			gold: 1
		},
		fast: 150,
		after: "bridge",
		unlocks: "site"
	},
	{
		id: "count",
		title: "Облік комори",
		text: "Комірник Іван лічить запас: дванадцять колод і чотири гарбузи за день. За це він дасть рахівницю, і програма знатиме, скільки чого в коморі.",
		needs: {
			wood: 12,
			pumpkin: 4
		},
		fast: 140,
		after: "fair",
		unlocks: "abacus"
	},
	{
		id: "bakery",
		title: "Борошно для пекарні",
		text: "Пекарка Марія просить чотири мірки борошна за день. Гарбузи неси не в хату, а на млин у лівому нижньому куті: «віднести на склад» там мелить їх. «Тут склад?» на млині каже «ні».",
		needs: { flour: 4 },
		fast: 140,
		after: "count",
		building: "mill"
	},
	{
		id: "two",
		title: "Двоє на хуторі",
		text: "Староста хоче побачити, як працюють двоє: шістнадцять колод і вісім гарбузів за день. У Тараса своя програма: нехай один рубає, а другий носить гарбузи, і кожен щось принесе в комору.",
		needs: {
			wood: 16,
			pumpkin: 8
		},
		fast: 110,
		after: "count",
		building: "helper",
		crew: true
	},
	{
		id: "tally",
		title: "Облік ходок",
		text: "Комірник записує кожну ходку. Дванадцять колод за день, і наприкінці дня змінна «ходки» має показати, скільки разів робітник відніс речі в комору.",
		needs: { wood: 12 },
		fast: 130,
		after: "fair",
		tally: "ходки",
		unlocks: "book"
	},
	{
		id: "carpenter",
		title: "Підряд теслі",
		text: "Тесля дивиться і на креслення: дванадцять колод і вісім гарбузів за день, а в програмі свій блок з параметром, який кличуть з різними числами.",
		needs: {
			wood: 12,
			pumpkin: 8
		},
		fast: 150,
		after: "tally",
		ownBlock: true
	},
	{
		id: "garden-field",
		title: "Сад і поле",
		text: "Мірошник хоче і гарбузи, і дрова: по десять за день. Обходи схожі, тож хай програма кличе блоки з Книги команд, а не визначає їх заново.",
		needs: {
			wood: 10,
			pumpkin: 10
		},
		fast: 150,
		after: "carpenter",
		fromBook: true,
		bookPage: true
	}
];
/** What an order asks besides the yield, in the words of its card. */
var orderRules = (order) => [
	...order.tally === void 0 ? [] : [`змінна «${order.tally}» наприкінці дня дорівнює кількості ходок до комори`],
	...order.ownBlock === true ? ["свій блок з параметром, викликаний з різними числами"] : [],
	...order.fromBook === true ? ["виклик блоку з Книги команд, не визначеного в програмі заново"] : [],
	...order.crew === true ? [`і робітник, і ${HELPER_NAME} щось приносять у комору`] : []
];
/**
* What a day missed of the order's rules besides the yield, for the student: empty when the day keeps them. The tally
* counts each «віднести на склад» that put something in the barn.
*/
var orderMisses = (order, report, language = "blocks") => {
	const misses = [];
	if (order.tally !== void 0) {
		const value = report.variables?.[order.tally];
		const trips = report.trips ?? 0;
		if (value === void 0) misses.push(language === "python" ? `Немає змінної ${order.tally}: задай ${order.tally} = 0 на початку і додавай 1 після кожного hero.store().` : `Немає змінної «${order.tally}»: створи її в «Змінні», задай 0 на початку і змінюй на 1 після кожного «віднести на склад».`);
		else if (Number(value) !== trips) misses.push(`Змінна «${order.tally}» наприкінці дня: ${value}, а ходок до комори було ${trips}.`);
	}
	if (order.ownBlock === true && report.ownBlock !== true) misses.push(language === "python" ? "Потрібна своя функція з параметром, наприклад def пройти(кроки):, і виклики з різними числами." : "Потрібен свій блок з параметром («Створити блок»), і виклики з різними числами.");
	if (order.crew === true) {
		const [worker, helper] = report.workers ?? [report];
		if (worker !== void 0 && totalOf(worker.stored) === 0) misses.push("Робітник за день нічого не приніс у комору: подивись його програму.");
		if (helper === void 0 || totalOf(helper.stored) === 0) misses.push(`${HELPER_NAME} за день нічого не приніс у комору: напиши програму і для нього, на вкладці «${HELPER_NAME}».`);
	}
	if (order.fromBook === true && report.fromBook !== true) misses.push(language === "python" ? "Виклич функцію з Книги команд і не пиши для неї свій def: вона вже визначена." : "Виклич блок з Книги команд («Мої блоки → З книги») і не визначай його в програмі заново.");
	return misses;
};
/** The orders the student can take now: not done yet, and the one before them is done. */
var openOrders = (state) => FARM_ORDERS.filter((o) => (state.orders[o.id] ?? 0) === 0 && (o.after === void 0 || (state.orders[o.after] ?? 0) > 0) && (o.building === void 0 || isBuilt(state, o.building)));
/** The turn after which the barn first held what the order needs, or null when it never did that day. */
var metAt = (report, needs) => {
	const i = report.byTurn.findIndex((a) => RESOURCES.every((r) => (a[r] ?? 0) >= (needs[r] ?? 0)));
	return i < 0 ? null : i + 1;
};
/** Days an order is checked on, and on how many more for «Універсально». */
var ORDER_DAYS = 3;
var UNIVERSAL_DAYS = 5;
var ORDER_GRADES = [
	"Не виконано",
	"Виконано",
	"Ефективно",
	"Універсально"
];
/**
* Checks an order with the student's program: it must bring the yield on three different days, from the next working
* day on, so a program that remembers one morning does not pass. «Ефективно» asks for it within `fast` turns, and
* «Універсально» asks the same on five days of a farm with one more tree.
*/
var checkOrder = (state, order, code, blocks) => {
	const days = (s, n) => Array.from({ length: n }, (_, i) => {
		const day = state.day + i;
		return runFarmDay(s, code, blocks, day, order.goblins === true || goblinDay(s, day)).report;
	});
	const kept = (r) => orderMisses(order, r).length === 0;
	const reports = days(state, 3);
	const at = reports.map((r) => metAt(r, order.needs));
	if (at.some((t) => t === null) || !reports.every(kept)) return {
		grade: 0,
		reports
	};
	if (at.some((t) => t !== null && t > order.fast)) return {
		grade: 1,
		reports
	};
	const bigger = {
		...state,
		trees: Math.min(8, treesOf(state) + 1)
	};
	if (bigger.trees === treesOf(state)) return {
		grade: 3,
		reports
	};
	return {
		grade: days(bigger, 5).every((r) => metAt(r, order.needs) !== null && kept(r)) ? 3 : 2,
		reports
	};
};
/** The farm after an order was checked: its best grade, and what it opens. */
var recordOrder = (state, order, grade) => {
	if (grade <= (state.orders[order.id] ?? 0)) return state;
	const unlocked = order.unlocks !== void 0 && !state.unlocked.includes(order.unlocks) ? [...state.unlocked, order.unlocks] : state.unlocked;
	return {
		...state,
		orders: {
			...state.orders,
			[order.id]: grade
		},
		unlocked
	};
};
/** What one more tree costs: the price grows with the forest, so a better program pays more than more days. */
var treePrice = (state) => {
	const n = treesOf(state) - 3 + 1;
	return {
		...NO_AMOUNTS,
		wood: 10 * n,
		pumpkin: has(state, "beds") ? 3 * n : 0
	};
};
var canPlantTree = (state) => treesOf(state) < 8 && RESOURCES.every((r) => (state.stock[r] ?? 0) >= treePrice(state)[r]);
/** One more tree, and one more bed under it, paid from the barn. */
var plantTree = (state) => {
	if (!canPlantTree(state)) return state;
	const price = treePrice(state);
	return {
		...state,
		trees: treesOf(state) + 1,
		stock: RESOURCES.reduce((s, r) => ({
			...s,
			[r]: s[r] - price[r]
		}), amountsOf(state.stock))
	};
};
/** Whether a level is a day of the farm (its id). */
var isFarmLevel = (levelId) => /^farm-\d+$/.test(levelId);
/** All the barn held after a day, both resources together: the height of a bar in the chart of the report. */
var totalOf = (amounts) => RESOURCES.reduce((sum, r) => sum + amounts[r], 0);
/**
* What to improve after a working day, in the words of the report: the turns spent for nothing, what was left in the
* hands, a program that stopped before the evening. At most three tips, the most useful first.
*
* `blocks`: the palette of the day. A tip names only the commands the student has; on the first days, before the
* loops and the questions open, it says what to do in other words.
*/
var farmTips = (report, capacity, language = "blocks", blocks) => {
	const py = language === "python";
	const can = (b) => blocks === void 0 || blocks.includes(b);
	const tips = [];
	if (report.stopped === "defeated") tips.push(`Гобліни здолали робітника: ${py ? "if hero.enemy_ahead(): hero.attack()" : "«якщо попереду ворог? то вдарити»"} перед кожним кроком.`);
	else if (report.stopped === "crashed") tips.push(can("wallAhead") ? `Робітник урізався в ${report.goblins > 0 ? "паркан або в гобліна" : "паркан"}: перед кроком спитай ${py ? "hero.wall_ahead()" : "«попереду стіна?»"}${report.goblins > 0 ? py ? " і hero.enemy_ahead()" : " і «попереду ворог?»" : ""}.` : `Робітник урізався в паркан: порахуй клітинки стежки й поверни там, де вона повертає.`);
	else if (report.used < report.turns && report.stopped === null) tips.push(can("forever") ? `Програма закінчилась на ході ${report.used} з ${report.turns}: ${py ? "загорни роботу в while True" : "загорни роботу в «завжди»"}, щоб робітник працював до вечора.` : `Програма закінчилась на ході ${report.used} з ${report.turns}: ходів ще багато, допиши команди, щоб робітник приніс більше.`);
	const left = totalOf(report.carried);
	if (left > 0) tips.push(`Наприкінці дня в руках лишилось ${left}: це пропало. Неси в комору, щойно руки повні (${capacity}).`);
	if (report.idle > 0) tips.push((report.idleFeed ?? 0) > 0 ? `Ходів дарма: ${report.idle}, з них ${report.idleFeed} ${py ? "hero.feed()" : "«нагодувати»"} без гарбуза в руках або коли вівці ще їли. Годуй, лише коли ${py ? "hero.sheep_hungry()" : "«вівці голодні?»"} і в руках є гарбуз.` : `Ходів дарма: ${report.idle}. ${py ? "hero.collect()" : "«Взяти»"} на порожній клітинці теж забирає хід: ${can("onCrystal") ? `спершу спитай ${py ? "hero.item_here()" : "«тут щось є?»"}` : "бери лише там, де лежить колода"}.`);
	return tips.slice(0, 3);
};
// src/core/journal.ts
/** The days the journal keeps: older days leave it. */
var JOURNAL_DAYS = 60;
/** The logs of «Найшвидше 10 колод». */
var TEN_WOOD = 10;
/** FNV-1a, 32 bits, in hex: a print, not a secret. */
var hash = (text) => {
	let h = 0x811c9dc5;
	for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
	return (h >>> 0).toString(16).padStart(8, "0");
};
var DEF = /^def\s+([^\s(]+)\s*\(/u;
/** The code of a Python program without comments, empty lines and spaces at the end of lines. */
var codeLines = (source) => source.split("\n").map((l) => l.replace(/#.*$/, "").trimEnd()).filter((l) => l.trim() !== "");
/** The functions a Python program calls by name: «пройти(», but not «hero.move(» or a def. */
var pythonCalls = (lines) => new Set(lines.filter((l) => !DEF.test(l.trim())).flatMap((l) => [...l.matchAll(/(?<![.\p{L}\p{N}_])([\p{L}_][\p{L}\p{N}_]*)\s*\(/gu)].map((m) => m[1] ?? "")));
/** The print, size and own blocks of a program. `level` is the day it ran, `book` the words of the pages of the book. */
var programPrint = (level, code, book) => {
	if (code.language === "python") {
		const lines = codeLines(code.source);
		const own = lines.flatMap((l) => DEF.exec(l.trim())?.[1] ?? []);
		const calls = pythonCalls(lines);
		return {
			language: "python",
			print: hash(lines.join("\n")),
			size: lines.length,
			own,
			book: book.filter((b) => calls.has(b) && !own.includes(b))
		};
	}
	const plain = {
		...level,
		library: []
	};
	const checked = checkProgram(plain, code.program);
	const defined = definedBlocks(code.program);
	const called = calledBlocks(code.program).filter((p) => !defined.includes(p));
	return {
		language: "blocks",
		print: hash(programSource(plain, code.program)),
		size: "blocks" in checked ? checked.blocks : 0,
		own: defined.map(procedureTitle),
		book: called.map(procedureTitle).filter((name) => book.includes(name))
	};
};
/** The record of a day for the journal. */
var journalEntry = (report, program) => {
	const ten = report.byTurn.findIndex((a) => a.wood >= 10);
	return {
		day: report.day,
		stored: report.stored,
		used: report.used,
		turns: report.turns,
		idle: report.idle,
		trips: report.trips ?? 0,
		goblins: report.goblins,
		beaten: report.beaten,
		tenWoodAt: ten < 0 ? null : ten + 1,
		...program,
		helper: report.workers?.[1]?.stored ?? null
	};
};
/**
* The record of a day the student ended on the farm `state`, with the program that ran: the page calls it at «Завершити
* день», before the day changes.
*/
var dayRecord = (state, report, code, blocks) => {
	const level = {
		...farmDay(state, blocks, report.day),
		library: state.book ?? []
	};
	const worker = "worker" in code ? code.worker : code;
	const book = worker.language === "python" ? bookSignatures(level).map((s) => s.slice(0, s.indexOf("("))) : (state.book ?? []).flatMap((p) => pageInfo(p)?.name ?? []);
	const own = programPrint(level, worker, book);
	if (!("worker" in code)) return journalEntry(report, own);
	const helper = programPrint(level, code.helper, book);
	return journalEntry(report, {
		...own,
		print: hash(`${own.print}+${helper.print}`),
		size: own.size + helper.size,
		own: [.../* @__PURE__ */ new Set([...own.own, ...helper.own])],
		book: [.../* @__PURE__ */ new Set([...own.book, ...helper.book])]
	});
};
/** The journal with the day: a day already there is written over, and only the last `JOURNAL_DAYS` stay. */
var writeDay = (journal, entry) => [...journal.filter((e) => e.day !== entry.day), entry].sort((a, b) => a.day - b.day).slice(-60);
/** All that a day put in the barn. */
var harvestOf = (entry) => RESOURCES.reduce((sum, r) => sum + entry.stored[r], 0);
var average = (values) => Math.round(values.reduce((s, v) => s + v, 0) / Math.max(1, values.length));
/** The programs of the journal, in order. A program the student came back to after another counts again. */
var programRuns = (journal) => {
	const groups = [];
	for (const entry of journal) {
		const last = groups.at(-1);
		if (last !== void 0 && last[0]?.print === entry.print && last[0].language === entry.language) last.push(entry);
		else groups.push([entry]);
	}
	return groups.map((days, i) => {
		const first = days[0];
		return {
			number: i + 1,
			days: days.map((d) => d.day),
			language: first.language,
			size: first.size,
			own: first.own,
			book: first.book,
			harvest: average(days.map(harvestOf)),
			idle: average(days.map((d) => d.idle)),
			trips: average(days.map((d) => d.trips))
		};
	});
};
var best = (journal, value, better) => journal.reduce((found, e) => {
	const v = value(e);
	if (v === null) return found;
	if (found === null || better(v, found.value)) return {
		value: v,
		days: [e.day]
	};
	return v === found.value ? {
		...found,
		days: [...found.days, e.day]
	} : found;
}, null);
/** «Рекорди»: the most in the barn, the fastest 10 logs, the fewest idle turns in a whole working day, the most trips. */
var journalRecords = (journal) => ({
	harvest: best(journal, (e) => harvestOf(e) > 0 ? harvestOf(e) : null, (a, b) => a > b),
	tenWood: best(journal, (e) => e.tenWoodAt, (a, b) => a < b),
	idle: best(journal, (e) => e.used === e.turns && harvestOf(e) > 0 ? e.idle : null, (a, b) => a < b),
	trips: best(journal, (e) => e.trips > 0 ? e.trips : null, (a, b) => a > b)
});
/** The records the newest day set, for «Рекорд!» in the report of the day: those it reached alone. */
var newRecords = (journal) => {
	const last = journal.at(-1);
	if (last === void 0 || journal.length < 2) return [];
	const records = journalRecords(journal);
	return Object.keys(records).filter((k) => {
		const r = records[k];
		return r !== null && r.days.length === 1 && r.days[0] === last.day;
	});
};
export { ARGUMENT_OPCODE, BASKET, BED_ITEM, BOOK_ID_PREFIX, BOOK_PAGES, BOSS_HP, BUILDINGS, CALL_OPCODE, CART, CHANGE_OPCODE, COMPARISON_OPCODES, COUNTER_ID, COUNTER_NAME, CRAFTS, DAY_TURNS, DEFAULT_FEED_TURNS, DEFAULT_GROW_TURNS, DEFAULT_HEARTS, DEFAULT_PROCEDURE, DEFAULT_SIGHT, DEFINITION_OPCODE, ESTATE_PROCEDURE, ESTATE_START_DAYS, ESTATE_UPGRADES, FARMHOUSE, FARM_LADDER, FARM_ORDERS, FARM_UNLOCKS, FASTER_LEVEL, FASTER_PUMPKIN_GROW, FASTER_WOOD_REGROW, FEED_ITEM, FIRST_TRY_XP, FLOUR, FLOWERS, FULL_DAY_COINS, GOBLIN_EVERY, GOLD_REGROW, GRASS, GRASS_VARIANTS, HANDS, HEAVY_ITEM, HELPER_NAME, HELPER_NAME_OF, HEN_HOUSE, HEROES, HERO_ACTIONS, HERO_BLOCKS, HERO_COLOR, HERO_EXTENSION_ID, HERO_LEVELS, HERO_NAME, HERO_SENSORS, ITEM_FIELD, ITEM_NAMES, JOURNAL_DAYS, LADDER_DONE, LONG_DAY_TURNS, MAP_LIMITS, MAX_ACTIONS, MAX_ADVICE, MAX_CRAFT_LEVEL, MAX_FIELDS, MAX_FRAMES, MAX_MOVE_STEPS, MAX_OUTPUT_LINES, MAX_PASSES, MAX_PIECES, MAX_PROGRAM_BLOCKS, MAX_PY_DEPTH, MAX_PY_STEPS, MAX_SAY, MAX_SOURCE_LENGTH, MAX_STEPS, MAX_TREES, NEW_ESTATE, NEW_FARM, NO_AMOUNTS, ORDER_DAYS, ORDER_GRADES, PALETTE_ORDER, PIECES_STAR_CAP, PRODUCE_COINS, PROTOTYPE_OPCODE, PUMPKIN_GROW, PYTHON_METHODS, RESOURCES, RESOURCE_NAMES, SET_OPCODE, SHEEP_EAT, SHRUBS, SOLVE_LIMIT, SPYGLASS_RANGE, START_OPCODE, START_TREES, STAR_COINS, STAR_XP, STOCK_KINDS, STOCK_NAMES, SUNNYSIDE_TERRAIN, SUNNYSIDE_TILESET, TEN_WOOD, TIER_COINS, TIER_XP, TILED_TILE, TOOL_LEVEL, TOWER_RANGE, TROUGH_ITEM, UNIVERSAL_DAYS, VARIABLE_OPCODE, VARIABLE_PRIMITIVE, WOOD_REGROW, actionOfOpcode, adviseRun, allGoalsMet, allowedOpcodes, amountText, amountsOf, applyAction, asWorker, assetRef, assetRefsOf, atFinish, atSite, atStorehouse, bedEmpty, blocksRun, bookSignatures, bookSize, brokenProgram, brokenSource, buildProgram, buildable, buildingNow, buildingOf, buyUpgrade, calledBlocks, calledWithDifferentValues, canBuyHero, canBuyUpgrade, canContinue, canPlantTree, canStartDay, carrotFrames, cellAhead, cellKey, chapterLabel, chapterLevels, chapterOf, chapters, checkLevel, checkOrder, checkProgram, chooseBuilding, cleanBook, clipDuration, clipFrames, clipIndices, coinGain, coinsFor, collectText, combineFields, comparisonOfOpcode, continuedResult, courseChapters, craftBlocks, craftLevel, craftLevelOf, craftProgress, craftUps, crewReport, dayRecord, definedBlocks, definitions, describeGoal, emptyLayer, emptyMap, enemiesLeft, enemyAhead, enemyAt, enemyOf, estateDay, estateDays, estateHarvest, estateLook, estatePalette, estateSeason, farmCapacity, farmDay, farmPalette, farmReport, farmTips, farmTurns, fieldCount, finishDay, frameAt, frameIndexAt, frameRect, gateOpen, gatesOpen, goalMet, goalStatus, goblinDay, handsFull, harvestOf, has, heroAct, heroAction, heroBlockText, heroCount, heroLevelOf, heroOpen, heroSense, heroesCost, iconFrame, isAlive, isBuilt, isClosedGate, isEstateLevel, isFarmLevel, isFatal, isFirstChapter, isItemKind, isNumberShadow, isPiece, isPythonStartChapter, isStockKind, isWall, itemAhead, itemCount, itemIs, itemMenu, itemOfField, joinPrograms, joinSources, journalEntry, journalRecords, judgeField, judgeFields, judgeProgram, judgePython, judgePythonField, judgePythonFields, kindAt, ladderBlocks, ladderFullWood, ladderStep, layerTiles, levelCoins, levelFields, levelFromTiled, levelSource, levels, leverOn, leversOf, linesBefore, linkIssues, maxXp, metAt, newRecords, newSession, onCrystal, onLever, opcodeOf, opcodesOf, openOrders, orderMisses, orderRules, packProblems, packsOf, pageInfo, pageOf, pagesUsed, paletteActions, paletteIssues, parseAssetRef, parseMap, partsOf, pieceBlockId, piecesStars, plainRoute, plantTree, priceText, proccodeOf, procedureName, procedureTitle, producedOf, programPrint, programRuns, programSource, pumpkinGrowOf, pythonLevels, pythonMethodsOf, pythonRun, pythonSolutions, pythonStartChapters, randomOf, readProgram, recordOrder, resizeMap, restClip, ripeAhead, runAlone, runCrew, runFarmCrew, runFarmDay, scriptCount, seesInLine, sensorOfOpcode, setTile, sheepHungry, soloStage, solutionProgram, solutionSource, solutions, solveLevel, speaksTo, starsFor, startWorld, stockOf, stockOfField, storyIssues, sunnysideTile, tearPage, terrainTiles, tileAt, tilemapFor, tilemapIssues, tilemapView, tilesOfKind, toPython, totalOf, trapAhead, treePrice, upgradeCount, upgradesCost, variableId, walkClip, wallAhead, walletOf, withLibrary, woodAhead, woodRegrowOf, worldTurn, writeDay, writePage, xpFor, xpGain };
