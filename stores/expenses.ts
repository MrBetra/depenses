import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import type { Expense } from '~/types/expense';

export const useExpensesStore = defineStore('expenses', () => {
  
  const EXPENSES_KEY = 'app-budget-expenses';
  
  // Charger depuis localStorage si dispo
  const initialExpenses: Expense[] = (() => {
    try {
      const raw = localStorage.getItem(EXPENSES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      // On filtre pour ne garder que les objets ayant un id et un amount (sécurité)
      return Array.isArray(parsed) ? parsed.filter((e): e is Expense => !!e && typeof e.id === 'string' && typeof e.amount === 'number') : [];
    } catch {
      return [];
    }
  })();

  const expenses = ref<Expense[]>(initialExpenses);

  // Sauvegarder à chaque changement
  watch(expenses, (newVal) => {
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(newVal));
  }, { deep: true });

  // Getters
  const totalExpenses = computed(() => expenses.value.reduce((total, expense) => total + expense.amount, 0));

  // Actions
  function addExpense(expense: Expense) {
    expenses.value.push(expense);
  }

  function removeExpense(expense: Expense) {
    expenses.value = expenses.value.filter((e) => e.id !== expense.id);
  }

  function editExpense(expense: Expense) {
    const index = expenses.value.findIndex((e) => e.id === expense.id);
    if (index > -1) {
      expenses.value.splice(index, 1, expense);
    }
  }

  return { expenses, totalExpenses, addExpense, removeExpense, editExpense };
});
