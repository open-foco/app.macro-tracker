import { describe, it, expect } from 'vitest';
import { searchTacoFoods } from '../lib/taco-foods';

describe('searchTacoFoods', () => {
  it('should match "ovos mexidos" (plural) against "Ovo mexido"', () => {
    const result = searchTacoFoods('ovos mexidos');
    expect(result.length).toBeGreaterThan(0);
    expect(result[0].name).toBe('Ovo mexido');
  });

  it('should still match exact singular query', () => {
    const result = searchTacoFoods('ovo mexido');
    expect(result[0].name).toBe('Ovo mexido');
  });

  it('should return empty for unknown food', () => {
    const result = searchTacoFoods('xyzabc123');
    expect(result).toHaveLength(0);
  });
});
