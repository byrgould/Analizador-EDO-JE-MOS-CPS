const CPS_STRUCTURES = new Set([
    'Eikosany',
    '2_6_Pentadekany',
    '4_6_Pentadekany',
    '1_6_Hexany',
    '5_6_Hexany',
    '0_6_Monany',
    '6_6_Monany',
]);

const REDUNDANT_PREFIX_RE = /^(?:Monany|Dyany|Triany|Tetrany|Pentany|Hexany|Dekany)\s+\d+:\s*/;

/** Returns true when `structure` belongs to the CPS Subsets menu group. */
export function isCpsStructure(structure: string): boolean {
    return CPS_STRUCTURES.has(structure);
}

/**
 * Formats a subset option label with `#<1-based index>` for CPS Subsets
 * to match the numbering in Resumen_Wilson_DAlessandro_CPS_y_Colecciones.md.
 */
export function formatCpsSetLabel(structure: string, index: number, name: string): string {
    if (!isCpsStructure(structure)) {
        return name;
    }
    const cleanName = name.replace(REDUNDANT_PREFIX_RE, '');
    return `#${index + 1} ${cleanName}`;
}
