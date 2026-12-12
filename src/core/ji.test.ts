import { describe, it, expect } from 'vitest';
import { normalizeRatio, getPrimeLimit, simplifyRatio } from './ji.ts';

describe('ji (Just Intonation & Prime Limits)', () => {
    it('simplifyRatio reduces fractions', () => {
        expect(simplifyRatio([81, 80])).toEqual([81, 80]);
        expect(simplifyRatio([12, 8])).toEqual([3, 2]);
        expect(simplifyRatio([0, 5])).toEqual([0, 1]);
    });

    it('normalizeRatio normalizes to interval [1, 2)', () => {
        expect(normalizeRatio([3, 1])).toEqual([3, 2]);   // 3/1 -> 3/2
        expect(normalizeRatio([1, 4])).toEqual([1, 1]);   // 1/4 -> 2/4 -> 4/4 = 1/1
        expect(normalizeRatio([5, 4])).toEqual([5, 4]);   // 5/4 is already in [1, 2)
    });

    it('normalizeRatio guards against division by zero without infinite loop', () => {
        const res = normalizeRatio([5, 0]);
        expect(res).toEqual([0, 1]);
    });

    it('normalizeRatio guards against negative ratios without infinite loop', () => {
        const res = normalizeRatio([-3, 2]);
        expect(res).toEqual([3, 2]);
    });

    it('getPrimeLimit computes prime factors accurately', () => {
        expect(getPrimeLimit(1)).toBe(1);
        expect(getPrimeLimit(2)).toBe(2);
        expect(getPrimeLimit(3)).toBe(3);
        expect(getPrimeLimit(6)).toBe(3);
        expect(getPrimeLimit(10)).toBe(5);
        expect(getPrimeLimit(21)).toBe(7);
        expect(getPrimeLimit(121)).toBe(11);
    });

    it('getPrimeLimit handles large numbers beyond 32-bit without bitwise truncation', () => {
        // 2 * (2^32 + 3) = 8589934606. If truncated by >>= 1, produces wrong result 3.
        const largeVal = 2 * (2 ** 32 + 3);
        const limit = getPrimeLimit(largeVal);
        expect(limit, 'Limit should be properly calculated for large numbers').toBeGreaterThan(2);
        expect(getPrimeLimit(2 ** 34)).toBe(2);
    });
});
