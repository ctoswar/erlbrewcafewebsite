import { useEffect, useState } from 'react';
import {
  MENU_CATEGORIES,
  apiMenuToCategories,
  fetchMenuFromApi,
  syncMenuStructuredData,
  type MenuCategory,
} from '../lib/menu';

/**
 * Starts with the saved snapshot so the page never renders empty, then swaps
 * in the live menu from `GET /api/menu` (the same data edited in /admin).
 */
export function useMenu(): MenuCategory[] {
  const [categories, setCategories] = useState<MenuCategory[]>(MENU_CATEGORIES);

  useEffect(() => {
    const controller = new AbortController();
    fetchMenuFromApi(controller.signal)
      .then((apiMenu) => {
        if (controller.signal.aborted) return;
        syncMenuStructuredData(apiMenu);
        setCategories(apiMenuToCategories(apiMenu));
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.warn('Could not load the live menu; showing the saved menu instead.', error);
      });
    return () => controller.abort();
  }, []);

  return categories;
}
