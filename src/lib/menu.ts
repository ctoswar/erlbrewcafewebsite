import fallbackMenu from './menu-fallback.json';

export interface PhotoSource {
  stem: string;
  width: number;
  height: number;
  widths: number[];
}

export const PHOTOS = {
  interior: {
    stem: 'slot-0-583a2f552142',
    width: 2048,
    height: 1536,
    widths: [480, 960, 1440],
  },
  matcha: {
    stem: 'slot-1-03bd3aae067d',
    width: 1152,
    height: 2048,
    widths: [480, 960],
  },
  strawberryCroffles: {
    stem: 'slot-2-daf77fe1a3e3',
    width: 720,
    height: 1280,
    widths: [480],
  },
  smoresCroffles: {
    stem: 'slot-3-4710e0a3ddb0',
    width: 1536,
    height: 2048,
    widths: [480, 960, 1440],
  },
} satisfies Record<string, PhotoSource>;

export type MenuTag = 'Bestseller' | 'New' | 'Cold' | 'Hot';

/** Shape returned by `GET /api/menu` (rows managed from /admin). */
export interface ApiMenuItem {
  id: number | string;
  name: string;
  price: number;
}

export interface ApiMenuCategory {
  id: number | string;
  cat: string;
  ja?: string | null;
  items: ApiMenuItem[];
}

export interface MenuItem {
  id: string;
  name: string;
  /** Prices aligned to the category's size columns; `null` where a size is not offered. */
  prices: Array<number | null>;
  tags?: MenuTag[];
  image?: PhotoSource;
}

export interface MenuCategory {
  id: string;
  label: string;
  title: string;
  description?: string;
  ja?: string;
  meta?: string;
  sizes?: string[];
  items: MenuItem[];
  image: PhotoSource;
}

interface CategoryPresentation {
  description: string;
  meta?: string;
  image: PhotoSource;
}

const CATEGORY_PRESENTATION: Record<string, CategoryPresentation> = {
  'hot coffee': {
    description: 'Espresso and milk drinks, pulled to order.',
    image: PHOTOS.interior,
  },
  'iced coffee': {
    description: 'For warm Kawit afternoons and slow catch-ups.',
    meta: 'Served cold',
    image: PHOTOS.matcha,
  },
  'non coffee': {
    description: 'For the days you want something green, creamy or quietly sweet.',
    image: PHOTOS.matcha,
  },
  'ice blended': {
    description: 'Blended thick and cold — a little dessert in a cup.',
    image: PHOTOS.matcha,
  },
  'fruit soda': {
    description: 'Bright, bubbly and made for sunny afternoons.',
    meta: 'Served cold',
    image: PHOTOS.strawberryCroffles,
  },
  'pastries and food': {
    description: 'From the counter — croffles, pastries and light bites.',
    meta: 'From the counter',
    image: PHOTOS.smoresCroffles,
  },
  'signature coffee': {
    description: 'The house signatures — slow-built iced coffee for a treat.',
    meta: 'Iced signatures',
    image: PHOTOS.matcha,
  },
};

/** Presentation tags (not stored in the database) keyed by category → item base name. */
const ITEM_TAGS: Record<string, Record<string, MenuTag[]>> = {
  'hot coffee': {
    americano: ['Bestseller'],
    'spanish latte': ['Bestseller', 'Hot'],
    'matcha latte': ['Hot'],
  },
  'iced coffee': {
    'iced americano': ['Bestseller', 'Cold'],
    'iced salted caramel latte': ['Cold'],
    'iced spanish latte': ['Bestseller', 'Cold'],
    'iced dirty matcha latte': ['New', 'Cold'],
    'iced coconut americano': ['New'],
  },
  'non coffee': {
    'matcha latte': ['Bestseller'],
    'matcha strawberry': ['Bestseller'],
    'matcha blueberry': ['New'],
  },
  'ice blended': {
    'java chip': ['Bestseller'],
  },
  'fruit soda': {
    'fs strawberry': ['Bestseller'],
  },
  'pastries and food': {
    'strawberry cream croffles': ['Bestseller'],
    's mores croffles': ['New'],
    'biscoff croffles': ['Bestseller'],
  },
};

