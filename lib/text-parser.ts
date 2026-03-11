/**
 * Parse food entries from text like "50g aveia 10g feijão"
 * Returns array of {foodName, quantity} for search
 */

export interface ParsedFoodEntry {
  foodName: string;
  quantity: number;
  unit: 'g' | 'ml' | 'un'; // grams, milliliters, units
}

/**
 * Simple regex-based parser for food entries
 * Handles patterns like:
 * - "50g aveia"
 * - "150 gramas de frango"
 * - "2 xícaras de arroz"
 * - "aveia 50g"
 */
export function parseTextFoodEntries(text: string): ParsedFoodEntry[] {
  if (!text.trim()) return [];

  const entries: ParsedFoodEntry[] = [];
  
  // Split by common delimiters (comma, "e", newline)
  const parts = text
    .split(/[,\n]|(?:\s+e\s+)/i)
    .map(p => p.trim())
    .filter(p => p.length > 0);

  for (const part of parts) {
    const parsed = parseSingleEntry(part);
    if (parsed) {
      entries.push(parsed);
    }
  }

  return entries;
}

function parseSingleEntry(text: string): ParsedFoodEntry | null {
  // Pattern: "50g aveia" or "aveia 50g" or "150 gramas de frango"
  
  // Try pattern: "NUMBER UNIT de FOOD" FIRST (e.g., "150 gramas de frango")
  let match = text.match(/^(\d+(?:\.\d+)?)\s*(g|ml|gramas|mililitros|xícara|xícaras|colher|colheres|unidade|un)\s+de\s+(.+)$/i);
  if (match) {
    const quantity = parseFloat(match[1]);
    const unit = normalizeUnit(match[2]);
    const foodName = match[3].trim();
    return { foodName, quantity, unit };
  }
  
  // Try pattern: "NUMBER UNIT FOOD" (e.g., "50g aveia")
  match = text.match(/^(\d+(?:\.\d+)?)\s*(g|ml|gramas|mililitros|xícara|xícaras|colher|colheres|unidade|un)\s+(.+)$/i);
  if (match) {
    const quantity = parseFloat(match[1]);
    const unit = normalizeUnit(match[2]);
    const foodName = match[3].trim();
    return { foodName, quantity, unit };
  }

  // Try pattern: "FOOD NUMBER UNIT" (e.g., "aveia 50g")
  match = text.match(/^(.+?)\s+(\d+(?:\.\d+)?)\s*(g|ml|gramas|mililitros|xícara|xícaras|colher|colheres|unidade|un)$/i);
  if (match) {
    const foodName = match[1].trim();
    const quantity = parseFloat(match[2]);
    const unit = normalizeUnit(match[3]);
    return { foodName, quantity, unit };
  }

  // Fallback: just food name, assume 100g
  const foodName = text.trim();
  if (foodName.length > 2) {
    return { foodName, quantity: 100, unit: 'g' };
  }

  return null;
}

function normalizeUnit(unit: string): 'g' | 'ml' | 'un' {
  const lower = unit.toLowerCase();
  if (lower.includes('g')) return 'g';
  if (lower.includes('ml')) return 'ml';
  return 'un';
}

/**
 * Convert quantity to grams (for standardization)
 * Note: This is approximate for volume/units
 */
export function convertToGrams(quantity: number, unit: 'g' | 'ml' | 'un'): number {
  switch (unit) {
    case 'g':
      return quantity;
    case 'ml':
      // Rough estimate: 1ml ≈ 1g for most foods
      return quantity;
    case 'un':
      // Assume 100g per unit (should be refined per food type)
      return quantity * 100;
    default:
      return quantity;
  }
}
