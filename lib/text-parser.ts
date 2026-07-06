/**
 * Parse food entries from text like "50g aveia 10g feijão"
 * Returns array of {foodName, quantity} for search
 */

export type FoodUnit = 'g' | 'ml' | 'un' | 'colher-cha' | 'colher-sopa' | 'xicara';

export interface ParsedFoodEntry {
  foodName: string;
  quantity: number;
  unit: FoodUnit;
}

/**
 * Simple regex-based parser for food entries
 * Handles patterns like:
 * - "50g aveia"
 * - "150 gramas de frango"
 * - "2 xícaras de arroz"
 * - "1 colher de sopa de açúcar"
 * - "aveia 50g"
 *
 * Multi-word units ("colher de sopa"/"colher de chá") must come before the
 * bare "colher(es)?" alternative so normalizeUnit can tell them apart.
 * Note: plural of "colher" is "colheres" (+es), not "colhers" (+s).
 */
const UNIT_ALTERNATION =
  'colher(?:es)?\\s+de\\s+ch[áa]|colher(?:es)?\\s+de\\s+sopa|colher(?:es)?|x[íi]caras?|gramas?|mililitros?|unidades?|g|ml|un';
const LEADING_QUANTITY_DE = new RegExp(`^(\\d+(?:\\.\\d+)?)\\s*(${UNIT_ALTERNATION})\\s+de\\s+`, 'i');
const LEADING_QUANTITY = new RegExp(`^(\\d+(?:\\.\\d+)?)\\s*(${UNIT_ALTERNATION})\\s+`, 'i');
const NEXT_QUANTITY = new RegExp(`\\d+(?:\\.\\d+)?\\s*(?:${UNIT_ALTERNATION})\\b`, 'i');

export function parseTextFoodEntries(text: string): ParsedFoodEntry[] {
  if (!text.trim()) return [];

  const entries: ParsedFoodEntry[] = [];

  // Split by common delimiters (comma, "e", newline)
  const parts = text
    .split(/[,\n]|(?:\s+e\s+)/i)
    .map(p => p.trim())
    .filter(p => p.length > 0);

  for (const part of parts) {
    const chained = parseChainedEntries(part);
    if (chained.length > 0) {
      entries.push(...chained);
      continue;
    }
    const implicitSplit = parseImplicitCountSplit(part);
    if (implicitSplit) {
      entries.push(...implicitSplit);
      continue;
    }
    const parsed = parseSingleEntry(part);
    if (parsed) {
      entries.push(parsed);
    }
  }

  return entries;
}

/**
 * Handles two foods glued together without a connector where the second one
 * has no explicit unit — natural speech often drops "e"/"," and states a bare
 * count instead of a unit ("cuscuz 4 ovos mexidos"). Splits into a default
 * (100g) entry for the leading food and a count ('un') entry for the rest.
 */
function parseImplicitCountSplit(text: string): ParsedFoodEntry[] | null {
  const match = text.match(/^(.+?)\s+(\d+(?:\.\d+)?)\s+([a-zà-ÿ].+)$/i);
  if (!match) return null;

  const before = match[1].trim();
  const after = match[3].trim();
  if (before.length <= 2 || !after) return null;

  // If "after" starts with a known unit word, this is a regular
  // "FOOD NUMBER UNIT ..." case — let the existing patterns handle it.
  const unitStart = new RegExp(`^(${UNIT_ALTERNATION})\\b`, 'i');
  if (unitStart.test(after)) return null;

  return [
    { foodName: before, quantity: 100, unit: 'g' },
    { foodName: after, quantity: parseFloat(match[2]), unit: 'un' },
  ];
}

/**
 * Handles multiple "quantity unit [de] food" runs glued together without a
 * separator (common in dictated speech, e.g. "200g de feijão 100g de aveia").
 * Each run's food name is cut off as soon as the next quantity token starts.
 */
function parseChainedEntries(text: string): ParsedFoodEntry[] {
  const entries: ParsedFoodEntry[] = [];
  let remaining = text.trim();

  while (remaining.length > 0) {
    const match = remaining.match(LEADING_QUANTITY_DE) ?? remaining.match(LEADING_QUANTITY);
    if (!match) break;

    const quantity = parseFloat(match[1]);
    const unit = normalizeUnit(match[2]);
    const rest = remaining.slice(match[0].length);

    const next = rest.match(NEXT_QUANTITY);
    const foodName = (next ? rest.slice(0, next.index) : rest)
      .replace(/[\s,]*\be\b\s*$/i, '')
      .trim();

    if (!foodName) break;
    entries.push({ foodName, quantity, unit });

    if (!next || next.index === undefined) break;
    remaining = rest.slice(next.index);
  }

  // Only a single run found — let the caller's normal single-entry parsing
  // handle it (preserves "food first" ordering support).
  return entries.length > 1 ? entries : [];
}

