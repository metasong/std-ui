/** A branch is a callback so only the selected one is built. It returns anything a child position accepts. */
export type Branch = () => unknown;

export interface StructureOptions {
	/** Keep the DOM of a branch that is switched away from. Defaults differ per function, see the README. */
	readonly cache?: boolean;
}
