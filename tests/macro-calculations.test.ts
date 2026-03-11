import { describe, it, expect } from 'vitest';
import {
  calculateMacros,
  sumMacros,
  sumMealsMacros,
  getTodayDate,
  createDefaultMeals,
  generateId,
  Food,
  FoodEntry,
  MealSection,
} from '../lib/types';

const mockFood: Food = {
  id: 'test-food-1',
  name: 'Arroz cozido',
  per100g: {
    calories: 130,
    protein: 2.7,
    carbs: 28.1,
    fat: 0.3,
  },
  source: 'manual',
};

const mockFood2: Food = {
  id: 'test-food-2',
  name: 'Frango grelhado',
  per100g: {
    calories: 165,
    protein: 31,
    carbs: 0,
    fat: 3.6,
  },
  source: 'manual',
};

describe('calculateMacros', () => {
  it('should calculate macros for 100g correctly', () => {
    const result = calculateMacros(mockFood, 100);
    expect(result.calories).toBe(130);
    expect(result.protein).toBe(2.7);
    expect(result.carbs).toBe(28.1);
    expect(result.fat).toBe(0.3);
  });

  it('should calculate macros for 50g correctly', () => {
    const result = calculateMacros(mockFood, 50);
    expect(result.calories).toBe(65);
    expect(result.protein).toBe(1.4);
    expect(result.carbs).toBe(14.1);
    expect(result.fat).toBe(0.2);
  });

  it('should calculate macros for 200g correctly', () => {
    const result = calculateMacros(mockFood, 200);
    expect(result.calories).toBe(260);
    expect(result.protein).toBe(5.4);
    expect(result.carbs).toBe(56.2);
    expect(result.fat).toBe(0.6);
  });

  it('should return zeros for 0g', () => {
    const result = calculateMacros(mockFood, 0);
    expect(result.calories).toBe(0);
    expect(result.protein).toBe(0);
    expect(result.carbs).toBe(0);
    expect(result.fat).toBe(0);
  });
});

describe('sumMacros', () => {
  it('should sum macros from multiple entries', () => {
    const entries: FoodEntry[] = [
      {
        id: 'e1',
        food: mockFood,
        quantity: 150,
        macros: calculateMacros(mockFood, 150),
        addedAt: new Date().toISOString(),
      },
      {
        id: 'e2',
        food: mockFood2,
        quantity: 120,
        macros: calculateMacros(mockFood2, 120),
        addedAt: new Date().toISOString(),
      },
    ];

    const result = sumMacros(entries);
    // Arroz 150g: 195 kcal, 4.1g prot, 42.2g carbs, 0.5g fat
    // Frango 120g: 198 kcal, 37.2g prot, 0g carbs, 4.3g fat
    expect(result.calories).toBeCloseTo(195 + 198, 0);
    expect(result.protein).toBeCloseTo(4.1 + 37.2, 0);
    expect(result.carbs).toBeCloseTo(42.2, 0);
    expect(result.fat).toBeCloseTo(0.5 + 4.3, 0);
  });

  it('should return zeros for empty entries', () => {
    const result = sumMacros([]);
    expect(result.calories).toBe(0);
    expect(result.protein).toBe(0);
    expect(result.carbs).toBe(0);
    expect(result.fat).toBe(0);
  });
});

describe('sumMealsMacros', () => {
  it('should sum macros across multiple meal sections', () => {
    const entry1: FoodEntry = {
      id: 'e1',
      food: mockFood,
      quantity: 100,
      macros: calculateMacros(mockFood, 100),
      addedAt: new Date().toISOString(),
    };
    const entry2: FoodEntry = {
      id: 'e2',
      food: mockFood2,
      quantity: 100,
      macros: calculateMacros(mockFood2, 100),
      addedAt: new Date().toISOString(),
    };

    const meals: MealSection[] = [
      { id: 'm1', name: 'Café', entries: [entry1], order: 0 },
      { id: 'm2', name: 'Almoço', entries: [entry2], order: 1 },
    ];

    const result = sumMealsMacros(meals);
    expect(result.calories).toBeCloseTo(130 + 165, 0);
    expect(result.protein).toBeCloseTo(2.7 + 31, 0);
  });
});

describe('createDefaultMeals', () => {
  it('should create default meal sections', () => {
    const meals = createDefaultMeals();
    expect(meals.length).toBeGreaterThan(0);
    expect(meals[0].entries).toEqual([]);
    expect(meals[0].id).toBeTruthy();
  });

  it('should create custom meal sections', () => {
    const meals = createDefaultMeals(['Café', 'Almoço', 'Jantar']);
    expect(meals.length).toBe(3);
    expect(meals[0].name).toBe('Café');
    expect(meals[1].name).toBe('Almoço');
    expect(meals[2].name).toBe('Jantar');
  });
});

describe('getTodayDate', () => {
  it('should return date in YYYY-MM-DD format', () => {
    const date = getTodayDate();
    expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('generateId', () => {
  it('should generate unique IDs', () => {
    const id1 = generateId();
    const id2 = generateId();
    expect(id1).not.toBe(id2);
    expect(id1.length).toBeGreaterThan(5);
  });
});