const SINGLE_UNIT_DE = new RegExp(`^(\\d+(?:\\.\\d+)?)\\s*(${UNIT_ALTERNATION})\\s+de\\s+(.+)$`, 'i');
const SINGLE_UNIT = new RegExp(`^(\\d+(?:\\.\\d+)?)\\s*(${UNIT_ALTERNATION})\\s+(.+)$`, 'i');
const SINGLE_UNIT_TRAILING = new RegExp(`^(.+?)\\s+(\\d+(?:\\.\\d+)?)\\s*(${UNIT_ALTERNATION})$`, 'i');
const SINGLE_BARE_COUNT = /^(\d+(?:\.\d+)?)\s+([a-zà-ÿ].+)$/i;

function parseSingleEntry(text: string): ParsedFoodEntry | null {
  // Pattern: "50g aveia" or "aveia 50g" or "150 gramas de frango"

  // Try pattern: "NUMBER UNIT de FOOD" FIRST (e.g., "150 gramas de frango")
  let match = text.match(SINGLE_UNIT_DE);
  if (match) {
    const quantity = parseFloat(match[1]);
    const unit = normalizeUnit(match[2]);
    const foodName = match[3].trim();
    return { foodName, quantity, unit };
  }

  // Try pattern: "NUMBER UNIT FOOD" (e.g., "50g aveia")
  match = text.match(SINGLE_UNIT);
  if (match) {
    const quantity = parseFloat(match[1]);
    const unit = normalizeUnit(match[2]);
    const foodName = match[3].trim();
    return { foodName, quantity, unit };
  }

  // Try pattern: "FOOD NUMBER UNIT" (e.g., "aveia 50g")
  match = text.match(SINGLE_UNIT_TRAILING);
  if (match) {
    const foodName = match[1].trim();
    const quantity = parseFloat(match[2]);
    const unit = normalizeUnit(match[3]);
    return { foodName, quantity, unit };
  }

  // Try pattern: "NUMBER FOOD" with no unit word — a bare count
  // (e.g. "4 ovos"). Must come after the unit-tagged patterns above so an
  // explicit unit always wins.
  match = text.match(SINGLE_BARE_COUNT);
  if (match) {
    const quantity = parseFloat(match[1]);
    const foodName = match[2].trim();
    return { foodName, quantity, unit: 'un' };
  }

  // Fallback: just food name, assume 100g
  const foodName = text.trim();
  if (foodName.length > 2) {
    return { foodName, quantity: 100, unit: 'g' };
  }

  return null;
}

function normalizeUnit(unit: string): FoodUnit {
  const lower = unit
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, ''); // strip accents so "chá"/"cha" match the same way

  if (lower.includes('colher') && lower.includes('cha')) return 'colher-cha';
  if (lower.includes('colher') && lower.includes('sopa')) return 'colher-sopa';
  if (lower.includes('colher')) return 'colher-sopa'; // bare "colher" defaults to tablespoon
  if (lower.includes('xicara')) return 'xicara';
  if (lower.includes('unidade')) return 'un';
  if (lower.includes('ml') || lower.includes('mililitro')) return 'ml';
  if (lower.includes('g')) return 'g';
  return 'un';
}

// Generic gram equivalents for household measures — averages, not exact
// (a tablespoon of oil and a tablespoon of flour don't weigh the same).
const GENERIC_UNIT_GRAMS: Partial<Record<FoodUnit, number>> = {
  'colher-cha': 5,
  'colher-sopa': 15,
  xicara: 120,
};

// A handful of common foods where "unidade" has an obvious, mostly-fixed
// weight — used instead of the 100g/unit fallback when the food is known.
const UNIT_WEIGHT_OVERRIDES: Array<{ match: RegExp; grams: number }> = [
  { match: /\bovos?\b/i, grams: 50 },
  { match: /\bbananas?\b/i, grams: 100 },
  { match: /\bfatias?\b/i, grams: 25 },
  { match: /\bp(ã|a)(o|es)\b/i, grams: 50 },
  { match: /\bma(ç|c)(ã|a)s?\b/i, grams: 130 },
  { match: /\blaranjas?\b/i, grams: 180 },
];

const UNIT_LABELS: Record<FoodUnit, string> = {
  g: 'g',
  ml: 'ml',
  un: 'un',
  'colher-cha': 'colher(es) de chá',
  'colher-sopa': 'colher(es) de sopa',
  xicara: 'xícara(s)',
};

export function formatUnit(unit: FoodUnit): string {
  return UNIT_LABELS[unit];
}

/**
 * Convert quantity to grams (for standardization).
 * `foodName` (when known) lets common counted foods ("ovo", "banana"...)
 * resolve to a realistic weight instead of the generic 100g/unit fallback.
 * Still approximate — the UI always lets the user edit the final grams.
 */
export function convertToGrams(quantity: number, unit: FoodUnit, foodName?: string): number {
  switch (unit) {
    case 'g':
    case 'ml':
      // Rough estimate for ml: 1ml ≈ 1g for most foods
      return quantity;
    case 'colher-cha':
    case 'colher-sopa':
    case 'xicara':
      return quantity * (GENERIC_UNIT_GRAMS[unit] ?? 1);
    case 'un': {
      const override = foodName
        ? UNIT_WEIGHT_OVERRIDES.find((o) => o.match.test(foodName))
        : undefined;
      return quantity * (override?.grams ?? 100);
    }
    default:
      return quantity;
  }
}
