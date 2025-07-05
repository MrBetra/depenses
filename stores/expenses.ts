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

  // const allColors = ref(["#3B82F6", "#10B981", "#8B5CF6", "#EC4899", "#F59E0B", "#6366F1", "#EF4444", "#14B8A6", "#F97316", "#8B5CF6"]);
  // const allColors = ref(["#f72585","#b5179e","#7209b7","#560bad","#480ca8","#3a0ca3","#3f37c9","#4361ee","#4895ef","#4cc9f0"]);
  // const allColors = ref(["#03045e","#023e8a","#0077b6","#0096c7","#00b4d8","#48cae4","#90e0ef","#ade8f4","#caf0f8"]);
  // const allColors = ref(["#eac435","#345995","#e40066","#03cea4","#fb4d3d"]);
  // const allColors = ref(["#0081a7","#00afb9","#fdfcdc","#fed9b7","#f07167"]);
  // const allColors = ref(["#9b5de5","#f15bb5","#fee440","#00bbf9","#00f5d4"]);
  // const allColors = ref(["#fbf8cc","#fde4cf","#ffcfd2","#f1c0e8","#cfbaf0","#a3c4f3","#90dbf4","#8eecf5","#98f5e1","#b9fbc0"]);
  // const allColors = ref(["#ffadad","#ffd6a5","#fdffb6","#caffbf","#9bf6ff","#a0c4ff","#bdb2ff","#ffc6ff","#fffffc"]);
  // const allColors = ref(["#809bce","#95b8d1","#b8e0d2","#d6eadf","#eac4d5"]);
  
  const allColors = ref([
    "#ffd7be", "#e4d6f5", "#cffafe", "#bfdbf7", "#dbeafe", "#f1caca", "#ece9fe", "#f0fdf4",
  ]);


  // Sauvegarder à chaque changement
  watch(expenses, (newVal) => {
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(newVal));
  }, { deep: true });

  // Getters
  const totalExpenses = computed(() => expenses.value.reduce((total, expense) => total + expense.amount, 0));

  const colors = computed(() => allColors.value);

  // Actions
  function addExpense(expense: Expense) {
    const expenseWithMonthlyAmount = {
      ...expense,
      monthlyAmount: calculateMonthlyAmount(expense.amount, expense.frequency)
    };
    expenses.value.push(expenseWithMonthlyAmount);
  }

  function removeExpense(expense: Expense) {
    expenses.value = expenses.value.filter((e) => e.id !== expense.id);
  }

  function editExpense(expense: Expense) {
    const index = expenses.value.findIndex((e) => e.id === expense.id);
    if (index > -1) {
      const expenseWithMonthlyAmount = {
        ...expense,
        monthlyAmount: calculateMonthlyAmount(expense.amount, expense.frequency)
      };
      expenses.value.splice(index, 1, expenseWithMonthlyAmount);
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
    colors 
  };
});
