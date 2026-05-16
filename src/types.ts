export interface Food {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  unit: string;
  category: 'main' | 'drink' | 'fruit' | 'snack' | 'vegetable';
}

export interface LogEntry {
  id: string;
  foodId: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  timestamp: number;
  amount: number; // multiplier for unit
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
