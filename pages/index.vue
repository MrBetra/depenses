<template>
  <div>
    <div class="p-6 max-w-4xl mx-auto">
      <h2 class="text-sm font-bold text-blue-800 mb-6">Gestion du Budget</h2>
      
      <!-- Statistiques -->
      <div class="bg-white p-6 rounded-lg shadow-md mb-8">
        <h3 class="text-sm font-semibold mb-4">Résumé</h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div class="bg-blue-50 p-4 rounded-lg">
            <p class="text-sm text-blue-600">Dépenses mensuelles</p>
            <p class="text-2xl font-bold">{{ monthlyTotal }} €</p>
          </div>
          <div class="bg-green-50 p-4 rounded-lg">
            <p class="text-sm text-green-600">Dépenses annuelles</p>
            <p class="text-2xl font-bold">{{ yearlyTotal }} €</p>
          </div>
          <div class="bg-purple-50 p-4 rounded-lg">
            <p class="text-sm text-purple-600">Total dépenses mensuelles</p>
            <!-- <p class="text-2xl font-bold">{{ expensesStore.expenses.length }}</p> -->
            <p class="text-2xl font-bold">{{ totalExpensesByMonth }} €</p>
          </div>
        </div>
        
        <!-- Graphique en donut pour les catégories -->
        <div class="mt-6">
          <h3 class="text-sm font-semibold mb-4">Répartition par catégorie</h3>
          <div class="bg-gray-50 p-4 rounded-lg">
            <DonutChart 
              :data="chartData"
              :options="{
                plugins: {
                  legend: {
                    position: 'right',
                  }
                }
              }"
            />
          </div>
        </div>
      </div>

      <!-- Liste des dépenses -->
      <div class="mb-8">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-sm font-semibold">Dépenses</h3>
          <div class="flex space-x-2">
            <button 
              class="bg-gray-200 hover:bg-gray-300 text-sm text-gray-800 px-4 py-2 rounded-md transition-colors flex items-center"
              @click="exportData"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Exporter
            </button>
            <label class="bg-white border border-gray-300 hover:bg-gray-50 text-sm text-gray-800 px-4 py-2 rounded-md transition-colors flex items-center cursor-pointer">
              <input type="file" class="hidden" accept=".json" @change="importData">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              Importer
            </label>
            <button 
              class="bg-blue-500 hover:bg-blue-600 text-sm text-white px-4 py-2 rounded-md transition-colors"
              @click="showForm = true"
            >
              + Nouvelle dépense
            </button>
          </div>
        </div>

        <!-- Modale d'ajout/édition de dépense -->
        <div v-if="showForm" class="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-40" @click.self="resetForm">
          <div class="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div class="p-6">
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-xl font-semibold text-gray-800">
                  {{ isEditing ? 'Modifier la dépense' : 'Nouvelle dépense' }}
                </h3>
                <button 
                  class="text-gray-400 hover:text-gray-500 focus:outline-none"
                  @click="resetForm"
                >
                  <span class="sr-only">Fermer</span>
                  <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <form class="space-y-4" @submit.prevent="addExpense">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Titre *</label>
                    <input 
                      v-model="newExpense.title" 
                      type="text" 
                      required
                      class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="ex: Loyer"
                      autofocus
                    >
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Montant (€) *</label>
                    <input 
                      v-model.number="newExpense.amount" 
                      type="number" 
                      step="0.01"
                      min="0"
                      required
                      class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0.00"
                    >
                  </div>
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea 
                    v-model="newExpense.description" 
                    rows="3"
                    class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Détails supplémentaires (optionnel)"
                  />
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
                    <select 
                      v-model="newExpense.category"
                      class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="logement">Logement</option>
                      <option value="alimentation">Alimentation</option>
                      <option value="transport">Transport</option>
                      <option value="loisirs">Loisirs</option>
                      <option value="sante">Santé</option>
                      <option value="autre">Autre</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Fréquence</label>
                    <select 
                      v-model="newExpense.frequency"
                      class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="monthly">Mensuelle</option>
                      <option value="yearly">Annuelle</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input 
                    v-model="newExpense.date"
                    type="date" 
                    required
                    class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                </div>
                
                <div class="flex justify-end space-x-3 pt-4">
                  <button 
                    type="button" 
                    class="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                    @click="resetForm"
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit" 
                    class="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                  >
                    {{ isEditing ? 'Mettre à jour' : 'Ajouter' }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <!-- Liste des dépenses -->
        <div class="bg-white rounded-lg shadow overflow-hidden">
          <div v-if="expensesStore.expenses.length === 0" class="p-6 text-center text-gray-500">
            Aucune dépense enregistrée pour le moment.
          </div>
          <ul v-else class="divide-y divide-gray-200">
            <li v-for="expense in expensesStore.expenses" :key="expense.id" class="p-4 hover:bg-gray-50">
              <div class="flex justify-between items-start">
                <div>
                  <div class="flex items-center space-x-2">
                    <span class="font-medium">{{ expense.title }} :</span>
                    <span class="font-bold">{{ expense.amount.toFixed(2) }} €</span>
                  </div>
                  <p v-if="expense.description" class="text-sm text-gray-500 mt-1">{{ expense.description }}</p>
                </div>
                <div class="flex items-center space-x-3">
                  <span 
                    class="text-xs px-2 py-1 rounded-full"
                    :class="{
                      'bg-blue-100 text-blue-800': expense.frequency === 'monthly',
                      'bg-green-100 text-green-800': expense.frequency === 'yearly'
                    }"
                  >
                    {{ expense.frequency === 'monthly' ? 'Mensuel' : 'Annuel' }}
                  </span>
                  <!-- <span class="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                    {{ formatDate(expense.date) }}
                  </span> -->
                  
                  <div class="flex space-x-1">
                    <button 
                      class="p-1 text-blue-500 hover:text-blue-700"
                      title="Modifier"
                      @click="editExpense(expense)"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button 
                      class="p-1 text-red-500 hover:text-red-700"
                      title="Supprimer"
                      @click="confirmDelete(expense)"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Modal de confirmation de suppression -->
    <div v-if="showDeleteModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-lg p-6 max-w-md w-full">
        <h3 class="text-lg font-semibold mb-4">Confirmer la suppression</h3>
        <p class="mb-6">Êtes-vous sûr de vouloir supprimer cette dépense ? Cette action est irréversible.</p>
        <div class="flex justify-end space-x-3">
          <button 
            class="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            @click="showDeleteModal = false" 
          >
            Annuler
          </button>
          <button 
            class="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
            @click="deleteExpense"
          >
            Supprimer
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useExpensesStore } from '~/stores/expenses';
import { useToast } from 'vue-toastification';
import 'vue-toastification/dist/index.css';
import DonutChart from '~/components/DonutChart.vue';
import type { Expense } from '~/types/expense';

