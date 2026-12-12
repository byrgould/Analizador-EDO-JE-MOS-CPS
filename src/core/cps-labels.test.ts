import { describe, it, expect } from 'vitest';
import { isCpsStructure, formatCpsSetLabel } from './cps-labels.ts';

describe('cps-labels', () => {
    it('identifies CPS Subset structures and excludes other collections', () => {
        expect(isCpsStructure('Eikosany')).toBe(true);
        expect(isCpsStructure('2_6_Pentadekany')).toBe(true);
        expect(isCpsStructure('4_6_Pentadekany')).toBe(true);
        expect(isCpsStructure('1_6_Hexany')).toBe(true);
        expect(isCpsStructure('5_6_Hexany')).toBe(true);
        expect(isCpsStructure('0_6_Monany')).toBe(true);
        expect(isCpsStructure('6_6_Monany')).toBe(true);
        expect(isCpsStructure('Pentatonic')).toBe(false);
        expect(isCpsStructure('Archytas_Enharmonic')).toBe(false);
    });

    it('formats unnumbered Eikosany subsets with #1-based index', () => {
        expect(
            formatCpsSetLabel('Eikosany', 0, 'Harmonic type {1, 3, 5}: (3·9·11, 1·9·11, 5·9·11)')
        ).toBe('#1 Harmonic type {1, 3, 5}: (3·9·11, 1·9·11, 5·9·11)');
        expect(
            formatCpsSetLabel('Eikosany', 29, 'Factors {5, 7, 9, 11}: (5·7·9, 7·9·11, 5·7·11, 5·9·11)')
        ).toBe('#30 Factors {5, 7, 9, 11}: (5·7·9, 7·9·11, 5·7·11, 5·9·11)');
        expect(
            formatCpsSetLabel('Eikosany', 1, 'Transposition by 11: (1·3·11, 1·7·11)')
        ).toBe('#2 Transposition by 11: (1·3·11, 1·7·11)');
        expect(
            formatCpsSetLabel('Eikosany', 11, '3)5 Dekany (does not contain 1): (3·5·9)')
        ).toBe('#12 3)5 Dekany (does not contain 1): (3·5·9)');
    });

    it('replaces redundant numbered prefixes in CPS Subsets with #index', () => {
        expect(formatCpsSetLabel('Eikosany', 0, 'Dyany 1: (1·5·7, 3·5·7)')).toBe('#1 (1·5·7, 3·5·7)');
        expect(formatCpsSetLabel('2_6_Pentadekany', 59, 'Dyany 60: (7·11, 9·11)')).toBe('#60 (7·11, 9·11)');
        expect(formatCpsSetLabel('1_6_Hexany', 0, 'Pentany 1: (9, 5, 11, 3, 7)')).toBe('#1 (9, 5, 11, 3, 7)');
        expect(formatCpsSetLabel('0_6_Monany', 0, 'Monany 1: (∅)')).toBe('#1 (∅)');
    });

    it('leaves non-CPS collection names unchanged', () => {
        expect(
            formatCpsSetLabel('Pentatonic', 0, 'Otonal (3∙11, 3∙9∙11, 3∙5∙11, 9∙11, 5∙11)')
        ).toBe('Otonal (3∙11, 3∙9∙11, 3∙5∙11, 9∙11, 5∙11)');
        expect(
            formatCpsSetLabel('Archytas_Enharmonic', 0, 'Archytas Enharmonic 1 (3∙5∙9, 5∙7, 9, 5∙9)')
        ).toBe('Archytas Enharmonic 1 (3∙5∙9, 5∙7, 9, 5∙9)');
    });
});