const ITEM_IMAGES: Record<string, PhotoSource> = {
  'strawberry cream croffles': PHOTOS.strawberryCroffles,
  'chocolate strawberry cream croffles': PHOTOS.strawberryCroffles,
  'banana caramel croffles': PHOTOS.strawberryCroffles,
  's mores croffles': PHOTOS.smoresCroffles,
  'choco oreo croffles': PHOTOS.smoresCroffles,
  'biscoff croffles': PHOTOS.smoresCroffles,
  'iced dirty matcha latte': PHOTOS.matcha,
};

const normalizeKey = (value: string) =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const slugifyCategory = (value: string) =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const SIZE_SUFFIX = /^(.+?)\s+(\d+(?:\.\d+)?)\s*oz\.?\s*$/i;

const formatSize = (raw: string) => {
  const value = Number(raw);
  return `${Number.isInteger(value) ? value : raw} oz`;
};

interface ParsedRow {
  id: string;
  name: string;
  price: number;
  baseName: string;
  size: string;
}

function buildMenuItems(
  items: Array<{ id: string; name: string; price: number }>,
  categoryId: string,
  tagsForCategory: Record<string, MenuTag[]>,
): { items: MenuItem[]; sizes?: string[] } {
  // The database stores one row per size ("Americano 8oz", "Americano 12oz").
  // When every row in the category ends with a size, fold them into size columns.
  const parsed: Array<ParsedRow | null> = items.map((item) => {
    const match = item.name.match(SIZE_SUFFIX);
    if (!match) return null;
    const baseName = match[1].trim();
    if (!baseName) return null;
    return { ...item, baseName, size: formatSize(match[2]) };
  });

  if (parsed.every((entry): entry is ParsedRow => entry !== null)) {
    const sizeOrder: string[] = [];
    for (const entry of parsed) {
      if (!sizeOrder.includes(entry.size)) sizeOrder.push(entry.size);
    }

    const seenPairs = new Set<string>();
    let hasDuplicate = false;
    for (const entry of parsed) {
      const pair = `${normalizeKey(entry.baseName)}|${entry.size}`;
      if (seenPairs.has(pair)) {
        hasDuplicate = true;
        break;
      }
      seenPairs.add(pair);
    }

    if (!hasDuplicate && sizeOrder.length > 0) {
      const rows = new Map<string, MenuItem>();
      for (const entry of parsed) {
        const rowKey = normalizeKey(entry.baseName);
        let row = rows.get(rowKey);
        if (!row) {
          row = {
            id: `item-${categoryId}-${slugifyCategory(entry.baseName) || rowKey.replace(/\s+/g, '-')}`,
            name: entry.baseName,
            prices: sizeOrder.map(() => null),
          };
          const tags = tagsForCategory[rowKey];
          if (tags?.length) row.tags = tags;
          const image = ITEM_IMAGES[rowKey];
          if (image) row.image = image;
          rows.set(rowKey, row);
        }
        row.prices[sizeOrder.indexOf(entry.size)] = entry.price;
      }
      return { items: [...rows.values()], sizes: sizeOrder };
    }
  }

  const rawItems: MenuItem[] = items.map((item) => {
    const key = normalizeKey(item.name);
    const menuItem: MenuItem = {
      id: `item-${categoryId}-${item.id}`,
      name: item.name,
      prices: [item.price],
    };
    const tags = tagsForCategory[key];
    if (tags?.length) menuItem.tags = tags;
    const image = ITEM_IMAGES[key];
    if (image) menuItem.image = image;
    return menuItem;
  });

  return { items: rawItems };
}

