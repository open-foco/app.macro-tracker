import { Food, generateId } from './types';
import { CONFIG } from './config';
import { searchTacoFoods } from './taco-foods';

// Use Brazil-specific endpoint for better results
const OFF_BASE = CONFIG.openFoodFacts.base;
const OFF_WORLD = CONFIG.openFoodFacts.world;

export interface FoodApiClient {
  searchFoods(query: string, page?: number): Promise<Food[]>;
  searchFoodsByBarcode(barcode: string): Promise<Food | null>;
}

interface OFFProduct {
  id: string;
  product_name?: string;
  brands?: string;
  nutriments?: {
    'energy-kcal_100g'?: number;
    'energy-kcal'?: number;
    proteins_100g?: number;
    carbohydrates_100g?: number;
    fat_100g?: number;
  };
  serving_size?: string;
  serving_quantity?: number;
  code?: string;
  countries_tags?: string[];
}

function parseOFFProduct(p: OFFProduct): Food | null {
  const name = p.product_name?.trim();
  if (!name) return null;

  const n = p.nutriments ?? {};
  const calories = n['energy-kcal_100g'] ?? n['energy-kcal'] ?? 0;
  const protein = n.proteins_100g ?? 0;
  const carbs = n.carbohydrates_100g ?? 0;
  const fat = n.fat_100g ?? 0;

  // Skip entries with no nutritional data
  if (calories === 0 && protein === 0 && carbs === 0 && fat === 0) return null;

  return {
    id: p.code ? `off-${p.code}` : generateId(),
    name,
    brand: p.brands?.split(',')[0]?.trim(),
    per100g: {
      calories: Math.round(calories * 10) / 10,
      protein: Math.round(protein * 10) / 10,
      carbs: Math.round(carbs * 10) / 10,
      fat: Math.round(fat * 10) / 10,
    },
    servingSize: p.serving_quantity,
    servingUnit: p.serving_size,
    source: 'openfoodfacts',
    barcode: p.code,
  };
}

class OpenFoodFactsClient implements FoodApiClient {
  // ─── Cache ──────────────────────────────────────────────────────────────
  private searchCache = new Map<string, Food[]>();
  private readonly CACHE_MAX_SIZE = 100;

  private cacheSet(key: string, value: Food[]) {
    if (this.searchCache.size >= this.CACHE_MAX_SIZE) {
      // Remove oldest entry
      const firstKey = this.searchCache.keys().next().value;
      if (firstKey !== undefined) this.searchCache.delete(firstKey);
    }
    this.searchCache.set(key, value);
  }

  // ─── Request throttling ─────────────────────────────────────────────────
  // OFF rate-limits bursts of concurrent requests (returns HTTP 503). Serialize
  // all search requests with a small gap between them instead of firing them
  // all at once (e.g. when parsing several foods from one audio/text entry).
  private requestQueue: Promise<void> = Promise.resolve();
  private readonly MIN_GAP_MS = 350;

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const result = this.requestQueue.then(task, task);
    this.requestQueue = result.then(
      () => new Promise<void>((resolve) => setTimeout(resolve, this.MIN_GAP_MS)),
      () => new Promise<void>((resolve) => setTimeout(resolve, this.MIN_GAP_MS))
    );
    return result;
  }

  private async fetchSearchResults(trimmed: string, page: number): Promise<Food[]> {
    const url =
      `${OFF_BASE}/cgi/search.pl` +
      `?search_terms=${encodeURIComponent(trimmed)}` +
      `&search_simple=1&action=process&json=1` +
      `&page=${page}&page_size=15` +
      `&fields=code,product_name,brands,nutriments,serving_size,serving_quantity,countries_tags` +
      `&lc=pt`;

    let response = await fetch(url, {
      headers: { 'User-Agent': 'MacroTracker/1.0 (mobile app)' },
    });

    if (response.status === 503 || response.status === 429) {
      // OFF is rate-limiting us — back off once and retry before giving up.
      await new Promise((resolve) => setTimeout(resolve, 800));
      response = await fetch(url, {
        headers: { 'User-Agent': 'MacroTracker/1.0 (mobile app)' },
      });
    }

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const products: OFFProduct[] = data.products ?? [];

    // Prioritize Brazilian products; fall back to full set if none match
    const brazilianProducts = products.filter((p) =>
      p.countries_tags?.some((c) => c.includes('brazil') || c.includes(':br'))
    );
    const filtered = brazilianProducts.length > 0 ? brazilianProducts : products;

    const results = filtered
      .map(parseOFFProduct)
      .filter((f): f is Food => f !== null)
      .slice(0, 12);

    console.log(
      `[food-api] "${trimmed}" -> ${products.length} produtos OFF, ${results.length} com dados nutricionais. Top:`,
      results.slice(0, 3).map((f) => `${f.name} (${f.per100g.calories}kcal/100g)`)
    );

    return results;
  }

  async searchFoods(query: string, page = 1): Promise<Food[]> {
    const trimmed = query.trim();

    // Minimum 3 characters to avoid noisy/slow results
    if (trimmed.length < 3) return [];

    const cacheKey = `${trimmed.toLowerCase()}-${page}`;

    // Return cached result immediately if available
    if (this.searchCache.has(cacheKey)) {
      return this.searchCache.get(cacheKey)!;
    }

    // Generic/home-cooked foods (arroz, batata, carne moída...) match much
    // better against the local TACO table than Open Food Facts, whose index is
    // full of unrelated branded/packaged products for the same words. Only
    // fall back to OFF (page 1) when nothing in TACO matches.
    if (page === 1) {
      const tacoResults = searchTacoFoods(trimmed);
      if (tacoResults.length > 0) {
        console.log(
          `[food-api] "${trimmed}" -> TACO (${tacoResults.length} match). Top:`,
          tacoResults.slice(0, 3).map((f) => `${f.name} (${f.per100g.calories}kcal/100g)`)
        );
        this.cacheSet(cacheKey, tacoResults);
        return tacoResults;
      }
    }

    try {
      const results = await this.enqueue(() => this.fetchSearchResults(trimmed, page));
      this.cacheSet(cacheKey, results);
      return results;
    } catch (e: any) {
      // Ignore abort errors — they are intentional
      if (e?.name === 'AbortError') return [];
      console.warn('Food search error:', e);
      return [];
    }
  }

  async searchFoodsByBarcode(barcode: string): Promise<Food | null> {
    try {
      // Try Brazil first, then fallback to world
      let url = `${OFF_BASE}/api/v0/product/${barcode}.json`;
      let response = await fetch(url, {
        headers: { 'User-Agent': 'MacroTracker/1.0 (mobile app)' },
      });

      if (!response.ok) {
        // Fallback to world database
        url = `${OFF_WORLD}/api/v0/product/${barcode}.json`;
        response = await fetch(url, {
          headers: { 'User-Agent': 'MacroTracker/1.0 (mobile app)' },
        });
      }

      if (!response.ok) return null;

      const data = await response.json();
      if (data.status !== 1) return null;

      return parseOFFProduct(data.product);
    } catch {
      return null;
    }
  }
}

export const foodApiClient: FoodApiClient = new OpenFoodFactsClient();

export function searchFoods(query: string, page = 1): Promise<Food[]> {
  return foodApiClient.searchFoods(query, page);
}

export function searchFoodsByBarcode(barcode: string): Promise<Food | null> {
  return foodApiClient.searchFoodsByBarcode(barcode);
}
