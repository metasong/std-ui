import type { Part } from './part.js';
import { hasSignal, SignalBinding } from './signal-binding.js';

/**
 * Wraps a custom-attribute part so signals among its values are followed and the inner part always
 * receives resolved values. Opt-in per extension (`CustomAttribute.followSignals`): built-in parts follow
 * signals themselves, and wrapping them would add a second check to every render.
 */
export class SignalFollowingPart implements Part {
	readonly valueCount: number;
	readonly #inner: Part;
	#signal: SignalBinding | undefined;

	constructor(inner: Part) {
		this.#inner = inner;
		this.valueCount = inner.valueCount;
	}

	update(values: readonly unknown[]): void {
		if (hasSignal(values)) {
			(this.#signal ??= new SignalBinding('signal binding (custom attribute)', resolved => this.#inner.update(resolved))).follow(values);
			return;
		}
		this.#signal?.release();
		this.#inner.update(values);
	}

	disconnect(): void {
		this.#signal?.release();
		this.#inner.disconnect?.();
	}

	dispose(): void {
		this.#signal?.release();
		this.#inner.dispose?.();
	}
}
