import { isItemKind, isStockKind, ITEM_NAMES, STOCK_KINDS } from "../blocks.ts"
import type { Probe } from "../hero.ts"
import type { Action, StockKind } from "../world.ts"
import { HERO_NAME, MAX_MOVE_STEPS, PYTHON_METHODS, type PythonMethod } from "./api.ts"
import type { Body, Expr, Stmt, Target } from "./ast.ts"
import { makeBuiltins } from "./builtins.ts"
import { closest, PyError } from "./errors.ts"
import { KEYWORDS } from "./lexer.ts"
import {
  binary,
  compare,
  isCallable,
  isList,
  list,
  MAX_ITEMS,
  type PyFunction,
  type PyList,
  repr,
  TEXT_METHODS,
  type TextMethodName,
  toInt,
  truthy,
  typeName,
  type Value
} from "./values.ts"

/**
 * Runs the tree of a program. Synchronous and pure apart from the host, so the browser and the server get the same
 * run. Every statement and expression is a step; a program that takes too many stops, so an endless loop cannot
 * hang a tab or the server.
 */

/** Steps of the interpreter in one run. A course program needs a few thousand. */
export const MAX_PY_STEPS = 200_000
/** Functions running inside each other. */
export const MAX_PY_DEPTH = 100

/** What the program can reach outside itself: the hero, and the output of `print`. */
export interface PyHost {
  /** The hero acts. Throws `Halt` when the run is over. `globals` are the program's variables at this moment. */
  readonly act: (action: Action, line: number, globals: ReadonlyMap<string, Value>) => void
  readonly sense: (probe: Probe) => boolean
  /** «скільки ‹…› у коморі»: what lies in the barn now. */
  readonly count?: (kind: StockKind) => number
  /** Whether the level opens this method. */
  readonly allows: (method: PythonMethod) => boolean
  readonly print: (text: string) => void
  /** The next answer to `input()`, from the level. Throws a `PyError` when there is none. */
  readonly input: (prompt: string, line: number) => string
  /** Called once when the program stops, for any reason, with its variables at that moment. */
  readonly stopped?: (globals: ReadonlyMap<string, Value>) => void
  /** Called when the program calls one of its own functions that has parameters, with the values it got. */
  readonly called?: (name: string, args: ReadonlyArray<Value>) => void
  /** The things of the place besides the hero, with the methods of each: `{ bell: ["ring"] }`. */
  readonly tools?: PyTools
  /** The program calls a method of such a thing. `globals` are its variables at this moment. */
  readonly tool?: (call: PyToolCall, line: number, globals: ReadonlyMap<string, Value>) => Value
}

export type PyTools = Readonly<Record<string, ReadonlyArray<string>>>

/** `bell.ring("до")` as the host gets it. */
export interface PyToolCall {
  readonly tool: string
  readonly method: string
  readonly args: ReadonlyArray<Value>
}

/** The run stops with no error: the hero is done, or the program ran too long. */
export class Halt {
  constructor(readonly tooLong: boolean) {}
}

class BreakSignal {}
class ContinueSignal {}
class ReturnSignal {
  constructor(readonly value: Value) {}
}

interface Scope {
  readonly vars: Map<string, Value>
  readonly own: ReadonlySet<string>
}

const HERO: Value = { type: "hero" }
const METHOD_NAMES = PYTHON_METHODS.map((m) => m.name)

/** `"Привіт".upper()`: a text method gives a new text and leaves the old one as it was. */
const textCall = (name: TextMethodName, text: string, args: ReadonlyArray<Value>, line: number): Value => {
  if (args.length > 0) throw new PyError(`.${name}() нічого не приймає в дужках`, line)
  switch (name) {
    case "upper":
      return text.toUpperCase()
    case "lower":
      return text.toLowerCase()
    case "strip":
      return text.trim()
  }
}

/** The interpreter's work, step by step: it gives the turn away after each action of the hero (`ProgramSteps`). */
type Steps<T> = Generator<void, T, boolean>

