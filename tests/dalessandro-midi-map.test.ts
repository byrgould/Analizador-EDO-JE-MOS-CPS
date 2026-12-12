import { describe, it, expect } from 'vitest';
import { DALESSANDRO_FREQS } from '../src/core/ji';
import {
  DALESSANDRO_BANK_DEFINITIONS,
  DEFAULT_CONTROL_CHANNEL,
  DEFAULT_WS_PORT,
  DEFAULT_WS_RECONNECT_MS,
  MAX_DALESSANDRO_DEGREE,
  getDalessandroPresetCount,
  resolvePresetByBankProgram,
  resolvePresetDegrees,
  createDalessandroLiveController,
  resolveMidiBridgeConfig,
} from '../src/core/dalessandro-midi-map';

describe("D'Alessandro Hybrid B+C MIDI Bridge", () => {
  it('maps all 757 presets deterministically across Banks 0..49 with Eikosany Wilson->Real degree conversion', () => {
    expect(DALESSANDRO_BANK_DEFINITIONS.length).toBeGreaterThan(0);
    expect(getDalessandroPresetCount()).toBe(757);

    // Bank 0 PC 0: Eikosany Dyany 1 (Wilson [4, 22] -> Real degrees [6, 30])
    const eikFirst = resolvePresetByBankProgram(0, 0);
    expect(eikFirst).not.toBeNull();
    expect(eikFirst?.structure).toBe('Eikosany');
    expect(eikFirst?.type).toBe('Dyanies');
    expect(eikFirst?.index).toBe(0);
    expect(eikFirst?.degrees).toEqual([6, 30]);

    // Bank 1 PC 119: Eikosany Triany #120
    const eikTriLast = resolvePresetByBankProgram(1, 119);
    expect(eikTriLast).not.toBeNull();
    expect(eikTriLast?.structure).toBe('Eikosany');
    expect(eikTriLast?.type).toBe('Trianies');
    expect(eikTriLast?.index).toBe(119);

    // Bank 12 PC 0: 4_6_Pentadekany Pentanies #1
    const penta46 = resolvePresetByBankProgram(12, 0);
    expect(penta46?.structure).toBe('4_6_Pentadekany');
    expect(penta46?.type).toBe('Pentanies');
    expect(penta46?.index).toBe(0);

    // Bank 23: 0_6_Monany (PC 0) & 6_6_Monany (PC 1)
    const mon0 = resolvePresetByBankProgram(23, 0);
    const mon6 = resolvePresetByBankProgram(23, 1);
    expect(mon0?.structure).toBe('0_6_Monany');
    expect(mon0?.degrees).toEqual([0]);
    expect(mon6?.structure).toBe('6_6_Monany');
    expect(mon6?.degrees).toEqual([15]);

    // Bank 49 PC 4: last Ptolemy Even Diatonic Utonal preset
    const lastPreset = resolvePresetByBankProgram(49, 4);
    expect(lastPreset).not.toBeNull();
    expect(lastPreset?.structure).toBe('Ptolemy_Even_Diatonic_Utonal');
    expect(lastPreset?.type).toBe('Ptolemy_Even_Diatonic_Utonal');
    expect(lastPreset?.index).toBe(4);

    // Out-of-range returns null
    expect(resolvePresetByBankProgram(50, 0)).toBeNull();
    expect(resolvePresetByBankProgram(0, 90)).toBeNull();
    expect(resolvePresetByBankProgram(-1, 0)).toBeNull();
  });

  it('derives max degree from DALESSANDRO_FREQS and pairs Banks 30..49 Otonal/Utonal dynamically', () => {
    expect(MAX_DALESSANDRO_DEGREE).toBe(DALESSANDRO_FREQS.length - 1);
    expect(resolvePresetDegrees('1_6_Hexany', [0, 7, 7, MAX_DALESSANDRO_DEGREE + 1, -1, 15])).toEqual([0, 7, 15]);
    expect(resolvePresetByBankProgram(30, 0)?.structure).toBe('Archytas_Enharmonic');
    expect(resolvePresetByBankProgram(31, 0)?.structure).toBe('Archytas_Enharmonic_Utonal');
  });

  it('supports configurable controlChannel and resolves WebSocket bridge settings from URL params', () => {
    const customCtrl = createDalessandroLiveController({ controlChannel: 12 });
    expect(
      customCtrl.handleMidiControl({
        protocol: 'control',
        type: 'noteon',
        channel: 16,
        note: 5,
        velocity: 100,
      }).action
    ).toBe('ignored');

    const res12 = customCtrl.handleMidiControl({
      protocol: 'control',
      type: 'noteon',
      channel: 12,
      note: 5,
      velocity: 100,
    });
    expect(res12.action).toBe('live_update');
    expect(res12.degrees).toEqual([5]);

    const defaults = resolveMidiBridgeConfig({
      search: '',
      hostname: '192.168.1.50',
      protocol: 'http:',
    });
    expect(defaults).toEqual({
      wsHost: '192.168.1.50',
      wsPort: DEFAULT_WS_PORT,
      wsToken: null,
      controlChannel: DEFAULT_CONTROL_CHANNEL,
      reconnectMs: DEFAULT_WS_RECONNECT_MS,
      wsUrl: `ws://192.168.1.50:${DEFAULT_WS_PORT}`,
    });

    const custom = resolveMidiBridgeConfig({
      search: '?wsHost=10.0.0.5&wsPort=9090&wsToken=mi%20clave&controlChannel=14&wsReconnectMs=2500',
      hostname: 'localhost',
      protocol: 'https:',
    });
    expect(custom).toEqual({
      wsHost: '10.0.0.5',
      wsPort: 9090,
      wsToken: 'mi clave',
      controlChannel: 14,
      reconnectMs: 2500,
      wsUrl: 'wss://10.0.0.5:9090?token=mi%20clave',
    });
  });

  it('Hybrid B+C controller switches atomically on program_change and manages Channel 16 live degrees', () => {
    const ctrl = createDalessandroLiveController();

    // Strategy B: atomic preset load (Bank 26 PC 0 -> Tetrachord_Major #1)
    const resPreset = ctrl.handleMidiControl({
      protocol: 'control',
      type: 'program_change',
      channel: 1,
      bank: 26,
      program: 0,
      timestamp: 1000,
    });
    expect(resPreset.action).toBe('preset');
    expect(resPreset.preset?.structure).toBe('Tetrachord_Major');
    expect(resPreset.degrees.length).toBeGreaterThan(0);
    expect(ctrl.getDegrees()).toEqual(resPreset.degrees);

    // Unknown preset is ignored without wiping current state
    const resInvalid = ctrl.handleMidiControl({
      protocol: 'control',
      type: 'program_change',
      channel: 1,
      bank: 99,
      program: 0,
      timestamp: 1001,
    });
    expect(resInvalid.action).toBe('ignored');
    expect(ctrl.getDegrees()).toEqual(resPreset.degrees);

    // Non-Channel 16 note events are ignored
    const resWrongCh = ctrl.handleMidiControl({
      protocol: 'control',
      type: 'noteon',
      channel: 1,
      note: 5,
      velocity: 100,
      timestamp: 1002,
    });
    expect(resWrongCh.action).toBe('ignored');

    // Strategy C: Channel 16 Note On switches cleanly to live chord lighting without leaking old preset
    const resOn1 = ctrl.handleMidiControl({
      protocol: 'control',
      type: 'noteon',
      channel: 16,
      note: 5,
      velocity: 100,
      timestamp: 1003,
    });
    expect(resOn1.action).toBe('live_update');
    expect(resOn1.degrees).toEqual([5]);

    const resOn2 = ctrl.handleMidiControl({
      protocol: 'control',
      type: 'noteon',
      channel: 16,
      note: 19,
      velocity: 90,
      timestamp: 1004,
    });
    expect(resOn2.action).toBe('live_update');
    expect(resOn2.degrees).toEqual([5, 19]);

    // Note On velocity 0 acts as Note Off
    const resVel0 = ctrl.handleMidiControl({
      protocol: 'control',
      type: 'noteon',
      channel: 16,
      note: 5,
      velocity: 0,
      timestamp: 1005,
    });
    expect(resVel0.action).toBe('live_update');
    expect(resVel0.degrees).toEqual([19]);

    // Explicit Note Off
    const resOff = ctrl.handleMidiControl({
      protocol: 'control',
      type: 'noteoff',
      channel: 16,
      note: 19,
      velocity: 0,
      timestamp: 1006,
    });
    expect(resOff.action).toBe('live_update');
    expect(resOff.degrees).toEqual([]);

    // Re-add then clear via all_notes_off
    ctrl.handleMidiControl({
      protocol: 'control',
      type: 'noteon',
      channel: 16,
      note: 10,
      velocity: 80,
      timestamp: 1007,
    });
    const resPanic = ctrl.handleMidiControl({
      protocol: 'control',
      type: 'all_notes_off',
      channel: 16,
      controller: 123,
      timestamp: 1008,
    });
    expect(resPanic.action).toBe('clear');
    expect(resPanic.degrees).toEqual([]);
  });
});
