import { describe, expect, it } from 'vitest';
import { NigeriaState } from '@constructtrack/types';
import { mapHeight, mapWidth, stateShapes } from './nigeria-geometry';

describe('Regional spend geography', () => {
  it('draws a distinct polygon for each state and the FCT, excluding the country marker', () => {
    expect(stateShapes.map(({ state }) => state).sort()).toEqual(Object.values(NigeriaState).sort());
    expect(new Set(stateShapes.map(({ d }) => d)).size).toBe(37);
    for (const { d, center: [x, y] } of stateShapes) {
      expect(d).toMatch(/^M.+Z$/);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(mapWidth);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(mapHeight);
    }
  });

  it('fits Nigeria to the viewBox instead of projecting the entire globe', () => {
    const centers = new Map(stateShapes.map(({ state, center }) => [state, center]));
    const [west, south] = centers.get(NigeriaState.LAGOS)!;
    const [east, north] = centers.get(NigeriaState.BORNO)!;
    expect(east - west).toBeGreaterThan(mapWidth * 0.65);
    expect(south - north).toBeGreaterThan(mapHeight * 0.45);
  });
});
