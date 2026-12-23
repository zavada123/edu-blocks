import { type Land2Save } from "../../core/land2/save.ts";
import type { PlaceId } from "../../core/land2/types.ts";
/** «Книга майстрів»: the pages the player has brought back, each with its talk to read again. */
export declare const Book: ({ save, onReread, onClose }: {
    readonly save: Land2Save;
    readonly onReread: (place: PlaceId, at: number) => void;
    readonly onClose: () => void;
}) => import("react").JSX.Element;
