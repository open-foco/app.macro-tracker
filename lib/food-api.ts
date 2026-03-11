import { Food, generateId } from './types';

const OFF_BASE = 'https://world.openfoodfacts.org';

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

export async function searchFoods(query: string, page = 1): Promise<Food[]> {
  if (!query.trim()) return [];

  try {
    const url = `${OFF_BASE}/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page=${page}&page_size=20&fields=id,code,product_name,brands,nutriments,serving_size,serving_quantity&lc=pt`;

    const response = await fetch(url, {
      headers: { 'User-Agent': 'MacroTracker/1.0 (mobile app)' },
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const products: OFFProduct[] = data.products ?? [];

    return products
      .map(parseOFFProduct)
      .filter((f): f is Food => f !== null)
      .slice(0, 15);
  } catch (e) {
    console.warn('Food search error:', e);
    return [];
  }
}

export async function searchFoodsByBarcode(barcode: string): Promise<Food | null> {
  try {
    const url = `${OFF_BASE}/api/v0/product/${barcode}.json`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'MacroTracker/1.0 (mobile app)' },
    });

    if (!response.ok) return null;

    const data = await response.json();
    if (data.status !== 1) return null;

    return parseOFFProduct(data.product);
  } catch {
    return null;
  }
}
