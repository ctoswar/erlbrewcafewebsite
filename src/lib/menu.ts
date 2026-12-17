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

export interface MenuItem {
  name: string;
  prices: number[];
  tags?: MenuTag[];
  image?: PhotoSource;
}

export interface MenuCategory {
  id: string;
  label: string;
  title: string;
  description: string;
  meta: string;
  sizes?: string[];
  items: MenuItem[];
  image: PhotoSource;
}

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'hot-coffee',
    label: 'Hot coffee',
    title: 'Hot coffee',
    description: 'Espresso and milk drinks, pulled to order.',
    meta: '8 oz · 12 oz',
    sizes: ['8 oz', '12 oz'],
    image: PHOTOS.interior,
    items: [
      { name: 'Americano', prices: [69, 89], tags: ['Bestseller'] },
      { name: 'Café Latte', prices: [109, 129] },
      { name: 'Cappuccino', prices: [109, 129] },
      { name: 'Spanish Latte', prices: [109, 129], tags: ['Bestseller', 'Hot'] },
      { name: 'Dark Mocha', prices: [109, 129] },
      { name: 'Hot Mocha', prices: [109, 129] },
      { name: 'White Chocolate Mocha', prices: [109, 129] },
      { name: 'Chocolate', prices: [109, 129] },
      { name: 'Matcha Latte', prices: [119, 139], tags: ['Hot'] },
      {
        name: 'Hazelnut, Vanilla or Caramel Latte',
        prices: [109, 139],
      },
    ],
  },
  {
    id: 'iced-coffee',
    label: 'Iced coffee',
    title: 'Iced coffee',
    description: 'For warm Kawit afternoons and slow catch-ups.',
    meta: 'Served cold',
    image: PHOTOS.matcha,
    items: [
      { name: 'Iced Americano', prices: [99], tags: ['Bestseller', 'Cold'] },
      { name: 'Iced Latte', prices: [119] },
      { name: 'Iced Flavored Latte', prices: [149] },
      { name: 'Iced Salted Caramel Latte', prices: [149], tags: ['Cold'] },
      { name: 'Iced White Chocolate Mocha', prices: [149] },
      { name: 'Iced Dark Chocolate Mocha', prices: [149] },
      { name: 'Iced Spanish Latte', prices: [149], tags: ['Bestseller', 'Cold'] },
      { name: 'Iced Caramel Macchiato', prices: [149] },
      {
        name: 'Iced Dirty Matcha Latte',
        prices: [149],
        tags: ['New', 'Cold'],
        image: PHOTOS.matcha,
      },
      { name: 'Iced Coconut Americano', prices: [149], tags: ['New'] },
    ],
  },
  {
    id: 'matcha',
    label: 'Matcha & non-coffee',
    title: 'Matcha & non-coffee',
    description: 'For the days you want something green, creamy or quietly sweet.',
    meta: '16 oz',
    sizes: ['16 oz'],
    image: PHOTOS.matcha,
    items: [
      { name: 'Matcha Latte', prices: [149], tags: ['Bestseller'] },
      { name: 'Matcha Strawberry', prices: [159], tags: ['Bestseller'] },
      { name: 'Matcha Blueberry', prices: [159], tags: ['New'] },
      { name: 'Dark Choco', prices: [169] },
      { name: 'Iced Strawberry Cream', prices: [149] },
      { name: 'Iced Blueberry Cream', prices: [149] },
    ],
  },
  {
    id: 'blended',
    label: 'Ice blended',
    title: 'Ice blended',
    description: 'Blended thick and cold — a little dessert in a cup.',
    meta: '16 oz · 22 oz',
    sizes: ['16 oz', '22 oz'],
    image: PHOTOS.matcha,
    items: [
      { name: 'Chocolate', prices: [159, 179] },
      { name: 'Mocha', prices: [159, 179] },
      { name: 'Matcha', prices: [159, 179] },
      { name: 'Caramel', prices: [159, 179] },
      { name: 'Java Chip', prices: [159, 179], tags: ['Bestseller'] },
      { name: 'Strawberry Cream', prices: [159, 179] },
      { name: 'Blueberry Cream', prices: [159, 179] },
    ],
  },
  {
    id: 'soda',
    label: 'Fruit soda',
    title: 'Fruit soda',
    description: 'Bright, bubbly and made for sunny afternoons.',
    meta: '₱129',
    image: PHOTOS.strawberryCroffles,
    items: [
      { name: 'Strawberry', prices: [129], tags: ['Bestseller'] },
      { name: 'Lychee', prices: [129] },
      { name: 'Blueberry', prices: [129] },
      { name: 'Lemon', prices: [129] },
    ],
  },
  {
    id: 'pastries',
    label: 'Pastries & food',
    title: 'Pastries & light bites',
    description: 'From the counter — croffles, pastries and light bites.',
    meta: 'From the counter',
    image: PHOTOS.smoresCroffles,
    items: [
      { name: 'Cookie', prices: [35] },
      { name: 'Ensaymada, small', prices: [45] },
      { name: 'Ensaymada', prices: [90] },
      { name: 'Chicken Sandwich', prices: [45] },
      { name: 'Croissant', prices: [110] },
      { name: 'Choco Banana', prices: [129] },
      {
        name: 'Strawberry Cream Croffles',
        prices: [119],
        tags: ['Bestseller'],
        image: PHOTOS.strawberryCroffles,
      },
      {
        name: 'Chocolate Strawberry Cream Croffles',
        prices: [129],
        image: PHOTOS.strawberryCroffles,
      },
      {
        name: 'Banana Caramel Croffles',
        prices: [139],
        image: PHOTOS.strawberryCroffles,
      },
      { name: "S'mores Croffles", prices: [139], tags: ['New'], image: PHOTOS.smoresCroffles },
      { name: 'Choco Oreo Croffles', prices: [139], image: PHOTOS.smoresCroffles },
      { name: 'Biscoff Croffles', prices: [149], tags: ['Bestseller'], image: PHOTOS.smoresCroffles },
    ],
  },
];

export const formatPeso = (price: number) => `₱${price}`;
