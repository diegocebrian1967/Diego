export interface Ingredient {
  item: string;
  amount: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  ingredients: Ingredient[];
  instructions: string[];
  imageUrl: string;
  prepTime: string;
  servings: string;
  category: string;
  sourceUrl?: string;
  tags: string[];
  createdAt: number;
}

export type ViewState = 'LIST' | 'CREATE' | 'EDIT' | 'DETAIL' | 'IMPORT';

export interface ImportResult {
  success: boolean;
  data?: Omit<Recipe, 'id' | 'createdAt'>;
  error?: string;
}

export const CATEGORIES = [
  "Desayuno",
  "Almuerzo",
  "Cena",
  "Postre",
  "Merienda",
  "Bebida",
  "Otro"
];