/** Runs a program. It gives the turn away after each action, and stops (`Halt`) when resumed with true. */
export const execute = (program: Body, host: PyHost): Steps<void> => new Interpreter(host).run(program)

class Interpreter {
  private steps = 0
  private depth = 0
  private readonly globals = new Map<string, Value>([[HERO_NAME, HERO]])
  private readonly builtins: ReadonlyMap<string, Value>
  private scope: Scope | null = null

  constructor(private readonly host: PyHost) {
    this.builtins = makeBuiltins({ print: host.print, input: host.input })
  }

  *run(program: Body): Steps<void> {
    try {
      yield* this.block(program)
    } catch (signal) {
      if (signal instanceof BreakSignal || signal instanceof ContinueSignal) throw new PyError("break і continue працюють тільки всередині циклу", 1)
      if (signal instanceof ReturnSignal) throw new PyError("return працює тільки всередині функції", 1)
      throw signal
    } finally {
      this.host.stopped?.(this.globals)
    }
  }

  private tick() {
    if (++this.steps > MAX_PY_STEPS) throw new Halt(true)
  }

  // Statements

  private *block(body: Body): Steps<void> {
    for (const s of body) yield* this.statement(s)
  }

  private *statement(s: Stmt): Steps<void> {
    this.tick()
    switch (s.k) {
      case "expr":
        return yield* this.expressionStatement(s.expr)
      case "assign":
        return yield* this.assign(s.target, yield* this.eval(s.value))
      case "augassign": {
        const old = yield* this.eval(s.target)
        return yield* this.assign(s.target, binary(s.op, old, yield* this.eval(s.value), s.line))
      }
      case "if":
        return yield* this.block(truthy(yield* this.eval(s.test)) ? s.body : s.orelse)
      case "while":
        return yield* this.whileLoop(s)
      case "for":
        return yield* this.forLoop(s)
      case "def":
        return yield* this.assign({ k: "name", id: s.name, line: s.line }, { type: "function", def: s })
      case "return":
        if (this.scope === null) throw new PyError("return працює тільки всередині функції", s.line)
        throw new ReturnSignal(s.value === null ? null : yield* this.eval(s.value))
      case "break":
        throw new BreakSignal()
      case "continue":
        throw new ContinueSignal()
      case "global":
        if (this.scope === null) throw new PyError("global пишуть тільки всередині функції", s.line)
        return
      case "pass":
        return
    }
  }

  private *expressionStatement(expr: Expr): Steps<void> {
    const value = yield* this.eval(expr)
    if (expr.k !== "call" && isCallable(value)) {
      const shown = expr.k === "attribute" ? `${expr.object.k === "name" ? expr.object.id : HERO_NAME}.${expr.name}` : expr.k === "name" ? expr.id : "функцію"
      throw new PyError(`Щоб виконати ${shown}, додай дужки: ${shown}()`, expr.line)
    }
  }

  /** Runs a loop body. False when the loop must stop (`break`). */
  private *loopBody(body: Body): Steps<boolean> {
    try {
      yield* this.block(body)
    } catch (signal) {
      if (signal instanceof BreakSignal) return false
      if (!(signal instanceof ContinueSignal)) throw signal
    }
    return true
  }

  private *whileLoop(s: Extract<Stmt, { readonly k: "while" }>): Steps<void> {
    while (truthy(yield* this.eval(s.test))) {
      this.tick()
      if (!(yield* this.loopBody(s.body))) return
    }
  }

  private *forLoop(s: Extract<Stmt, { readonly k: "for" }>): Steps<void> {
    const iterable = yield* this.eval(s.iter)
    const items = typeof iterable === "string" ? [...iterable] : isList(iterable) ? [...iterable.items] : null
    if (items === null) throw new PyError(`for проходить по списку, тексту чи range(…), а тут ${typeName(iterable)}: може, range(${repr(iterable)})?`, s.line)
    for (const item of items) {
      this.tick()
      yield* this.assign({ k: "name", id: s.target, line: s.line }, item)
      if (!(yield* this.loopBody(s.body))) return
    }
  }

