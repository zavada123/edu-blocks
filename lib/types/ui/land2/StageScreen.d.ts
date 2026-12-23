import { type Land2Save } from "../../core/land2/save.ts";
import type { ClothEvent, Place } from "../../core/land2/types.ts";
import type { Sprites } from "./brush.ts";
import type { Sound } from "./sound.ts";
/** One stage: the field with the talk or the messages under it, and the program beside it. */
/** What the player looks at: a stage, «Свій твір» of its place, or its talk once more from the Book. */
export type Mode = "stage" | "free" | "reread";
export interface StageScreenProps {
    readonly place: Place;
    readonly at: number;
    readonly mode: Mode;
    readonly save: Land2Save;
    readonly sprites: Sprites;
    readonly sound: Sound;
    readonly calm: boolean;
    readonly loud: boolean;
    readonly towel: ReadonlyArray<ClothEvent>;
    readonly onLoud: () => void;
    readonly onCode: (key: string, code: string) => void;
    readonly onWon: (key: string) => void;
    readonly onSeen: (key: string) => void;
    /** The talk after the stage is over: the next stage, the next chapter, or free play at the end. */
    readonly onNext: () => void;
}
export declare const StageScreen: (props: StageScreenProps) => import("react").JSX.Element | null;
/** The pattern that hangs in the player's shop: their own one, or the diamond until there is one. */
export declare const towelCode: (save: Land2Save) => string;
