import { describe, expect, it } from 'vitest';
import { computed, state } from '@std-ui/core';
import { store } from './main.js';
import { isTreeNode } from './node.js';

describe('isTreeNode', () => {
	it('is true for every kind of node, including a derived array', () => {
		const tree = store({ n: 1, user: { name: 'a' }, list: [1, 2] });
		expect(isTreeNode(tree)).toBe(true);
		expect(isTreeNode(tree.n)).toBe(true);
		expect(isTreeNode(tree.user)).toBe(true);
		expect(isTreeNode(tree.list)).toBe(true);
		expect(isTreeNode(tree.list.filter((v) => v > 1))).toBe(true);
		expect(isTreeNode(tree.list.toSorted((a, b) => b - a))).toBe(true);
		const mapped = tree.list.map((v) => v * 2);
		expect(isTreeNode(mapped)).toBe(true);
		expect(isTreeNode(mapped[0])).toBe(false); // its items are plain computeds
	});

	it('is false for plain signals and look-alikes', () => {
		expect(isTreeNode(state(1))).toBe(false);
		expect(isTreeNode(computed(() => 1))).toBe(false);
		expect(isTreeNode({ get: () => 1, peek: () => 1 })).toBe(false); // same methods, no brand
		expect(isTreeNode(null)).toBe(false);
		expect(isTreeNode(1)).toBe(false);
	});

	it('an adopted derived array is shared, not copied', () => {
		const list = store([1, 2, 3]);
		const evens = list.filter((v) => v % 2 === 1);
		const tree = store({ evens });
		expect(tree.evens).toBe(evens);
	});
});