  private *assign(target: Target, value: Value): Steps<void> {
    if (target.k === "index") {
      const [items, index] = yield* this.item(target)
      items.items[index] = value
      return
    }
    if (target.id === HERO_NAME) throw new PyError(`Ім'я ${HERO_NAME} зайняте героєм: візьми для змінної інше`, target.line)
    if (this.scope !== null && this.scope.own.has(target.id)) this.scope.vars.set(target.id, value)
    else this.globals.set(target.id, value)
  }

  // Expressions

  private *eval(e: Expr): Steps<Value> {
    this.tick()
    switch (e.k) {
      case "number":
      case "string":
      case "constant":
        return e.value
      case "name":
        return this.lookup(e.id, e.line)
      case "list":
        return list(yield* this.all(e.items))
      case "attribute":
        return this.attribute(yield* this.eval(e.object), e.name, e.line)
      case "index": {
        const [items, index] = yield* this.item(e)
        return items.items[index] ?? null
      }
      case "call": {
        const fn = yield* this.eval(e.fn)
        return yield* this.call(fn, yield* this.all(e.args), e.line)
      }
      case "unary":
        return this.unary(e.op, yield* this.eval(e.arg), e.line)
      case "binary": {
        const left = yield* this.eval(e.left)
        return binary(e.op, left, yield* this.eval(e.right), e.line)
      }
      case "bool": {
        const left = yield* this.eval(e.left)
        return (e.op === "and" ? truthy(left) : !truthy(left)) ? yield* this.eval(e.right) : left
      }
      case "compare":
        return yield* this.chain(e)
    }
  }

  /** The values of expressions, left to right. */
  private *all(es: ReadonlyArray<Expr>): Steps<Array<Value>> {
    const values: Array<Value> = []
    for (const x of es) values.push(yield* this.eval(x))
    return values
  }

  private unary(op: "-" | "+" | "not", v: Value, line: number): Value {
    if (op === "not") return !truthy(v)
    if (typeof v !== "number" && typeof v !== "boolean") throw new PyError(`Знак «${op}» ставлять перед числом, а тут ${typeName(v)}`, line)
    return op === "-" ? -Number(v) : Number(v)
  }

  private *chain(e: Extract<Expr, { readonly k: "compare" }>): Steps<Value> {
    let left = yield* this.eval(e.operands[0] as Expr)
    for (let i = 0; i < e.ops.length; i++) {
      const right = yield* this.eval(e.operands[i + 1] as Expr)
      if (!compare(e.ops[i] ?? "==", left, right, e.line)) return false
      left = right
    }
    return true
  }

  /** The list and the index of `x[i]`; a negative index counts from the end, as in Python. */
  private *item(e: Extract<Expr, { readonly k: "index" }>): Steps<[PyList, number]> {
    const container = yield* this.eval(e.object)
    if (!isList(container)) throw new PyError(`Квадратні дужки [ ] беруть елемент списку, а тут ${typeName(container)}`, e.line)
    const raw = toInt(yield* this.eval(e.index), "Номер елемента", e.line)
    const index = raw < 0 ? container.items.length + raw : raw
    if (index < 0 || index >= container.items.length) {
      throw new PyError(`У списку немає елемента з номером ${raw}: номери від 0 до ${container.items.length - 1}`, e.line)
    }
    return [container, index]
  }

  private lookup(name: string, line: number): Value {
    const scope = this.scope
    if (scope !== null && scope.own.has(name)) {
      const value = scope.vars.get(name)
      if (value === undefined) throw new PyError(`Змінна «${name}» у функції ще не має значення: задай його вище або напиши global ${name}`, line)
      return value
    }
    const value = this.globals.get(name) ?? this.builtins.get(name)
    if (value !== undefined) return value
    if (this.methodsOf(name) !== null) return { type: "tool", name }
    throw new PyError(this.unknownName(name), line)
  }