// Initialisation du store
const expensesStore = useExpensesStore();
const toast = useToast();

// Calcul des totaux
const chartData = ref({
  labels: [] as string[],
  datasets: [
    {
      data: [] as number[],
      backgroundColor: [
        '#3B82F6', // blue-500
        '#10B981', // emerald-500
        '#8B5CF6', // violet-500
        '#EC4899', // pink-500
        '#F59E0B', // amber-500
        '#6366F1', // indigo-500
        '#EF4444', // red-500
        '#14B8A6', // teal-500
        '#F97316', // orange-500
        '#8B5CF6', // purple-500
      ],
      borderWidth: 0,
    },
  ],
});

const updateChartData = () => {
  const categories = new Map<string, number>();
  
  expensesStore.expenses.forEach(expense => {
    const amount = expense.amount;
    const category = expense.category || 'Non catégorisé';
    
    if (categories.has(category)) {
      categories.set(category, categories.get(category)! + amount);
    } else {
      categories.set(category, amount);
    }
  });
  
  // Trier par montant décroissant
  const sortedCategories = Array.from(categories.entries())
    .sort((a, b) => b[1] - a[1]);
  
  chartData.value = {
    ...chartData.value,
    labels: sortedCategories.map(([category]) => category),
    datasets: [
      {
        ...chartData.value.datasets[0],
        data: sortedCategories.map(([_, amount]) => parseFloat(amount.toFixed(2))),
      },
    ],
  };
};

// Mettre à jour le graphique lorsque les dépenses changent
watch(() => expensesStore.expenses, () => {
  updateChartData();
}, { immediate: true, deep: true });

// État du formulaire
const showForm = ref(false);
const showDeleteModal = ref(false);
const expenseToDelete = ref<Expense | null>(null);
const isEditing = ref(false);

