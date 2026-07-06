import { Food, Macros } from './types';
import tacoTable from './taco-data.json';

/**
 * Full TACO table (Tabela Brasileira de Composição de Alimentos, NEPA/UNICAMP
 * 4th edition — public domain nutritional data), trimmed to the macros this
 * app needs. Source: https://github.com/marcelosanto/tabela_taco
 *
 * Open Food Facts indexes barcoded/branded products, so generic terms like
 * "arroz" or "batata" match random packaged snacks instead of the food
 * itself. This local table is checked first so staple/home-cooked foods get
 * accurate per-100g values without hitting the network.
 *
 * Values are per 100g.
 */
interface TacoFoodDef {
  name: string;
  per100g: Macros;
}

// Preparations that are common in everyday speech but aren't in the official
// TACO table (which only lists cru/cozido/frito per ingredient, not dishes).
const EXTRA_FOODS: TacoFoodDef[] = [
  { name: 'Ovo mexido', per100g: { calories: 149, protein: 10.0, carbs: 1.6, fat: 11.0 } },
];

const TACO_FOODS: TacoFoodDef[] = [...(tacoTable as TacoFoodDef[]), ...EXTRA_FOODS];

const COMBINING_DIACRITICS = /[̀-ͯ]/g;

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(COMBINING_DIACRITICS, '')
    .trim();
}

function slugify(text: string): string {
  return normalize(text).replace(/[^a-z0-9]+/g, '-');
}

function toFood(def: TacoFoodDef, index: number): Food {
  return {
    // Index suffix avoids id collisions for the handful of duplicate names
    // in the source table (e.g. "Maria mole" appears twice).
    id: `taco-${slugify(def.name)}-${index}`,
    name: def.name,
    per100g: def.per100g,
    source: 'taco',
  };
}

/**
 * Matches a free-text query against the TACO table by word overlap.
 * Returns [] when nothing scores — caller should fall back to Open Food Facts.
 */
export function searchTacoFoods(query: string): Food[] {
  const q = normalize(query);
  if (!q) return [];
  const qWords = q.split(/\s+/).filter((w) => w.length >= 3);
  if (qWords.length === 0) return [];

  const scored = TACO_FOODS.map((def, index) => {
    const name = normalize(def.name);
    let score = 0;
    if (name.includes(q)) score += 100;
    for (const w of qWords) {
      // Plain substring match, or singular/plural variant (query "ovos"
      // should still match table entry "ovo").
      const singular = w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : null;
      if (name.includes(w) || (singular && name.includes(singular))) score += 10;
    }
    return { def, index, score };
  }).filter((x) => x.score > 0);

  scored.sort((a, b) => b.score - a.score || a.def.name.length - b.def.name.length);

  // Index into the fixed TACO_FOODS table (not the sorted result position) so
  // a food's id stays stable across searches — favorites are matched by id.
  return scored.slice(0, 8).map((x) => toFood(x.def, x.index));
}
