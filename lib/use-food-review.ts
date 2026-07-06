import { useState } from 'react';
import { Food } from './types';
import { parseTextFoodEntries, FoodUnit } from './text-parser';
import { searchFoods } from './food-api';

export interface ReviewEntry {
  foodName: string;
  quantity: number;
  unit: FoodUnit;
  food?: Food;
  candidates: Food[];
}

/**
 * Shared state/logic for the "parse free text into food entries, let the
 * user confirm/swap matches, then add the selected ones" flow used by both
 * the text and audio input screens.
 */
export function useFoodReview() {
  const [parsedEntries, setParsedEntries] = useState<ReviewEntry[]>([]);
  const [selectedFoods, setSelectedFoods] = useState<Map<string, Food>>(new Map());
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const parseAndSearch = async (text: string): Promise<ReviewEntry[]> => {
    const entries = parseTextFoodEntries(text);
    if (entries.length === 0) {
      setParsedEntries([]);
      return [];
    }

    setIsSearching(true);
    const withFoods = await Promise.all(
      entries.map(async (entry) => {
        const results = await searchFoods(entry.foodName);
        return { ...entry, food: results[0], candidates: results };
      })
    );
    setIsSearching(false);
    setSelectedFoods(new Map());
    setParsedEntries(withFoods);
    return withFoods;
  };

  const handleSelectFood = (index: number, food: Food) => {
    const key = `${index}-${food.id}`;
    setSelectedFoods((prev) => {
      const next = new Map(prev);
      if (next.has(key)) next.delete(key);
      else next.set(key, food);
      return next;
    });
  };

  const handlePickCandidate = (index: number, food: Food) => {
    setParsedEntries((prev) =>
      prev.map((entry, i) => (i === index ? { ...entry, food } : entry))
    );
    // Carry the checkbox selection over to the new food (key includes food.id).
    setSelectedFoods((prev) => {
      const entry = parsedEntries[index];
      if (!entry?.food) return prev;
      const oldKey = `${index}-${entry.food.id}`;
      if (!prev.has(oldKey)) return prev;
      const next = new Map(prev);
      next.delete(oldKey);
      next.set(`${index}-${food.id}`, food);
      return next;
    });
    setPickerIndex(null);
  };

  const foundEntries = parsedEntries.filter((e) => e.food);
  const allSelected = foundEntries.length > 0 && selectedFoods.size === foundEntries.length;

  const handleToggleSelectAll = () => {
    if (allSelected) {
      setSelectedFoods(new Map());
      return;
    }
    const all = new Map<string, Food>();
    parsedEntries.forEach((entry, index) => {
      if (entry.food) all.set(`${index}-${entry.food.id}`, entry.food);
    });
    setSelectedFoods(all);
  };

  const reset = () => {
    setParsedEntries([]);
    setSelectedFoods(new Map());
    setPickerIndex(null);
  };

  return {
    parsedEntries,
    selectedFoods,
    pickerIndex,
    setPickerIndex,
    isSearching,
    parseAndSearch,
    handleSelectFood,
    handlePickCandidate,
    handleToggleSelectAll,
    foundEntries,
    allSelected,
    reset,
  };
}
