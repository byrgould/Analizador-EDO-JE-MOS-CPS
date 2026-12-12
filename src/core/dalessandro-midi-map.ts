import { DALESSANDRO_FREQS, DALESSANDRO_WILSON_DEGREES, DALESSANDRO_CPS_CATEGORIES } from './ji';
import { EIKOSANY_DATA } from './eikosany-data';
import { PENTADEKANY_2_6, PENTADEKANY_4_6 } from './pentadekany-data';
import { HEXANY_1_6, HEXANY_5_6 } from './hexany-data';
import { MONANY_0_6, MONANY_6_6 } from './monany-data';
import { OTHER_COLLECTIONS, type CollectionSubset } from './other-collections';

export const DEFAULT_CONTROL_CHANNEL = 16;
export const DEFAULT_WS_PORT = 8081;
export const DEFAULT_WS_RECONNECT_MS = 5000;
export const MAX_DALESSANDRO_DEGREE = Math.max(0, DALESSANDRO_FREQS.length - 1);

export interface CpsRawSet {
  name: string;
  group: string;
  degrees: number[];
}

export interface DalessandroBankEntry {
  structure: string;
  type: string;
  sets: readonly CpsRawSet[];
}

export interface DalessandroBankDefinition {
  bank: number;
  label: string;
  entries: DalessandroBankEntry[];
}

export interface DalessandroMidiPreset {
  bank: number;
  program: number;
  structure: string;
  type: string;
  index: number;
  name: string;
  group: string;
  degrees: number[];
}

export type MidiControlEvent =
  | {
      protocol?: string;
      type: 'program_change';
      channel: number;
      bank?: number;
      bankLsb?: number;
      program: number;
      source?: string;
      timestamp?: number;
    }
  | {
      protocol?: string;
      type: 'noteon';
      channel: number;
      note: number;
      velocity?: number;
      source?: string;
      timestamp?: number;
    }
  | {
      protocol?: string;
      type: 'noteoff';
      channel: number;
      note: number;
      velocity?: number;
      source?: string;
      timestamp?: number;
    }
  | {
      protocol?: string;
      type: 'all_notes_off';
      channel: number;
      controller?: number;
      source?: string;
      timestamp?: number;
    };

export interface LiveControllerOptions {
  controlChannel?: number;
  maxDegree?: number;
}

export interface LiveControllerResult {
  action: 'preset' | 'live_update' | 'clear' | 'ignored';
  preset?: DalessandroMidiPreset;
  degrees: number[];
}

export interface DalessandroLiveController {
  handleMidiControl: (event: MidiControlEvent | null | undefined) => LiveControllerResult;
  getDegrees: () => number[];
}

export interface MidiBridgeConfigInput {
  search?: string;
  hostname?: string;
  protocol?: string;
}

export interface MidiBridgeConfig {
  wsHost: string;
  wsPort: number;
  wsToken: string | null;
  controlChannel: number;
  reconnectMs: number;
  wsUrl: string;
}

const EIKOSANY_WILSON_TO_REAL = new Map<number, number>();
for (let i = 0; i < DALESSANDRO_WILSON_DEGREES.length; i++) {
  const wd = DALESSANDRO_WILSON_DEGREES[i];
  const cat = DALESSANDRO_CPS_CATEGORIES[i] ?? '';
  if (cat.includes('Eikosany') && !EIKOSANY_WILSON_TO_REAL.has(wd)) {
    EIKOSANY_WILSON_TO_REAL.set(wd, i);
  }
}

/**
 * Converts a preset's degree list into deduplicated valid real degrees (0..maxDegree).
 * Eikosany data stores Wilson degrees (0-30), which map to real degrees via ji.ts.
 */
export function resolvePresetDegrees(
  structure: string,
  rawDegrees: readonly number[],
  maxDegree: number = MAX_DALESSANDRO_DEGREE
): number[] {
  if (!Array.isArray(rawDegrees)) return [];
  const mapped =
    structure === 'Eikosany'
      ? rawDegrees.map((wd) => EIKOSANY_WILSON_TO_REAL.get(wd) ?? wd)
      : rawDegrees;

  const seen = new Set<number>();
  const out: number[] = [];
  for (const deg of mapped) {
    if (Number.isInteger(deg) && deg >= 0 && deg <= maxDegree && !seen.has(deg)) {
      seen.add(deg);
      out.push(deg);
    }
  }
  return out;
}

interface CpsFamilySpec {
  structure: string;
  prefix: string;
  data: Record<string, readonly CpsRawSet[]>;
  types: readonly string[];
}

