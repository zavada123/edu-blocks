import type { LandEvent } from "../../core/land2/types.ts";
/** Sounds of the game. The page makes them itself: there are no files to load. */
export interface Sound {
    /** A browser lets a page sound only after a touch: call it from a click. */
    readonly wake: () => void;
    readonly setLoud: (loud: boolean) => void;
    /** `high`: the tune is around the high «до». */
    readonly play: (event: LandEvent, high: boolean) => void;
    readonly win: () => void;
    readonly close: () => void;
}
export declare const makeSound: () => Sound;
