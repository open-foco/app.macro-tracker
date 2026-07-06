import { describe, it, expect } from 'vitest';
import { parseTextFoodEntries, convertToGrams } from '../lib/text-parser';

describe('parseTextFoodEntries', () => {
  it('should parse single entry "50g aveia"', () => {
    const result = parseTextFoodEntries('50g aveia');
    expect(result).toHaveLength(1);
    expect(result[0].foodName).toBe('aveia');
    expect(result[0].quantity).toBe(50);
    expect(result[0].unit).toBe('g');
  });

  it('should parse multiple entries separated by comma', () => {
    const result = parseTextFoodEntries('50g aveia, 10g feijão');
    expect(result).toHaveLength(2);
    expect(result[0].foodName).toBe('aveia');
    expect(result[1].foodName).toBe('feijão');
  });

  it('should parse entries separated by "e"', () => {
    const result = parseTextFoodEntries('50g arroz e 100g frango');
    expect(result).toHaveLength(2);
    expect(result[0].foodName).toBe('arroz');
    expect(result[1].foodName).toBe('frango');
  });

  it('should parse "FOOD QUANTITY UNIT" format', () => {
    const result = parseTextFoodEntries('aveia 50g');
    expect(result).toHaveLength(1);
    expect(result[0].foodName).toBe('aveia');
    expect(result[0].quantity).toBe(50);
  });

  it('should parse "QUANTITY UNIT de FOOD" format', () => {
    const result = parseTextFoodEntries('150 gramas de frango');
    expect(result).toHaveLength(1);
    expect(result[0].foodName).toBe('frango');
    expect(result[0].quantity).toBe(150);
  });

  it('should handle decimal quantities', () => {
    const result = parseTextFoodEntries('2.5g sal');
    expect(result).toHaveLength(1);
    expect(result[0].quantity).toBe(2.5);
  });

  it('should default to 100g if no quantity specified', () => {
    const result = parseTextFoodEntries('arroz');
    expect(result).toHaveLength(1);
    expect(result[0].quantity).toBe(100);
  });

  it('should handle newline separators', () => {
    const result = parseTextFoodEntries('50g aveia\n100g frango\n30g feijão');
    expect(result).toHaveLength(3);
  });

  it('should return empty array for empty input', () => {
    const result = parseTextFoodEntries('');
    expect(result).toHaveLength(0);
  });

  it('should return empty array for whitespace only', () => {
    const result = parseTextFoodEntries('   ');
    expect(result).toHaveLength(0);
  });

  it('should split "FOOD NUMBER FOOD" glued without a connector', () => {
    const result = parseTextFoodEntries('cuscuz 4 ovos mexidos');
    expect(result).toHaveLength(2);
    expect(result[0].foodName).toBe('cuscuz');
    expect(result[0].quantity).toBe(100);
    expect(result[1].foodName).toBe('ovos mexidos');
    expect(result[1].quantity).toBe(4);
    expect(result[1].unit).toBe('un');
  });

  it('should recognize "colher de sopa" as its own unit', () => {
    const result = parseTextFoodEntries('1 colher de sopa de açúcar');
    expect(result).toHaveLength(1);
    expect(result[0].foodName).toBe('açúcar');
    expect(result[0].unit).toBe('colher-sopa');
  });

  it('should recognize "colher de chá" as its own unit (distinct from sopa)', () => {
    const result = parseTextFoodEntries('2 colheres de chá de sal');
    expect(result).toHaveLength(1);
    expect(result[0].foodName).toBe('sal');
    expect(result[0].quantity).toBe(2);
    expect(result[0].unit).toBe('colher-cha');
  });

  it('should parse a bare "NUMBER FOOD" as a count (unidade)', () => {
    const result = parseTextFoodEntries('4 ovos cozidos');
    expect(result).toHaveLength(1);
    expect(result[0].foodName).toBe('ovos cozidos');
    expect(result[0].quantity).toBe(4);
    expect(result[0].unit).toBe('un');
  });

  it('should recognize "xícara" as its own unit', () => {
    const result = parseTextFoodEntries('2 xícaras de arroz');
    expect(result).toHaveLength(1);
    expect(result[0].foodName).toBe('arroz');
    expect(result[0].unit).toBe('xicara');
  });
});

describe('convertToGrams', () => {
  it('should convert grams to grams', () => {
    expect(convertToGrams(50, 'g')).toBe(50);
  });

  it('should convert ml to grams (1:1 ratio)', () => {
    expect(convertToGrams(100, 'ml')).toBe(100);
  });

  it('should convert units to grams (100g per unit)', () => {
    expect(convertToGrams(2, 'un')).toBe(200);
  });

  it('should handle fractional units', () => {
    expect(convertToGrams(0.5, 'un')).toBe(50);
  });

  it('should convert tablespoon/teaspoon/cup using generic averages', () => {
    expect(convertToGrams(1, 'colher-sopa')).toBe(15);
    expect(convertToGrams(1, 'colher-cha')).toBe(5);
    expect(convertToGrams(1, 'xicara')).toBe(120);
  });

  it('should use a known per-unit weight when the food name matches an override', () => {
    expect(convertToGrams(4, 'un', 'Ovo de galinha, cozido')).toBe(200);
    expect(convertToGrams(5, 'un', 'Ovo de galinha, cozido')).toBe(250);
    expect(convertToGrams(2, 'un', 'Banana prata')).toBe(200);
  });

  it('should fall back to 100g/unit when the food has no known weight', () => {
    expect(convertToGrams(3, 'un', 'Queijo muçarela')).toBe(300);
  });
});
