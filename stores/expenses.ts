import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import type { Expense } from '~/types/expense';
import { saveAs } from 'file-saver';

// Fonction utilitaire pour calculer le montant mensuel
function calculateMonthlyAmount(amount: number, frequency: 'monthly' | 'yearly'): number {
  return frequency === 'monthly' ? amount : Number((amount / 12).toFixed(2));
}

export const useExpensesStore = defineStore('expenses', () => {
   
  const EXPENSES_KEY = 'app-budget-expenses';
  const BASE_AMOUNT_KEY = 'app-budget-base-amount';
  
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

  // Charger le montant de base depuis le localStorage
  const loadBaseAmount = () => {
    try {
      const raw = localStorage.getItem(BASE_AMOUNT_KEY);
      return raw ? JSON.parse(raw) : 100;
    } catch {
      return 100;
    }
  };

  const baseAmount = ref(loadBaseAmount());
  
  const allColors = ref([
    "#ffd7be", "#e4d6f5", "#cffafe", "#bfdbf7", "#dbeafe", "#f1caca", "#ece9fe", "#f0fdf4",
  ]);


  // Sauvegarder à chaque changement
  watch(expenses, (newVal) => {
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(newVal));
  }, { deep: true });

  // Sauvegarder à chaque changement
  watch(baseAmount, (newVal) => {
    localStorage.setItem(BASE_AMOUNT_KEY, JSON.stringify(newVal));
  }, { deep: true });

  // Getters
  const totalExpenses = computed(() => expenses.value.reduce((total, expense) => total + expense.amount, 0));
  const colors = computed(() => allColors.value);

  // Actions
  function addExpense(expense: Expense) {
    const newExpense : Expense = {
      ...expense,
      monthlyAmount: calculateMonthlyAmount(expense.amount, expense.frequency)
    };
    expenses.value.push(newExpense);
  }

  function removeExpense(expense: Expense) {
    expenses.value = expenses.value.filter((e) => e.id !== expense.id);
  }

  function editExpense(expense: Expense) {
    const index = expenses.value.findIndex((e) => e.id === expense.id);
    if (index > -1) {
      const newExpense : Expense = {
        ...expense,
        monthlyAmount: calculateMonthlyAmount(expense.amount, expense.frequency)
      };
      expenses.value.splice(index, 1, newExpense);
    }
  }

  // Export des données au format JSON
  function exportExpenses() {
    const data = JSON.stringify(expenses.value, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    saveAs(blob, `budget-export-${new Date().toISOString().split('T')[0]}.json`);
  }

  // Import des données depuis un fichier JSON
  function importExpenses(file: File): Promise<void> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (event) => {
        try {
          const content = event.target?.result as string;
          const parsedExpenses = JSON.parse(content);
          
          if (!Array.isArray(parsedExpenses)) {
            throw new Error('Le fichier doit contenir un tableau de dépenses');
          }
          
          // Validation basique des données
          const validExpenses = parsedExpenses.filter(expense => 
            expense && 
            typeof expense.id === 'string' && 
            typeof expense.amount === 'number' &&
            typeof expense.description === 'string' &&
            expense.date
          );
          
          if (validExpenses.length === 0) {
            throw new Error('Aucune dépense valide trouvée dans le fichier');
          }
          
          // Demander confirmation avant d'écraser les données existantes
          if (confirm(`Êtes-vous sûr de vouloir importer ${validExpenses.length} dépense(s) ? Cela écrasera vos données actuelles.`)) {
            expenses.value = validExpenses;
            resolve();
          } else {
            reject(new Error('Import annulé par l\'utilisateur'));
          }
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => {
        reject(new Error('Erreur lors de la lecture du fichier'));
      };
      
      reader.readAsText(file);
    });
  }

  return { 
    expenses, 
    totalExpenses, 
    addExpense, 
    removeExpense, 
    editExpense, 
    exportExpenses,
    importExpenses,
    colors,
    baseAmount
  };
});
