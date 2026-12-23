import { useCallback, useMemo, useRef, useState } from "react";
import { G as procedureName, d as HERO_NAME, h as pythonMethodsOf, x as COUNTER_NAME } from "./theme-DN9WymFe.js";
import { A as joinSources, D as useFields, E as useFullScreen, F as crewReport, I as farmReport, J as combineFields, L as runFarmCrew, P as HELPER_NAME_OF, R as judgePythonFields, X as brokenSource, _ as setAssetBase, a as gradePieces, b as heroOpen, c as usePlayer, d as farmRewardOf, f as harvestRewardOf, g as loadPackList, h as loadPack, i as PiecesBar, j as linesBefore, l as frameIndexAt, m as RichText, n as Boxes, o as usePieces, p as rewardOf, q as estateHarvest, r as JOIN_TIP, s as GameScreen, t as CrewTabs, u as Verdict, v as HEROES, x as heroesCost, y as canBuyHero } from "./CrewTabs-CzdALK4M.js";
import { t as CodeEditor } from "./python-B9lJLY9T.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/ui/Lesson.tsx
/**
* The lesson of a level over the code: what the new idea is, in a few short paragraphs, and an example to read.
* It opens with the level and folds away on the first run, so the code gets the room; a tap opens it again.
*/
var Lesson = ({ lesson, open, onToggle }) => /* @__PURE__ */ jsxs("details", {
	className: "eb-lesson",
	open,
	onToggle: (e) => onToggle(e.currentTarget.open),
	children: [/* @__PURE__ */ jsxs("summary", { children: [
		/* @__PURE__ */ jsx("span", {
			className: "eb-lesson-mark",
			"aria-hidden": "true",
			children: "?"
		}),
		"Урок: ",
		lesson.title
	] }), /* @__PURE__ */ jsxs("div", {
		className: "eb-lesson-body",
		children: [lesson.text.map((line) => /* @__PURE__ */ jsx("p", { children: /* @__PURE__ */ jsx(RichText, { text: line }) }, line)), /* @__PURE__ */ jsx("pre", {
			className: "eb-lesson-example",
			"aria-label": "Приклад коду",
			children: lesson.example
		})]
	})]
});
// src/ui/EduPython.tsx
/** The code a level opens with when there is no saved program. */
var starterSource = () => `# Напиши команди для героя, кожну з нового рядка.\n${HERO_NAME}.move()\n`;
/** The code of the helper's tab when the app has none. */
var helperStarter = (name) => `# Команди для ${name}, кожна з нового рядка. Він починає в правому верхньому куті.\n${HERO_NAME}.move()\n`;
/** What the editor holds after «Продовжити звідси»: the next piece starts empty. */
var NEXT_PIECE = "# Продовжуй звідси\n";
/** A line of the joined program as a line of the piece in the editor, or null when it is in an earlier piece. */
var pieceLine = (line, before) => line === null || line === void 0 || line <= before ? null : line - before;
/** A Python name for the custom block of the level: «мій блок» becomes мій_блок. */
var functionName = (level) => procedureName(level).replace(/[^\p{L}\p{N}_]+/gu, "_");
/**
* Lines of Python that the palette of a level adds besides the hero's methods: its loops, branches and the rest.
* A condition is a question the level has, the finish first.
*/
var snippetsOf = (level, methods) => {
	const sensors = methods.filter((m) => m.sensor !== void 0);
	const ask = (preferred) => `${HERO_NAME}.${(sensors.find((m) => m.name === preferred) ?? sensors[0])?.name ?? "wall_ahead"}()`;
	const name = functionName(level);
	const all = [
		{
			block: "repeat",
			code: "for i in range(3):",
			doc: "Повторити 3 рази те, що зсунуто нижче."
		},
		{
			block: "repeatUntil",
			code: `while not ${ask("at_finish")}:`,
			doc: "Повторювати, поки умова не стане правдою."
		},
		{
			block: "forever",
			code: "while True:",
			doc: "Повторювати завжди."
		},
		{
			block: "if",
			code: `if ${ask("wall_ahead")}:`,
			doc: "Якщо умова правда, зробити те, що зсунуто нижче."
		},
		{
			block: "ifElse",
			code: "else:",
			doc: "Інакше: що робити, коли умова не правда."
		},
		{
			block: "counter",
			code: `${COUNTER_NAME} = 0`,
			doc: "Змінна-лічильник."
		},
		{
			block: "procedure",
			code: `def ${name}():`,
			doc: `Своя функція: її команди зсунуті нижче, виклик — ${name}().`
		},
		{
			block: "procedure",
			code: `${name}()`,
			doc: `Виклик своєї функції: напиши її ім'я з дужками в головній програмі, і вона виконає всі команди визначення.`
		},
		{
			block: "variables",
			code: "ходки = 0",
			doc: "Своя змінна: назва каже, що в ній лежить. ходки += 1 додає один."
		},
		{
			block: "myBlocks",
			code: "def пройти(кроки):",
			doc: "Своя функція з параметром: пройти(3) і пройти(5) роблять різне."
		},
		{
			block: "myBlocks",
			code: "пройти(3)",
			doc: "Виклик функції з параметром: у дужках кажеш, скільки разів чи на скільки."
		}
	];
	const ideas = level.uses ?? [];
	const pythonOnly = [
		{
			shown: ideas.includes("print") || level.prints !== void 0,
			code: "print(\"Привіт!\")",
			doc: "Надрукувати текст під кодом."
		},
		{
			shown: ideas.includes("input") && !ideas.includes("float"),
			code: "int(input(\"Скільки?\"))",
			doc: "Спитати й зробити з відповіді ціле число."
		},
		{
			shown: ideas.includes("float"),
			code: "float(input(\"Скільки?\"))",
			doc: "Спитати й зробити з відповіді дробове число."
		}
	];
	return [...all.filter((s) => level.blocks.includes(s.block)), ...pythonOnly.filter((s) => s.shown)];
};
var EduPython = ({ level, skin = "ninja", large = false, source, speed = 400, xp, estate, farm, onComplete, onSourceChange, onMap, onNext, onLevel, progress, onSkinChange, coins, ownedHeroes, onBuyHero }) => {
	const { fields, index: fieldIndex, setIndex: setFieldIndex, runs, setRuns, field, start } = useFields(level);
	const methods = useMemo(() => pythonMethodsOf(level.blocks), [level]);
	const snippets = useMemo(() => snippetsOf(level, methods), [level, methods]);
	const [result, setResult] = useState(null);
	const onEndRef = useRef(null);
	const player = usePlayer(speed, () => onEndRef.current?.());
	const [phase, setPhase] = useState({ kind: "edit" });
	const [verdictOpen, setVerdictOpen] = useState(true);
	const { rootRef, full, toggleFull } = useFullScreen();
	const failedRef = useRef(0);
	const editorRef = useRef(null);
	const initial = useRef(source ?? level.starter ?? brokenSource(level) ?? starterSource());
	const [lessonOpen, setLessonOpen] = useState(true);
	const helper = farm?.helper;
	const [tab, setTab] = useState("worker");
	const tabRef = useRef("worker");
	const codes = useRef({
		worker: initial.current,
		helper: helper?.source ?? helperStarter("Тараса")
	});
	/** How many steps of the level's ladder of hints the student has opened. */
	const [hintStep, setHintStep] = useState(0);
	const { done, ref: doneRef, setDone } = usePieces(level);
	const offset = done === null ? 0 : linesBefore(done.pieces);
	const { seek, restart } = player;
	const reset = useCallback(() => {
		onEndRef.current = null;
		seek(0);
		setResult(null);
		setRuns(null);
		setPhase({ kind: "edit" });
	}, [seek, setRuns]);
	const run = useCallback(() => {
		const editor = editorRef.current;
		if (editor === null) return;
		reset();
		setPhase({ kind: "running" });
		setLessonOpen(false);
		const piece = editor.read();
		codes.current[tabRef.current] = piece;
		const before = doneRef.current;
		const code = helper !== void 0 ? codes.current.worker : before === null ? piece : joinSources([...before.pieces, piece]);
		const lines = before === null ? 0 : linesBefore(before.pieces);
		const fieldRuns = helper !== void 0 ? [runFarmCrew(level, {
			worker: {
				language: "python",
				source: code
			},
			helper: {
				language: "python",
				source: codes.current.helper
			}
		})] : judgePythonFields(level, code);
		const graded = gradePieces(level, combineFields(fieldRuns), before, large, "python");
		const result = graded.full;
		const errorAt = pieceLine(graded.shown.line, lines);
		const { line: _line, ...rest } = graded.shown;
		const shown = errorAt === null ? rest : {
			...rest,
			line: errorAt
		};
		const firstTry = failedRef.current === 0 && graded.pieces === 1;
		if (!result.passed) failedRef.current += 1;
		const harvest = estate === void 0 ? null : estateHarvest(estate.day, result, graded.pieces);
		const firstRun = fieldRuns[0];
		const dayReport = farm === void 0 || firstRun === void 0 ? null : (helper === void 0 ? farmReport : crewReport)(level, firstRun, farm.day);
		const { runXp, runCoins, reward } = dayReport !== null ? farmRewardOf(dayReport, firstTry, xp) : harvest === null || estate === void 0 ? rewardOf(level, result, firstTry, xp, coins) : harvestRewardOf(harvest, estate, firstTry, xp, coins);
		onEndRef.current = () => {
			setPhase({
				kind: "done",
				result: shown,
				reward,
				advice: graded.capped ? [JOIN_TIP] : [],
				full: result,
				piece,
				canGoOn: graded.canGoOn
			});
			setVerdictOpen(true);
			onComplete?.({
				levelId: level.id,
				passed: result.passed,
				stars: result.stars,
				size: result.blocks,
				reason: result.reason,
				source: code,
				pieces: graded.pieces,
				firstTry,
				xp: runXp,
				coins: runCoins,
				harvest,
				farm: dayReport
			});
		};
		setRuns(fieldRuns);
		setFieldIndex(result.field ?? 0);
		setResult(shown);
		restart(shown.frames.length);
	}, [
		level,
		large,
		onComplete,
		reset,
		restart,
		setFieldIndex,
		setRuns,
		xp,
		coins,
		estate,
		farm,
		doneRef,
		helper
	]);
	const pickTab = useCallback((next) => {
		const editor = editorRef.current;
		if (editor === null || next === tabRef.current) return;
		codes.current[tabRef.current] = editor.read();
		tabRef.current = next;
		setTab(next);
		editor.api.replace(codes.current[next]);
	}, []);
	const goOn = useCallback(() => {
		if (phase.kind !== "done" || !phase.canGoOn) return;
		setDone({
			pieces: [...done?.pieces ?? [], phase.piece],
			frames: phase.full.frames.length,
			world: phase.full.world,
			blocks: phase.full.blocks
		});
		reset();
		editorRef.current?.api.replace(NEXT_PIECE);
	}, [
		phase,
		done,
		setDone,
		reset
	]);
	const joinPieces = useCallback(() => {
		const editor = editorRef.current;
		if (done === null || editor === null) return;
		const joined = joinSources([...done.pieces, editor.read()]);
		setDone(null);
		reset();
		editor.api.replace(joined);
	}, [
		done,
		setDone,
		reset
	]);
	const dropPieces = useCallback(() => {
		setDone(null);
		reset();
	}, [setDone, reset]);
	const pickField = useCallback((i) => {
		setFieldIndex(i);
		const run = runs?.[i];
		if (run === void 0) return;
		onEndRef.current = null;
		setVerdictOpen(false);
		setResult(run);
		restart(run.frames.length);
	}, [
		restart,
		runs,
		setFieldIndex
	]);
	const atEnd = result !== null && player.time >= result.frames.length;
	const playing = result === null || atEnd ? void 0 : result.frames[frameIndexAt(result.frames, player.time)];
	const runLine = playing === void 0 ? null : tab === "helper" ? playing.crew?.[0]?.line ?? null : pieceLine(playing.line, offset);
	const helperRun = result?.workers?.[1];
	const errorLine = !atEnd || result?.reason !== "badProgram" ? null : tab === "helper" ? helperRun?.reason === "badProgram" ? helperRun.line ?? null : null : result.workers?.[0]?.reason === "badProgram" || helperRun === void 0 ? result.line ?? null : null;
	const output = phase.kind === "done" ? phase.result.output ?? [] : [];
	const boxes = result === null || tab === "helper" ? [] : atEnd ? result.boxes ?? result.frames.at(-1)?.boxes ?? [] : result.frames[frameIndexAt(result.frames, player.time)]?.boxes ?? [];
	const onReady = useCallback((api, read) => {
		editorRef.current = {
			api,
			read
		};
	}, []);
	const onChange = useCallback((code) => {
		if (tabRef.current === "helper") helper?.onSourceChange?.(code);
		else if (doneRef.current === null) onSourceChange?.(code);
	}, [
		onSourceChange,
		doneRef,
		helper
	]);
	const navigation = {
		onMap,
		onLevel,
		progress,
		onSkinChange,
		ownedHeroes,
		onBuyHero
	};
	const xpTotal = phase.kind === "done" && phase.reward.total !== null ? phase.reward.total : xp?.total;
	const coinsTotal = coins?.total;
	return /* @__PURE__ */ jsxs(GameScreen, {
		rootRef,
		className: [
			"eb-root",
			"eb-python",
			large ? "eb-large" : "",
			full ? "eb-full" : ""
		].filter(Boolean).join(" "),
		level: field,
		start: done?.world ?? start,
		result,
		player,
		skin,
		running: phase.kind === "running",
		editing: phase.kind === "edit",
		full,
		xpTotal,
		coinsTotal,
		navigation,
		editorTitle: helper === void 0 ? "Код героя" : tab === "helper" ? `Код ${HELPER_NAME_OF}` : "Код робітника",
		fields: fields.length > 1 ? {
			count: fields.length,
			index: fieldIndex,
			passed: runs?.map((r) => r.passed) ?? null,
			disabled: phase.kind === "running",
			onPick: pickField
		} : null,
		onRun: run,
		onReset: reset,
		onFull: toggleFull,
		verdict: phase.kind === "done" && verdictOpen && /* @__PURE__ */ jsx(Verdict, {
			level,
			result: phase.result,
			reward: phase.reward,
			advice: phase.advice,
			language: "python",
			onClose: () => setVerdictOpen(false),
			onNext,
			onContinue: phase.canGoOn ? goOn : void 0,
			hintStep,
			onHint: () => setHintStep((n) => n + 1),
			farmCapacity: farm?.capacity ?? 0
		}),
		children: [
			helper !== void 0 && /* @__PURE__ */ jsx(CrewTabs, {
				tab,
				helper: helper.name,
				disabled: phase.kind === "running",
				onPick: pickTab
			}),
			level.lesson !== void 0 && /* @__PURE__ */ jsx(Lesson, {
				lesson: level.lesson,
				open: lessonOpen,
				onToggle: setLessonOpen
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "eb-palette",
				role: "toolbar",
				"aria-label": "Команди рівня: натисни, щоб додати в код",
				children: [methods.map((m) => /* @__PURE__ */ jsxs("button", {
					type: "button",
					className: m.sensor === void 0 ? "eb-chip eb-chip-hero" : "eb-chip eb-chip-sense",
					title: m.doc,
					onClick: () => editorRef.current?.api.insert(`${HERO_NAME}.${m.name}()`),
					children: [
						HERO_NAME,
						".",
						m.signature
					]
				}, m.name)), snippets.map((s) => /* @__PURE__ */ jsx("button", {
					type: "button",
					className: "eb-chip eb-chip-code",
					title: s.doc,
					onClick: () => editorRef.current?.api.insert(s.code),
					children: s.code
				}, s.code))]
			}),
			/* @__PURE__ */ jsx(PiecesBar, {
				done,
				unit: [
					"команда",
					"команди",
					"команд"
				],
				onJoin: joinPieces,
				onRestart: dropPieces
			}),
			/* @__PURE__ */ jsx(CodeEditor, {
				initial: initial.current,
				methods,
				large,
				runLine,
				errorLine,
				onChange,
				onReady
			}),
			/* @__PURE__ */ jsx(Boxes, { boxes }),
			output.length > 0 && /* @__PURE__ */ jsx("pre", {
				className: "eb-output",
				"aria-label": "Що надрукувала програма",
				children: output.join("\n")
			})
		]
	});
};
export { EduPython, HEROES, canBuyHero, heroOpen, heroesCost, loadPack, loadPackList, setAssetBase, starterSource };
