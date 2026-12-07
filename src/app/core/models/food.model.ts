export interface Food {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  /** Base image URL (without size params); sized at render time by the imgSize pipe. */
  image: string;
  rating: number;
  ratingCount: number;
  prepTime: string;
  calories: number;
  ingredients: string[];
  isVeg: boolean;
  isPopular?: boolean;
  isSpicy?: boolean;
}

/** Dietary filter: vegetarian or non-vegetarian dishes only. */
export type Diet = 'veg' | 'nonveg';

/** What the menu can be filtered by. Every criterion is optional. */
export interface MenuCriteria {
  term?: string;
  category?: string;
  diet?: Diet | null;
  /** Lowest dish rating to include, e.g. 4.5. */
  minRating?: number | null;
}

export interface Category {
  name: string;
  emoji: string;
}

/** Shape of `assets/data/menu.json` (stands in for a menu API response). */
export interface Menu {
  categories: Category[];
  foods: Food[];
}
