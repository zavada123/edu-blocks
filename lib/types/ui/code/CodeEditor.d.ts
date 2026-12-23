import { type PythonMethod } from "../../core/python/api.ts";
import type { PyTools } from "../../core/python/interpreter.ts";
/**
 * The code editor: CodeMirror with Python, four-space indents, hints for `hero.` and the lines the run marks — the
 * line the hero acts on now and the line of a mistake.
 */
/** What the page can do with the editor. */
export interface CodeEditorApi {
    /** Puts a line of code at the cursor, on a line of its own with the indent of the line it lands on. */
    readonly insert: (code: string) => void;
    /** Puts a piece of an expression at the cursor, in place of the selection. */
    readonly insertInline: (code: string) => void;
    /** Moves the selected lines (or the line of the cursor) one level to the right: a phone has no Tab key. */
    readonly indent: () => void;
    /** Puts `code` in place of all the text, as one change the student can undo. */
    readonly replace: (code: string) => void;
}
export declare const CodeEditor: ({ initial, methods, tools, large, runLine, errorLine, onChange, onReady }: {
    /** The program the editor opens with. Later changes of it are not applied: the student's text stays. */
    readonly initial: string;
    readonly methods: ReadonlyArray<PythonMethod>;
    /** The things of the place besides the hero, for the hints. */
    readonly tools?: PyTools;
    readonly large: boolean;
    readonly runLine: number | null;
    readonly errorLine: number | null;
    readonly onChange: (source: string) => void;
    readonly onReady: (api: CodeEditorApi, read: () => string) => void;
}) => import("react").JSX.Element;
