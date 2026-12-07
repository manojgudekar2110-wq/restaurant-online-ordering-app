import { Injectable } from '@angular/core';
import { Category, Food, Menu, MenuCriteria } from '../models/food.model';

export const ALL_CATEGORIES = 'All';

export const MENU_URL = 'assets/data/menu.json';

export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

@Injectable({ providedIn: 'root' })
export class FoodService {
  loadFailed = false;

  private menu: Menu = { categories: [], foods: [] };
  private byId = new Map<number, Food>();
  private byCategory = new Map<string, Food[]>();
  private searchText = new Map<number, string>();
  private popular: Food[] = [];

  get foods(): readonly Food[] {
    return this.menu.foods;
  }

  get categories(): readonly Category[] {
    return this.menu.categories;
  }

  async load(url = MENU_URL): Promise<void> {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      this.setMenu(await response.json());
      this.loadFailed = false;
    } catch (error) {
      this.loadFailed = true;
      console.error('Could not load the menu.', error);
    }
  }

  setMenu(menu: Menu): void {
    const foods = Array.isArray(menu?.foods) ? menu.foods : [];
    const categories = Array.isArray(menu?.categories) ? menu.categories : [];

    this.menu = { categories, foods };
    this.byId = new Map(foods.map((food) => [food.id, food]));
    this.byCategory = new Map(categories.map((category) => [category.name, [] as Food[]]));
    this.searchText = new Map();
    this.popular = [];

    for (const food of foods) {
      this.byCategory.get(food.category)?.push(food);
      this.searchText.set(food.id, normalizeText([food.name, food.description, food.category, ...food.ingredients].join('\n')));
      if (food.isPopular) this.popular.push(food);
    }
  }

  getById(id: number): Food | undefined {
    return this.byId.get(id);
  }

  getPopular(limit = 4): Food[] {
    return this.popular.slice(0, limit);
  }

  isCategory(name: string): boolean {
    return this.byCategory.has(name);
  }

  filter({ term = '', category = ALL_CATEGORIES, diet = null, minRating = null }: MenuCriteria = {}): readonly Food[] {
    const pool = category === ALL_CATEGORIES ? this.foods : this.byCategory.get(category) ?? [];
    const words = normalizeText(term).split(/\s+/).filter(Boolean);
    if (!words.length && !diet && !minRating) return pool;

    const wantVeg = diet === 'veg';
    return pool.filter((food) => {
      if (diet && food.isVeg !== wantVeg) return false;
      if (minRating && food.rating < minRating) return false;
      if (!words.length) return true;
      const text = this.searchText.get(food.id) ?? '';
      return words.every((word) => text.includes(word));
    });
  }
}