const CPS_FAMILY_SPECS: readonly CpsFamilySpec[] = [
  {
    structure: 'Eikosany',
    prefix: '3)6 Eikosany',
    data: EIKOSANY_DATA,
    types: ['Dyanies', 'Trianies', 'Tetranies', 'Hexanies', 'Dekanies'],
  },
  {
    structure: '2_6_Pentadekany',
    prefix: '2)6 Pentadekany',
    data: PENTADEKANY_2_6,
    types: ['Dyanies', 'Trianies', 'Pentanies', 'Hexanies', 'Dekanies'],
  },
  {
    structure: '4_6_Pentadekany',
    prefix: '4)6 Pentadekany',
    data: PENTADEKANY_4_6,
    types: ['Dyanies', 'Trianies', 'Pentanies', 'Hexanies', 'Dekanies'],
  },
  {
    structure: '1_6_Hexany',
    prefix: '1)6 Hexany',
    data: HEXANY_1_6,
    types: ['Dyanies', 'Trianies', 'Tetranies', 'Pentanies'],
  },
  {
    structure: '5_6_Hexany',
    prefix: '5)6 Hexany',
    data: HEXANY_5_6,
    types: ['Dyanies', 'Trianies', 'Tetranies', 'Pentanies'],
  },
];

type OtherCollectionKey = keyof typeof OTHER_COLLECTIONS;

const OTHER_COLLECTION_BASES: ReadonlyArray<readonly [OtherCollectionKey, string]> = [
  ['Pentatonic', 'Escala pentatónica'],
  ['Diatonic', 'Escala diatónica'],
  ['Tetrachord_Major', 'Tetracordio Mayor'],
  ['Tetrachord_Minor', 'Tetracordio Menor'],
  ['Archytas_Enharmonic', 'Enarmónico de Arquitas'],
  ['Archytas_Chromatic', 'Cromático de Arquitas'],
  ['Ptolemy_Soft_Chromatic', 'Cromático blando de Ptolomeo'],
  ['Ptolemy_Tense_Chromatic', 'Cromático tenso de Ptolomeo'],
  ['Archytas_Ptolemy_Tonic_Diatonic', 'Diatónico tónico de Arquitas/Ptolomeo'],
  ['Didymus_Diatonic', 'Diatónico de Dídimo'],
  ['Ptolemy_Soft_Diatonic', 'Diatónico blando de Ptolomeo'],
  ['Ptolemy_Ditonic_Diatonic', 'Diatónico ditónico de Ptolomeo'],
  ['Ptolemy_Tense_Diatonic', 'Diatónico tenso de Ptolomeo'],
  ['Ptolemy_Even_Diatonic', 'Diatónico equitativo de Ptolomeo'],
];

function buildDalessandroBankDefinitions(): DalessandroBankDefinition[] {
  const definitions: DalessandroBankDefinition[] = [];
  let nextBank = 0;

  for (const family of CPS_FAMILY_SPECS) {
    for (const type of family.types) {
      const sets = family.data[type] ?? [];
      definitions.push({
        bank: nextBank++,
        label: `${family.prefix} > ${type}`,
        entries: [{ structure: family.structure, type, sets }],
      });
    }
  }

  // Bank 23: 0)6 & 6)6 Monany
  definitions.push({
    bank: nextBank++,
    label: '0)6 & 6)6 Monany',
    entries: [
      { structure: '0_6_Monany', type: 'Monanies', sets: MONANY_0_6.Monanies },
      { structure: '6_6_Monany', type: 'Monanies', sets: MONANY_6_6.Monanies },
    ],
  });

  // Banks 24..49: Ptolemaic Sequence + 10 Ptolemy Genera (paired Otonal / Recíproco when present)
  const collectionsRecord = OTHER_COLLECTIONS as Record<string, readonly CollectionSubset[]>;
  for (const [baseKey, label] of OTHER_COLLECTION_BASES) {
    definitions.push({
      bank: nextBank++,
      label,
      entries: [{ structure: baseKey, type: baseKey, sets: collectionsRecord[baseKey] ?? [] }],
    });

    const utonalKey = `${baseKey}_Utonal`;
    if (Object.prototype.hasOwnProperty.call(collectionsRecord, utonalKey)) {
      definitions.push({
        bank: nextBank++,
        label: `${label} (Recíproco)`,
        entries: [{ structure: utonalKey, type: utonalKey, sets: collectionsRecord[utonalKey] ?? [] }],
      });
    }
  }

  return definitions;
}

/**
 * Ordered Bank Select (CC 0 = 0..49) definitions covering all 757 D'Alessandro presets.
 * Each entry yields Program Change 0..(N-1) matching #1..#N in the UI selector.
 */
export const DALESSANDRO_BANK_DEFINITIONS: readonly DalessandroBankDefinition[] =
  buildDalessandroBankDefinitions();

const BANK_LOOKUP = new Map<number, Map<number, DalessandroMidiPreset>>();
let TOTAL_PRESETS = 0;

for (const bankDef of DALESSANDRO_BANK_DEFINITIONS) {
  const bankPrograms = new Map<number, DalessandroMidiPreset>();
  let program = 0;
  for (const entry of bankDef.entries) {
    const sets = Array.isArray(entry.sets) ? entry.sets : [];
    for (let idx = 0; idx < sets.length; idx++) {
      const s = sets[idx];
      bankPrograms.set(program, {
        bank: bankDef.bank,
        program,
        structure: entry.structure,
        type: entry.type,
        index: idx,
        name: s.name,
        group: s.group,
        degrees: resolvePresetDegrees(entry.structure, s.degrees),
      });
      program++;
      TOTAL_PRESETS++;
    }
  }
  BANK_LOOKUP.set(bankDef.bank, bankPrograms);
}

