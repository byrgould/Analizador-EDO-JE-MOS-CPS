import { describe, it, expect } from 'vitest';
import { normalForm, primeForm, Tn, In, transposeSet, invertSet } from './set-theory.ts';

describe('set-theory (Forte / Rahn algorithms)', () => {
    it('normalForm orders and packs pitch classes', () => {
        // C major triad in 12-EDO: [0, 4, 7]
        expect(normalForm([0, 4, 7], 12)).toEqual([0, 4, 7]);
        // Unordered and unnormalized: [7, 16, -8] -> [7, 4, 4] -> [4, 7]
        expect(normalForm([7, 16, -8], 12)).toEqual([4, 7]);
    });

    it('primeForm resolves major and minor triads to Forte 3-11 [0, 3, 7]', () => {
        // Minor triad [0, 3, 7]
        expect(primeForm([0, 3, 7], 12)).toEqual([0, 3, 7]);
        // Major triad [0, 4, 7] -> must invert to [0, 3, 7] because it is more left-packed
        expect(primeForm([0, 4, 7], 12)).toEqual([0, 3, 7]);
    });

    it('primeForm resolves Forte 3-3 to [0, 1, 5]', () => {
        // [0, 4, 5] should resolve to [0, 1, 5]
        expect(primeForm([0, 4, 5], 12)).toEqual([0, 1, 5]);
        expect(primeForm([0, 1, 5], 12)).toEqual([0, 1, 5]);
    });

    it('primeForm resolves Forte 4-19 to [0, 1, 4, 8]', () => {
        expect(primeForm([0, 1, 4, 8], 12)).toEqual([0, 1, 4, 8]);
        expect(primeForm([0, 4, 7, 8], 12)).toEqual([0, 1, 4, 8]);
    });

    it('primeForm resolves Diatonic / Major scale (7-35) to [0, 1, 3, 5, 6, 8, 10]', () => {
        // C Major scale: C, D, E, F, G, A, B -> [0, 2, 4, 5, 7, 9, 11]
        expect(primeForm([0, 2, 4, 5, 7, 9, 11], 12)).toEqual([0, 1, 3, 5, 6, 8, 10]);
    });

    it('primeForm resolves whole tone scale (6-35) to [0, 2, 4, 6, 8, 10]', () => {
        expect(primeForm([0, 2, 4, 6, 8, 10], 12)).toEqual([0, 2, 4, 6, 8, 10]);
    });

    it('Tn and In operations work correctly', () => {
        // T2 of [0, 4, 7] -> [2, 6, 9]
        expect(Tn([0, 4, 7], 2, 12)).toEqual([2, 6, 9]);
        // I0 of [0, 4, 7] -> [0, 8, 5] in normal form -> [5, 8, 0]
        expect(In([0, 4, 7], 0, 12)).toEqual([5, 8, 0]);
    });

    it('transposeSet and invertSet handle boundaries', () => {
        expect(transposeSet([0, 11], 2, 12)).toEqual([2, 1]);
        expect(invertSet([0, 1, 2], 0, 12)).toEqual([0, 11, 10]);
    });
});
