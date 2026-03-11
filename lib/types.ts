// ============================================================
// MacroTracker — Core Types
// ============================================================

export interface Macros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Food {
  id: string;
  name: string;
  brand?: string;
  /** Macros per 100g */
  per100g: Macros;
  /** Optional serving size in grams */
  servingSize?: number;
  servingUnit?: string;
  isFavorite?: boolean;
  /** Source: 'manual' | 'openfoodfacts' | 'saved' */
  source?: string;
  barcode?: string;
  /** True if created manually by user */
  isManual?: boolean;
  /** When manually created */
  createdAt?: string;
}

export interface FoodEntry {
  id: string;
  food: Food;
  /** Quantity in grams */
  quantity: number;
  /** Calculated macros for this entry */
  macros: Macros;
  addedAt: string; // ISO date string
}

export interface MealSection {
  id: string;
  name: string;
  entries: FoodEntry[];
  order: number;
}

export interface DayLog {
  date: string; // YYYY-MM-DD
  meals: MealSection[];
  totalMacros: Macros;
  /** true = user manually marked as on-diet */
  manuallyMarked?: boolean;
}

export interface Goals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface SavedMeal {
  id: string;
  name: string;
  entries: Array<{
    food: Food;
    quantity: number;
  }>;
  createdAt: string;
}

export interface AppSettings {
  /** Margin of error for adherence calendar (0-1, e.g. 0.05 = 5%) */
  adherenceMargin: number;
  /** Default meal sections */
  defaultMealSections: string[];
  /** Notification settings */
  notifications?: {
    enabled: boolean;
    morningReminder: boolean;
    morningTime: string;
    afternoonReminder: boolean;
    afternoonTime: string;
    eveningReminder: boolean;
    eveningTime: string;
  };
}

export type AdherenceStatus = 'on-track' | 'off-track' | 'no-data' | 'manual';

export interface CalendarDay {
  date: string;
  status: AdherenceStatus;
  totalCalories?: number;
  goalCalories?: number;
}

// ============================================================
// Utility: calculate macros for a given quantity
// ============================================================
export function calculateMacros(food: Food, quantityGrams: number): Macros {
  const factor = quantityGrams / 100;
  return {
    calories: Math.round(food.per100g.calories * factor * 10) / 10,
    protein: Math.round(food.per100g.protein * factor * 10) / 10,
    carbs: Math.round(food.per100g.carbs * factor * 10) / 10,
    fat: Math.round(food.per100g.fat * factor * 10) / 10,
  };
}

export function sumMacros(entries: FoodEntry[]): Macros {
  return entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.macros.calories,
      protein: acc.protein + e.macros.protein,
      carbs: acc.carbs + e.macros.carbs,
      fat: acc.fat + e.macros.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

export function sumMealsMacros(meals: MealSection[]): Macros {
  const allEntries = meals.flatMap((m) => m.entries);
  return sumMacros(allEntries);
}

export function getTodayDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
}

export function formatDateShort(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

export const DEFAULT_GOALS: Goals = {
  calories: 2000,
  protein: 150,
  carbs: 200,
  fat: 65,
};

export const DEFAULT_SETTINGS: AppSettings = {
  adherenceMargin: 0.05,
  defaultMealSections: ['Café da manhã', 'Almoço', 'Jantar', 'Lanche'],
};

export function createDefaultMeals(names?: string[]): MealSection[] {
  const sections = names ?? DEFAULT_SETTINGS.defaultMealSections;
  return sections.map((name, i) => ({
    id: `meal-${i}-${Date.now()}`,
    name,
    entries: [],
    order: i,
  }));
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
