import { type Line, type PictureId } from "../../core/land2/story.ts";
import type { Sprites } from "./brush.ts";
/** The picture of a line: its own, or the one of the last line before it that names one. */
export declare const pictureAt: (lines: ReadonlyArray<Line>, i: number) => PictureId | null;
export declare const Talk: ({ lines, sprites, endLabel, onLine, onEnd }: {
    readonly lines: ReadonlyArray<Line>;
    readonly sprites: Sprites;
    /** The button of the last line. */
    readonly endLabel: string;
    readonly onLine: (i: number) => void;
    readonly onEnd: () => void;
}) => import("react").JSX.Element | null;
