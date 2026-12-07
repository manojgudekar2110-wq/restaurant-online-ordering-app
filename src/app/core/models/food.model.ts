export interface Food {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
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

export type Diet = 'veg' | 'nonveg';

export interface MenuCriteria {
  term?: string;
  category?: string;
  diet?: Diet | null;
  minRating?: number | null;
}

export interface Category {
  name: string;
  emoji: string;
}

export interface Menu {
  categories: Category[];
  foods: Food[];
}
