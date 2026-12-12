import { describe, it, expect } from 'vitest';
import { mod, gcd, sortNumbers, uniqueSorted, arraysEqual } from './mathUtils.ts';

describe('mathUtils', () => {
    it('mod computes positive modulo correctly', () => {
        expect(mod(13, 12)).toBe(1);
        expect(mod(-1, 12)).toBe(11);
        expect(mod(-13, 12)).toBe(11);
        expect(mod(0, 12)).toBe(0);
    });

    it('mod guards against division by zero', () => {
        expect(mod(5, 0)).toBe(0);
    });

    it('gcd computes greatest common divisor correctly', () => {
        expect(gcd(12, 18)).toBe(6);
        expect(gcd(-12, 18)).toBe(6);
        expect(gcd(0, 5)).toBe(5);
        expect(gcd(5, 0)).toBe(5);
        expect(gcd(0, 0)).toBe(0);
        expect(gcd(17, 19)).toBe(1);
    });

    it('sortNumbers sorts numerically rather than lexicographically', () => {
        expect(sortNumbers([10, 2, 1, 20])).toEqual([1, 2, 10, 20]);
    });

    it('uniqueSorted removes duplicates and sorts', () => {
        expect(uniqueSorted([5, 1, 5, 3, 1, 9])).toEqual([1, 3, 5, 9]);
    });

    it('arraysEqual compares correctly', () => {
        expect(arraysEqual([1, 2, 3], [1, 2, 3])).toBe(true);
        expect(arraysEqual([1, 2], [1, 2, 3])).toBe(false);
        expect(arraysEqual([1, 2, 4], [1, 2, 3])).toBe(false);
    });
});
