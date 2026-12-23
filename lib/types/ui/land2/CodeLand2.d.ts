import { type Land2Save } from "../../core/land2/save.ts";
import "../theme.css";
import "../python.css";
import "./land2.css";
/**
 * «Земля коду 2.0»: a story in six chapters. Each chapter is a place with its own game, and the player's Python program
 * runs it: a till, bells, a needle, a tower. The page keeps the progress (`initial`, `onSave`).
 */
export interface CodeLand2Props {
    /** Where the asset packs are, with a slash at the end: `/packs/`. */
    readonly packs: string;
    readonly initial: Land2Save;
    readonly onSave: (save: Land2Save) => void;
    /** Shows the button that opens every stage: for people who look the game over. */
    readonly review?: boolean;
}
export declare const CodeLand2: ({ packs, initial, onSave, review }: CodeLand2Props) => import("react").JSX.Element;