/** Returns the exact count of indexed presets (expected: 757). */
export function getDalessandroPresetCount(): number {
  return TOTAL_PRESETS;
}

/** Resolves a (bank, program) pair to a preset descriptor, or null when out of range. */
export function resolvePresetByBankProgram(bank: number, program: number): DalessandroMidiPreset | null {
  const bankMap = BANK_LOOKUP.get(Number(bank));
  if (!bankMap) return null;
  return bankMap.get(Number(program)) ?? null;
}

/**
 * Resolves WebSocket bridge host, port, optional token, control channel, and reconnect interval
 * from URL query parameters, falling back to browser location and sensible defaults.
 */
export function resolveMidiBridgeConfig(input: MidiBridgeConfigInput = {}): MidiBridgeConfig {
  const params = new URLSearchParams(input.search ?? '');

  const rawHost = params.get('wsHost')?.trim();
  const wsHost = rawHost || input.hostname || '127.0.0.1';

  const parsedPort = Number(params.get('wsPort'));
  const wsPort =
    Number.isInteger(parsedPort) && parsedPort >= 1 && parsedPort <= 65535
      ? parsedPort
      : DEFAULT_WS_PORT;

  const rawToken = (params.get('wsToken') ?? params.get('token'))?.trim();
  const wsToken = rawToken ? rawToken : null;

  const parsedChannel = Number(params.get('controlChannel'));
  const controlChannel =
    Number.isInteger(parsedChannel) && parsedChannel >= 1 && parsedChannel <= 16
      ? parsedChannel
      : DEFAULT_CONTROL_CHANNEL;

  const parsedReconnect = Number(params.get('wsReconnectMs'));
  const reconnectMs =
    Number.isInteger(parsedReconnect) && parsedReconnect >= 500
      ? parsedReconnect
      : DEFAULT_WS_RECONNECT_MS;

  const wsProtocol = input.protocol === 'https:' ? 'wss:' : 'ws:';
  const baseUrl = `${wsProtocol}//${wsHost}:${wsPort}`;
  const wsUrl = wsToken ? `${baseUrl}?token=${encodeURIComponent(wsToken)}` : baseUrl;

  return {
    wsHost,
    wsPort,
    wsToken,
    controlChannel,
    reconnectMs,
    wsUrl,
  };
}

/**
 * Stateful Hybrid B+C controller translating incoming `midi_control` events into
 * active degree lists for `dalessandro-ui`.
 */
export function createDalessandroLiveController(
  options: LiveControllerOptions = {}
): DalessandroLiveController {
  const controlChannel =
    Number.isInteger(options.controlChannel) &&
    (options.controlChannel as number) >= 1 &&
    (options.controlChannel as number) <= 16
      ? (options.controlChannel as number)
      : DEFAULT_CONTROL_CHANNEL;

  const maxDegree =
    Number.isInteger(options.maxDegree) && (options.maxDegree as number) >= 0
      ? (options.maxDegree as number)
      : MAX_DALESSANDRO_DEGREE;

  let presetDegrees: number[] = [];
  const liveDegrees = new Set<number>();

  function currentDegrees(): number[] {
    if (liveDegrees.size > 0) {
      return Array.from(liveDegrees);
    }
    return [...presetDegrees];
  }

  return {
    handleMidiControl(event: MidiControlEvent | null | undefined): LiveControllerResult {
      if (!event || typeof event !== 'object') {
        return { action: 'ignored', degrees: currentDegrees() };
      }

      if (event.type === 'program_change') {
        const preset = resolvePresetByBankProgram(event.bank ?? 0, event.program);
        if (!preset) {
          return { action: 'ignored', degrees: currentDegrees() };
        }
        liveDegrees.clear();
        presetDegrees = [...preset.degrees];
        return {
          action: 'preset',
          preset,
          degrees: [...presetDegrees],
        };
      }

      if (event.channel !== controlChannel) {
        return { action: 'ignored', degrees: currentDegrees() };
      }

      if (event.type === 'noteon') {
        const deg = Number(event.note);
        if (!Number.isInteger(deg) || deg < 0 || deg > maxDegree) {
          return { action: 'ignored', degrees: currentDegrees() };
        }
        presetDegrees = [];
        if (event.velocity === 0) {
          liveDegrees.delete(deg);
        } else {
          liveDegrees.add(deg);
        }
        return {
          action: 'live_update',
          degrees: Array.from(liveDegrees),
        };
      }

      if (event.type === 'noteoff') {
        const deg = Number(event.note);
        if (!Number.isInteger(deg) || deg < 0 || deg > maxDegree) {
          return { action: 'ignored', degrees: currentDegrees() };
        }
        liveDegrees.delete(deg);
        return {
          action: 'live_update',
          degrees: Array.from(liveDegrees),
        };
      }

      if (event.type === 'all_notes_off') {
        presetDegrees = [];
        liveDegrees.clear();
        return {
          action: 'clear',
          degrees: [],
        };
      }

      return { action: 'ignored', degrees: currentDegrees() };
    },

    getDegrees(): number[] {
      return currentDegrees();
    },
  };
}
