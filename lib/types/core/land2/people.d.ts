/** The customers: each one has a name, a temper, and own words for a right and a wrong count. */
export interface Person {
    readonly name: string;
    /** The folder of the character in the Ninja Adventure pack, or null for a goblin. */
    readonly face: string | null;
    readonly want: (count: string) => string;
    readonly pay: (money: string) => string;
    readonly ok: string;
    readonly bad: string;
    /** When there is not enough money. */
    readonly poor: string;
}
export type PersonId = "kyrylo" | "taras" | "halia" | "ostap" | "stepan" | "solomia" | "baba" | "marichka" | "grum" | "zuzia";
export declare const PEOPLE: Readonly<Record<PersonId, Person>>;