/** Maps the `/api/menu` response (the database rows) into the page's view model. */
export function apiMenuToCategories(apiMenu: ApiMenuCategory[]): MenuCategory[] {
  if (!Array.isArray(apiMenu)) return [];

  const categories: MenuCategory[] = [];
  const usedIds = new Set<string>();

  for (const rawCategory of apiMenu) {
    if (!rawCategory || typeof rawCategory.cat !== 'string') continue;
    const catName = rawCategory.cat.trim();
    if (!catName) continue;

    const rawItems = Array.isArray(rawCategory.items) ? rawCategory.items : [];
    const items = rawItems
      .map((item) => ({
        id: String(item?.id ?? ''),
        name: typeof item?.name === 'string' ? item.name.trim() : '',
        price: typeof item?.price === 'number' ? item.price : Number(item?.price),
      }))
      .filter((item) => item.name.length > 0 && Number.isFinite(item.price));
    if (items.length === 0) continue;

    const key = normalizeKey(catName);
    const presentation = CATEGORY_PRESENTATION[key];
    const tagsForCategory = ITEM_TAGS[key] ?? {};
    const categoryId = String(rawCategory.id ?? categories.length + 1);

    const baseSlug = slugifyCategory(catName) || `category-${categoryId}`;
    const id = usedIds.has(baseSlug) ? `${baseSlug}-${categoryId}` : baseSlug;
    usedIds.add(id);

    const { items: menuItems, sizes } = buildMenuItems(items, categoryId, tagsForCategory);
    const ja = typeof rawCategory.ja === 'string' ? rawCategory.ja.trim() : '';

    const category: MenuCategory = {
      id,
      label: catName,
      title: catName,
      items: menuItems,
      image: presentation?.image ?? PHOTOS.interior,
    };
    if (presentation?.description) category.description = presentation.description;
    if (ja) category.ja = ja;
    const meta = sizes ? sizes.join(' · ') : presentation?.meta;
    if (meta) category.meta = meta;
    if (sizes) category.sizes = sizes;

    categories.push(category);
  }

  return categories;
}

/** Snapshot of `GET /api/menu` used until the live data arrives (or if the API is unreachable). */
const FALLBACK_API_MENU = fallbackMenu as ApiMenuCategory[];

export const MENU_CATEGORIES: MenuCategory[] = apiMenuToCategories(FALLBACK_API_MENU);

export async function fetchMenuFromApi(signal?: AbortSignal): Promise<ApiMenuCategory[]> {
  const response = await fetch('/api/menu', {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal,
  });
  if (!response.ok) throw new Error(`Menu request failed (${response.status})`);
  const payload: unknown = await response.json();
  if (!payload || typeof payload !== 'object') throw new Error('Unexpected menu response');
  const data = payload as { success?: boolean; menu?: unknown };
  if (data.success === false || !Array.isArray(data.menu)) {
    throw new Error('Unexpected menu response');
  }
  return data.menu as ApiMenuCategory[];
}

interface JsonLdNode {
  '@type'?: string;
  [key: string]: unknown;
}

/** Keeps the page's Menu JSON-LD in step with the live database menu. */
export function syncMenuStructuredData(apiMenu: ApiMenuCategory[]) {
  if (typeof document === 'undefined') return;
  const script = document.getElementById('menu-jsonld');
  if (!script) return;
  try {
    const data = JSON.parse(script.textContent || '{}') as { '@graph'?: JsonLdNode[] };
    if (!Array.isArray(data['@graph'])) return;
    const menuNode = data['@graph'].find((node) => node && node['@type'] === 'Menu');
    if (!menuNode) return;
    menuNode.hasMenuSection = apiMenu
      .filter((category) => Array.isArray(category.items) && category.items.length > 0)
      .map((category) => ({
        '@type': 'MenuSection',
        name: category.cat,
        hasMenuItem: category.items.map((item) => ({
          '@type': 'MenuItem',
          name: item.name,
          offers: {
            '@type': 'Offer',
            price: String(item.price),
            priceCurrency: 'PHP',
          },
        })),
      }));
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
  } catch {
    /* Structured data is best-effort; keep the static snapshot on parse errors. */
  }
}

export interface HeroDrink {
  label: string;
  price: number;
  from: boolean;
}

export function findHeroDrink(categories: MenuCategory[]): HeroDrink | null {
  for (const category of categories) {
    for (const item of category.items) {
      if (normalizeKey(item.name) !== 'matcha latte') continue;
      const prices = item.prices.filter((price): price is number => price !== null);
      if (prices.length === 0) continue;
      return {
        label: 'Matcha Latte',
        price: Math.min(...prices),
        from: prices.length > 1,
      };
    }
  }
  return null;
}

export const formatPeso = (price: number) => `₱${price}`;
