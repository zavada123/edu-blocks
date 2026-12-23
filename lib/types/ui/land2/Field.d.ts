import { type RefObject } from "react";
import type { PictureId } from "../../core/land2/story.ts";
import type { ClothEvent, Day, Place } from "../../core/land2/types.ts";
import { type Sprites } from "./brush.ts";
import type { Motion } from "./useRun.ts";
export interface FieldProps {
    readonly place: Place;
    readonly at: number;
    readonly free: boolean;
    readonly day: Day;
    readonly won: boolean;
    readonly motion: RefObject<Motion>;
    readonly picture: PictureId | null;
    readonly towel: ReadonlyArray<ClothEvent>;
    readonly sprites: Sprites;
    readonly calm: boolean;
}
export declare const Field: (props: FieldProps) => import("react").JSX.Element;
