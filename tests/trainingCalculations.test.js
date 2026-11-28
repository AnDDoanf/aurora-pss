import { describe, expect, it } from 'vitest';
import {
  calculateDistribution,
  calculateTrainedStat,
  calculateTrainingPossibilities,
  getTrainingCapacity,
  isPrimaryTrainingStat,
  recommendPrograms,
  summarizeTraining
} from '../src/features/training/trainingCalculations';

const program = {
  id: 1,
  name: 'Balanced',
  hp: 2,
  atk: 2,
  rpr: 0,
  abl: 0,
  sta: 0,
  plt: 0,
  sci: 0,
  eng: 0,
  wpn: 0,
  fatigue: 6,
  duration: 3600,
  variableChance: 0.25,
  minGuarantee: 2
};

describe('crew training calculations', () => {
  it('prefers the API capacity and falls back to rarity', () => {
    expect(getTrainingCapacity({ rarity: 'Legendary', raw: { TrainingCapacity: 115 } })).toBe(115);
    expect(getTrainingCapacity({ rarity: 'Legendary' })).toBe(130);
  });

  it('uses the current Legendary cap with older snapshots and applies CRISPR bonuses', () => {
    const crew = { rarity: 'Legendary', raw: { TrainingCapacity: '110' } };
    expect(getTrainingCapacity(crew)).toBe(130);
    expect(getTrainingCapacity(crew, 1)).toBe(136);
    expect(getTrainingCapacity(crew, 2)).toBe(140);
    expect(getTrainingCapacity({ rarity: 'Legendary', raw: { TrainingCapacity: 130 } }, 2)).toBe(140);
    expect(getTrainingCapacity({ rarity: 'Special', raw: { TrainingCapacity: 110 } })).toBe(110);
  });

  it('summarizes spent, remaining, and overflow points', () => {
    expect(summarizeTraining({ hp: 40, atk: 20 }, 50)).toEqual({
      spent: 60,
      remaining: 0,
      overCapacity: 10
    });
  });

  it('applies training percentages and uses the stat rounding rules', () => {
    expect(calculateTrainedStat(10, 5, 'hp')).toBe(11);
    expect(calculateTrainedStat(10, 4, 'hp')).toBe(10);
    expect(calculateTrainedStat(7.2, 15, 'atk')).toBe(8.3);
  });

  it('distributes points using chance weights and variability', () => {
    const hp = calculateDistribution(program, 100, 'hp', 'regular').find((item) => item.key === 'hp');
    expect(hp.share).toBe(0.5);
    expect(hp.expected).toBe(50);
    expect(hp.min).toBe(37.5);
    expect(hp.max).toBe(62.5);
  });

  it('biases Elite outcomes toward the selected stat', () => {
    const regular = calculateDistribution(program, 100, 'hp', 'regular').find((item) => item.key === 'hp');
    const elite = calculateDistribution(program, 100, 'hp', 'elite').find((item) => item.key === 'hp');
    expect(elite.share).toBeGreaterThan(regular.share);
  });

  it('ranks fatigue-compatible target programs first', () => {
    const blocked = { ...program, id: 2, name: 'Blocked', hp: 10, atk: 0, fatigue: 24 };
    const available = { ...program, id: 3, name: 'Available', hp: 3, atk: 1, fatigue: 1 };
    expect(recommendPrograms([blocked, available], 'hp', 'regular', 90)[0].id).toBe(3);
  });

  it('does not recommend rank-100 instant consumables over repeatable training', () => {
    const instant = { ...program, id: 4, rank: 100, hp: 20, atk: 0, fatigue: 0 };
    const repeatable = { ...program, id: 5, rank: 1, hp: 3, atk: 1, fatigue: 1 };
    expect(recommendPrograms([instant, repeatable], 'hp')[0].id).toBe(5);
  });

  it('accepts only programs where the target has the highest chance weight', () => {
    expect(isPrimaryTrainingStat({ ...program, hp: 2, atk: 2 }, 'hp')).toBe(true);
    expect(isPrimaryTrainingStat({ ...program, hp: 1, atk: 3 }, 'hp')).toBe(false);
  });

  it('recalculates possibilities from fatigue and current training points', () => {
    const focused = { ...program, hp: 3, atk: 0, minGuarantee: 1 };
    const fresh = calculateTrainingPossibilities(focused, 100, { hp: 0 }, 0, 'hp');
    const tired = calculateTrainingPossibilities(focused, 100, { hp: 0 }, 75, 'hp');
    const trained = calculateTrainingPossibilities(focused, 100, { hp: 50 }, 0, 'hp');
    expect(fresh.find((row) => row.key === 'hp').max).toBeGreaterThan(tired.find((row) => row.key === 'hp').max);
    expect(fresh.find((row) => row.key === 'hp').max).toBeGreaterThan(trained.find((row) => row.key === 'hp').max);
    expect(fresh.find((row) => row.key === 'hp').min).toBe(1);
  });

  it('applies both total and per-stat saturation from the reference model', () => {
    const focused = { ...program, hp: 12, atk: 0, minGuarantee: 0 };
    const hpHeavy = calculateTrainingPossibilities(focused, 100, { hp: 50 }, 0, 'hp');
    const otherHeavy = calculateTrainingPossibilities(focused, 100, { atk: 50 }, 0, 'hp');
    expect(hpHeavy.find((row) => row.key === 'hp').max).toBe(3);
    expect(otherHeavy.find((row) => row.key === 'hp').max).toBe(6);
  });

  it('uses the reference fatigue threshold and Stamina ceiling rule', () => {
    const hpProgram = { ...program, hp: 4, atk: 0, minGuarantee: 0 };
    const staProgram = { ...program, hp: 0, sta: 4, minGuarantee: 0 };
    const threshold = calculateTrainingPossibilities(hpProgram, 100, {}, 25, 'hp');
    const tiredHp = calculateTrainingPossibilities(hpProgram, 100, {}, 75, 'hp');
    const tiredSta = calculateTrainingPossibilities(staProgram, 100, {}, 75, 'sta');
    expect(threshold.find((row) => row.key === 'hp').max).toBe(4);
    expect(tiredHp.find((row) => row.key === 'hp').max).toBe(1);
    expect(tiredSta.find((row) => row.key === 'sta').max).toBe(2);
  });

  it('preserves the API minimum guarantee at full fatigue', () => {
    const guaranteed = { ...program, hp: 25, atk: 0, minGuarantee: 4 };
    const result = calculateTrainingPossibilities(guaranteed, 110, {}, 100, 'hp');
    expect(result.find((row) => row.key === 'hp')).toMatchObject({ min: 4, max: 4 });
  });
});