  /** The methods of a thing of the place, or null when there is no such thing. */
  private methodsOf(tool: string): ReadonlyArray<string> | null {
    const { tools } = this.host
    return tools !== undefined && Object.hasOwn(tools, tool) ? (tools[tool] ?? null) : null
  }

  private toolMethod(tool: string, name: string, line: number): Value {
    const methods = this.methodsOf(tool) ?? []
    if (methods.includes(name)) return { type: "toolMethod", tool, name }
    const guess = closest(name, methods)
    const tail = guess === null ? `. Можна: ${methods.map((m) => `${tool}.${m}()`).join(", ")}` : `: може, ${tool}.${guess}()?`
    throw new PyError(`${tool} не вміє .${name}()${tail}`, line)
  }

  private unknownName(name: string): string {
    const lower = name.toLowerCase()
    if (lower === "true" || lower === "false" || lower === "none") return `Пиши ${lower[0]?.toUpperCase()}${lower.slice(1)} з великої літери`
    if (KEYWORDS.has(lower)) return `Python розрізняє великі й малі літери: пиши «${lower}»`
    const known = [...this.globals.keys(), ...(this.scope?.vars.keys() ?? []), ...this.builtins.keys(), ...Object.keys(this.host.tools ?? {})]
    // A Ukrainian word without quotes is almost always words the student meant to print, not a name.
    if (/[а-яіїєґ]/i.test(name)) return `Python не знає імені «${name}». Якщо це слова, візьми їх у лапки: "${name}"`
    const guess = closest(name, known)
    const tail = guess === null ? "задай її значення вище, перш ніж брати" : `може, ${guess}?`
    return `Python не знає імені «${name}»: ${tail}`
  }

  private attribute(object: Value, name: string, line: number): Value {
    if (isList(object) && (name === "append" || name === "pop")) return { type: "listMethod", name, list: object }
    if (typeof object === "string") {
      if ((TEXT_METHODS as ReadonlyArray<string>).includes(name)) return { type: "textMethod", name: name as TextMethodName, text: object }
      const guess = closest(name, TEXT_METHODS)
      throw new PyError(`У тексту немає методу .${name}()${guess === null ? `. Можна: ${TEXT_METHODS.map((m) => `.${m}()`).join(", ")}` : `: може, .${guess}()?`}`, line)
    }
    if (typeof object === "object" && object !== null && object.type === "tool") return this.toolMethod(object.name, name, line)
    if (typeof object !== "object" || object === null || object.type !== "hero") {
      throw new PyError(`У значення типу «${typeName(object)}» немає «.${name}»`, line)
    }
    const method = PYTHON_METHODS.find((m) => m.name === name)
    if (method === undefined) {
      const guess = closest(name, METHOD_NAMES)
      throw new PyError(`Герой не вміє ${HERO_NAME}.${name}()${guess === null ? "" : `: може, ${HERO_NAME}.${guess}()?`}`, line)
    }
    if (!this.host.allows(method)) throw new PyError(`На цьому рівні ${HERO_NAME}.${name}() ще не відкрито`, line)
    return { type: "heroMethod", method }
  }

  // Calls

  private *call(fn: Value, args: ReadonlyArray<Value>, line: number): Steps<Value> {
    if (typeof fn !== "object" || fn === null || fn.type === "list" || fn.type === "hero" || fn.type === "tool") {
      throw new PyError(`${repr(fn)} — це ${typeName(fn)}, а не функція: дужки () після нього зайві`, line)
    }
    switch (fn.type) {
      case "builtin":
        return fn.call(args, line)
      case "function":
        return yield* this.callFunction(fn, args, line)
      case "heroMethod":
        return yield* this.heroCall(fn.method, args, line)
      case "listMethod":
        return this.listCall(fn.name, fn.list, args, line)
      case "textMethod":
        return textCall(fn.name, fn.text, args, line)
      case "toolMethod":
        return this.host.tool?.({ tool: fn.tool, method: fn.name, args }, line, this.globals) ?? null
    }
  }