// Initialisation du formulaire avec des valeurs par défaut
const newExpense = ref<Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>>({
  title: '',
  description: '',
  amount: 0,
  category: 'autre',
  frequency: 'monthly',
  date: new Date().toISOString().split('T')[0],
});

const monthlyTotal = computed(() => {
  return expensesStore.expenses
    .filter(expense => expense.frequency === 'monthly')
    .reduce((total, expense) => total + expense.amount, 0)
    .toFixed(2);
});

const yearlyTotal = computed(() => {
  return expensesStore.expenses
    .filter(expense => expense.frequency === 'yearly')
    .reduce((total, expense) => total + expense.amount, 0)
    .toFixed(2);
});

const totalExpensesByMonth = computed(() => {
  const monthlyExpenses = expensesStore.expenses
    .filter(expense => expense.frequency === 'monthly')
    .reduce((total, expense) => total + expense.amount, 0);

  const yearlyExpenses = expensesStore.expenses
    .filter(expense => expense.frequency === 'yearly')
    .reduce((total, expense) => total + expense.amount, 0);

  return (monthlyExpenses + yearlyExpenses / 12).toFixed(2);
});

// Formater la date pour l'affichage
// const formatDate = (dateString: string) => {
//   const options: Intl.DateTimeFormatOptions = { 
//     year: 'numeric', 
//     month: 'short', 
//     day: 'numeric' 
//   };
//   return new Date(dateString).toLocaleDateString('fr-FR', options);
// };

// Réinitialiser le formulaire
const resetForm = () => {
  newExpense.value = {
    title: '',
    description: '',
    amount: 0,
    category: 'autre',
    frequency: 'monthly',
    date: new Date().toISOString().split('T')[0],
  };
  isEditing.value = false;
  showForm.value = false;
};

// Ajouter ou mettre à jour une dépense
const addExpense = () => {
  if (!newExpense.value.title || newExpense.value.amount <= 0) {
    return;
  }

  const now = new Date().toISOString();
  
  // Si on est en mode édition
  if (isEditing.value && expenseToDelete.value) {
    // Mise à jour d'une dépense existante
    const updatedExpense: Expense = {
      ...expenseToDelete.value,
      ...newExpense.value,
      amount: Number(newExpense.value.amount),
      updatedAt: now,
    };
    
    expensesStore.editExpense(updatedExpense);
  } else { 
    // Sinon on est en mode création
    // Création d'une nouvelle dépense
    const newExpenseToAdd: Expense = {
      ...newExpense.value,
      id: Date.now().toString(),
      amount: Number(newExpense.value.amount),
      createdAt: now,
      updatedAt: now,
    };
    
    expensesStore.addExpense(newExpenseToAdd);
  }
  
  resetForm();
};

// Éditer une dépense
const editExpense = (expense: Expense) => {
  expenseToDelete.value = expense;
  newExpense.value = {
    title: expense.title,
    description: expense.description,
    amount: expense.amount,
    category: expense.category,
    frequency: expense.frequency,
    date: expense.date,
  };
  isEditing.value = true;
  showForm.value = true;
};

// Confirmer la suppression
const confirmDelete = (expense: Expense) => {
  expenseToDelete.value = expense;
  showDeleteModal.value = true;
};

// Supprimer une dépense
const deleteExpense = () => {
  if (expenseToDelete.value) {
    expensesStore.removeExpense(expenseToDelete.value);
    showDeleteModal.value = false;
    expenseToDelete.value = null;
  }
};

// Exporter les données au format JSON
const exportData = () => {
  try {
    expensesStore.exportExpenses();
    toast.success('Export réussi !');
  } catch (error) {
    console.error('Erreur lors de l\'export :', error);
    toast.error('Erreur lors de l\'export des données');
  }
};

// Importer des données depuis un fichier JSON
const importData = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  if (!input.files || input.files.length === 0) return;
  
  const file = input.files[0];
  
  try {
    await expensesStore.importExpenses(file);
    toast.success(`Import réussi ! ${expensesStore.expenses.length} dépenses chargées.`);
  } catch (error) {
    console.error('Erreur lors de l\'import :', error);
    const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
    toast.error(`Échec de l'import : ${errorMessage}`);
  } finally {
    // Réinitialiser l'input pour permettre la sélection du même fichier
    input.value = '';
  }
};
</script>

<style scoped>
/* Ajoutez des styles personnalisés si nécessaire */
</style>