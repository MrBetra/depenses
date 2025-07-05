export type ExpenseFrequency = 'monthly' | 'yearly';

export interface Expense {
  id: string;
  title: string;
  description: string;
  amount: number;
  monthlyAmount: number;
  frequency: ExpenseFrequency;
  category: string; // Ajout du champ category
  date: string; // Format: YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseFormData {
  title: string;
  description: string;
  amount: string | number;
  frequency: ExpenseFrequency;
  date: string;
}

export interface ExpenseStats {
  totalMonthly: number;
  totalYearly: number;
  monthlyAverage: number;
  yearlyAverage: number;
  byMonth: { [month: string]: number };
  byCategory: { [category: string]: number };
}