  private *callFunction(fn: PyFunction, args: ReadonlyArray<Value>, line: number): Steps<Value> {
    const { def } = fn
    if (args.length !== def.params.length) {
      throw new PyError(`Функція ${def.name}() чекає ${def.params.length} значень у дужках, а отримала ${args.length}`, line)
    }
    if (this.depth >= MAX_PY_DEPTH) throw new PyError(`Функція ${def.name}() викликає себе забагато разів`, line)
    if (args.length > 0) this.host.called?.(def.name, args)
    const saved = this.scope
    this.scope = { vars: new Map(def.params.map((p, i) => [p, args[i] ?? null])), own: def.locals }
    this.depth++
    try {
      yield* this.block(def.body)
      return null
    } catch (signal) {
      if (signal instanceof ReturnSignal) return signal.value
      if (signal instanceof BreakSignal || signal instanceof ContinueSignal) {
        throw new PyError(`break і continue працюють тільки всередині циклу, а не просто у функції ${def.name}()`, line)
      }
      throw signal
    } finally {
      this.depth--
      this.scope = saved
    }
  }

  private *heroCall(method: PythonMethod, args: ReadonlyArray<Value>, line: number): Steps<Value> {
    if (method.countsStock === true) {
      const kind = args[0]
      if (args.length !== 1 || typeof kind !== "string")
        throw new PyError(`${HERO_NAME}.${method.name}() чекає в дужках одне слово в лапках: ${HERO_NAME}.${method.name}("wood")`, line)
      if (!isStockKind(kind)) throw new PyError(`У коморі не лічать «${kind}». Можна: ${STOCK_KINDS.join(", ")}`, line)
      return this.host.count?.(kind) ?? 0
    }
    if (method.probesItem === true) {
      const kind = args[0]
      if (args.length !== 1 || typeof kind !== "string")
        throw new PyError(`${HERO_NAME}.${method.name}() чекає в дужках одне слово в лапках: ${HERO_NAME}.${method.name}("carrot")`, line)
      if (!isItemKind(kind)) throw new PyError(`Немає такої речі «${kind}». Можна: ${Object.keys(ITEM_NAMES).join(", ")}`, line)
      return this.host.sense({ itemIs: kind })
    }
    if (method.sensor !== undefined) {
      if (args.length > 0) throw new PyError(`${HERO_NAME}.${method.name}() нічого не приймає в дужках`, line)
      return this.host.sense(method.sensor)
    }
    const action = method.action as Action
    if (action !== "move" && args.length > 0) throw new PyError(`${HERO_NAME}.${method.name}() нічого не приймає в дужках`, line)
    if (args.length > 1) throw new PyError(`${HERO_NAME}.move() приймає одне число: скільки кроків`, line)
    const times = args.length === 0 ? 1 : toInt(args[0] ?? null, "Кількість кроків", line)
    if (times < 0 || times > MAX_MOVE_STEPS) throw new PyError(`Кроків має бути від 0 до ${MAX_MOVE_STEPS}`, line)
    for (let i = 0; i < times; i++) {
      this.tick()
      this.host.act(action, line, this.globals)
      if (yield) throw new Halt(false)
    }
    return null
  }

  private listCall(name: "append" | "pop", target: PyList, args: ReadonlyArray<Value>, line: number): Value {
    if (name === "append") {
      if (args.length !== 1) throw new PyError("append() додає одне значення: список.append(x)", line)
      if (target.items.length >= MAX_ITEMS) throw new PyError(`Забагато елементів: більше ніж ${MAX_ITEMS}`, line)
      target.items.push(args[0] ?? null)
      return null
    }
    if (target.items.length === 0) throw new PyError("pop() з порожнього списку: у ньому нічого немає", line)
    if (args.length === 0) return target.items.pop() ?? null
    const raw = toInt(args[0] ?? null, "Номер елемента", line)
    const index = raw < 0 ? target.items.length + raw : raw
    if (index < 0 || index >= target.items.length) throw new PyError(`У списку немає елемента з номером ${raw}`, line)
    return target.items.splice(index, 1)[0] ?? null
  }
}
