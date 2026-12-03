import type { Level } from "../core/level.ts";
import type { Skin } from "./stage/draw.ts";
/** Stars of the levels the student has passed, by level id. The app knows them; the bar shows the chapter's. */
export type Progress = Readonly<Record<string, number>>;
/**
 * The bar over the game: the way back to the map, the chapter with its levels, the hero with the XP, and at the right
 * end the button of the full screen. A level outside the course (a teacher's task) shows its title instead of the
 * chapter.
 */
export declare const Hud: ({ level, skin, xpTotal, coinsTotal, progress, onMap, onLevel, onPickHero, full, onFull }: {
    readonly level: Level;
    readonly skin: Skin;
    /** The hero's XP; without it the hero part is not shown. */
    readonly xpTotal: number | undefined;
    /** The student's coins; without them no coins are shown. */
    readonly coinsTotal: number | undefined;
    readonly progress: Progress;
    readonly onMap: (() => void) | undefined;
    /** Opens another level of the chapter; without it the squares of the levels are only a picture. */
    readonly onLevel: ((levelId: string) => void) | undefined;
    /** Opens the choice of the hero; without it the portrait is only a picture. */
    readonly onPickHero: (() => void) | undefined;
    /** The game covers the screen now. */
    readonly full: boolean;
    /** Opens or leaves the full screen. */
    readonly onFull: () => void;
}) => import("react").JSX.Element;
