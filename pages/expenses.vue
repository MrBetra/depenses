<template>
  <div class="px-6 py-8 max-w-5xl mx-auto">
    <HeaderNav />

    <!-- Liste des dépenses -->
    <div class="mb-8">
      <div class="flex flex-col space-y-4 mb-3">
        <div class="flex flex-wrap justify-between items-center gap-4 mb-6">
          <div class="flex items-center flex-wrap gap-4">
            <h1 class="text-3xl font-semibold">Dépenses</h1>
            
          </div>
          <div class="flex items-center flex-wrap gap-4">
            <div class="flex justify-between items-center">
              <div class="flex gap-3">
                <button 
                  class="gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-sm text-gray-800 px-4 py-2 rounded-lg transition-colors ring-3 ring-gray-200 flex items-center cursor-pointer focus:ring-blue-100"
                  @click="showForm = true"
                >
                  <UIcon name="solar:add-circle-line-duotone" class="size-6" />
                  Nouvelle dépense
                </button>

                <button 
                  class="gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-sm text-gray-800 px-4 py-2 rounded-lg transition-colors ring-3 ring-gray-200 flex items-center cursor-pointer focus:ring-blue-100"
                  @click="exportData"
                >
                  <UIcon name="solar:download-minimalistic-line-duotone" class="size-6" />
                  Exporter
                </button>
                
                <label 
                  class="gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-sm text-gray-800 px-4 py-2 rounded-lg transition-colors ring-3 ring-gray-200 flex items-center cursor-pointer focus:ring-blue-100"
                  tabindex="0"
                  role="button"
                  aria-label="Importer des données depuis un fichier JSON"
                  @keydown.enter.prevent="$el.querySelector('input').click()"
                  @keydown.space.prevent="$el.querySelector('input').click()"
                >
                  <input 
                    type="file" 
                    class="hidden" 
                    accept=".json" 
                    aria-hidden="true"
                    @change="importData"
                  >
                  <UIcon name="solar:upload-minimalistic-line-duotone" class="size-6" />
                  Importer
                </label>
              </div>
            </div>
            
          </div>
        </div>
        
        <div class="flex flex-col md:flex-row md:justify-between gap-4">
          <div class="flex items-center flex-wrap gap-4">
            <!-- Champ de recherche -->
            <div class="relative w-full md:w-auto">
              <div class="relative">
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="Rechercher..."
                  class="w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 pl-10 pr-4 text-sm ring-3 ring-gray-200 focus:outline-none focus:ring-3 focus:ring-blue-100"
                >
                <UIcon name="solar:magnifer-line-duotone" class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 size-4" />
              </div>
            </div>

            <!-- Filtre par catégorie -->
            <div class="relative">
              <select 
                v-model="selectedCategory"
                class="w-full bg-white cursor-pointer border border-gray-300 rounded-lg px-3 py-2.5 pr-10 text-sm ring-3 ring-gray-200 focus:outline-none focus:ring-3 focus:ring-blue-100 appearance-none"
              >
                <option value="">Toutes les catégories</option>
                <option v-for="category in categories" :key="category.value" :value="category.value">
                  {{ category.label }}
                </option>
              </select>
              <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <UIcon name="solar:alt-arrow-down-line-duotone" class="text-gray-400 size-4" />
              </div>
            </div>
            
            <!-- Compteur de résultats -->
            <div class="text-sm text-gray-500 whitespace-nowrap">
              {{ filteredExpenses.length }} dépense{{ filteredExpenses.length !== 1 ? 's' : '' }}
            </div>
          </div>
          <div class="flex items-center flex-wrap gap-1.5">
            <button 
              v-for="option in sortOptions" 
              :key="option.value"
              class="inline-block tracking-wide py-2 px-3 text-[10px] font-lg font-semibold uppercase rounded-md whitespace-nowrap flex-shrink-0"
              :class="{
                'bg-white text-gray-800 ring-gray-200 shadow-sm': sortBy === option.value,
                'text-gray-600 hover:bg-white ring-gray-200': sortBy !== option.value
              }"
              @click="sortBy = option.value as any"
            >
              <span class="flex items-center gap-1">
                <UIcon :name="`${option.icon}`" class="size-4 mr-1" />
                {{ option.label }}
              </span>
            </button>
          </div>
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
                  <div class="relative">
                    <select 
                      v-model="newExpense.category"
                      class="appearance-none w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option v-for="category in categories" :key="category.value" :value="category.value">{{ category.label }}</option>
                    </select>
                    <svg xmlns="http://www.w3.org/2000/svg" class="absolute right-2 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Fréquence</label>
                  <div class="relative">
                    <select 
                      v-model="newExpense.frequency"
                      class="appearance-none w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="monthly">Mensuelle</option>
                      <option value="yearly">Annuelle</option>
                    </select>
                    <svg xmlns="http://www.w3.org/2000/svg" class="absolute right-2 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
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
                  class="text-white bg-gradient-to-r from-gray-500 via-gray-600 to-gray-700 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-gray-300 shadow-lg shadow-gray-500/50 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2"
                  @click="resetForm"
                >
                  Annuler
                </button>
                <button 
                  type="submit" 
                  class="text-white bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-blue-300 shadow-lg shadow-blue-500/50 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2"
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
        <div v-if="sortedExpenses.length === 0" class="p-6 text-center text-gray-500">
          Aucune dépense enregistrée pour le moment.
        </div>
        <ul v-else class="divide-y divide-gray-200">
          <li v-for="expense in sortedExpenses" :key="expense.id" class="group p-4 hover:bg-gray-50">
            <div class="flex justify-between items-center">
              <div>
                <div class="flex items-center flex-wrap gap-2">
                  <span 
                      class="text-[9px] uppercase font-semibold tracking-wide px-2 py-1 rounded-full"
                      :class="{
                        'bg-orange-100 text-orange-800': expense.frequency === 'monthly',
                        'bg-purple-100 text-purple-800': expense.frequency === 'yearly'
                      }"
                    >
                    {{ expense.frequency === 'monthly' ? 'Mensuel' : 'Annuel' }}
                  </span>
                  <span class="font-medium">{{ expense.title }} :</span>
                  <span class="font-bold">{{ expense.amount.toFixed(2) }} €</span>
                </div>
                <p v-if="expense.description" class="text-sm text-gray-500 mt-1">{{ expense.description }}</p>
              </div>
              <div class="flex items-center space-x-3">
                
                <!-- <span class="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                  {{ formatDate(expense.date) }}
                </span> -->
                
                <div class="flex justify-center items-center gap-4">
                  <button 
                    class="w-6 h-6 text-blue-300 hover:text-blue-700 opacity-0 group-hover:opacity-100"
                    title="Modifier"
                    @click="editExpense(expense)"
                  >
                    
                    <UIcon name="solar:pen-2-broken" class="size-6" />
                  </button>
                  <button 
                    class="w-6 h-6 text-red-300 hover:text-red-700 opacity-0 group-hover:opacity-100"
                    title="Supprimer"
                    @click="confirmDelete(expense)"
                  >
                    
                    <UIcon name="solar:trash-bin-trash-line-duotone" class="size-6" />
                  </button>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </div>

      <div class="flex justify-between items-center mt-6">
        <div class="text-sm text-gray-500">
          {{ sortedExpenses.length }} dépense{{ sortedExpenses.length !== 1 ? 's' : '' }}
        </div>
        <div class="flex gap-2">
          <button 
            class="gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-sm text-gray-800 px-4 py-2 rounded-lg transition-colors ring-3 ring-gray-200 flex items-center cursor-pointer"
            @click="exportData"
          >
            <UIcon name="solar:download-minimalistic-line-duotone" class="size-4" />
            Exporter
          </button>
          <label class="gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-sm text-gray-800 px-4 py-2 rounded-lg transition-colors ring-3 ring-gray-200 flex items-center cursor-pointer">
            <input type="file" class="hidden" accept=".json" @change="importData">
            <UIcon name="solar:upload-minimalistic-line-duotone" class="size-4" />
            Importer
          </label>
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
import { ref, computed } from 'vue';
import { useExpensesStore } from '~/stores/expenses';
import type { Expense } from '~/types/expense';
import { useToast } from 'vue-toastification';
import { v4 as uuidv4 } from 'uuid';

const toast = useToast();
const expensesStore = useExpensesStore();

// État du formulaire
const showForm = ref(false);
const showDeleteModal = ref(false);
const expenseToDelete = ref<Expense | null>(null);
const isEditing = ref(false);

type SortOption = 'amount-asc' | 'amount-desc' | 'frequency-asc' | 'frequency-desc';

const sortBy = ref<SortOption>('frequency-asc');
const selectedCategory = ref<string>('');
const searchQuery = ref<string>('');

const sortOptions: {
  icon: string; value: SortOption; label: string 
}[] = [
  {value: 'amount-asc', label: 'Asc €', icon: 'solar:arrow-down-line-duotone'},
  {value: 'amount-desc', label: 'Desc €', icon: 'solar:arrow-up-line-duotone'},
  {value: 'frequency-asc', label: 'Mensuel', icon: 'solar:calendar-line-duotone'},
  {value: 'frequency-desc', label: 'Annuel', icon: 'solar:calendar-line-duotone'},
];

const categories = [
  { label: 'Logement', value: 'logement' },
  { label: 'Alimentation', value: 'alimentation' },
  { label: 'Transport', value: 'transport' },
  { label: 'Loisirs', value: 'loisirs' },
  { label: 'Santé', value: 'sante' },
  { label: 'Autre', value: 'autre' },
];

const filteredExpenses = computed(() => {
  let result = [...expensesStore.expenses];
  
  // Filtre par catégorie
  if (selectedCategory.value) {
    result = result.filter(expense => expense.category === selectedCategory.value);
  }
  
  // Filtre par recherche
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    result = result.filter(expense => 
      expense.title.toLowerCase().includes(query) || 
      expense.category.toLowerCase().includes(query) ||
      expense.amount.toString().includes(query) ||
      (expense.description && expense.description.toLowerCase().includes(query))
    );
  }
  
  return result;
});

const sortedExpenses = computed(() => {
  return [...filteredExpenses.value].sort((a, b) => {
    if (sortBy.value.startsWith('amount')) {
      return sortBy.value === 'amount-asc' 
        ? a.amount - b.amount 
        : b.amount - a.amount;
    } else {
      // Pour la fréquence, on trie d'abord par fréquence, puis par montant
      if (a.frequency !== b.frequency) {
        const order = sortBy.value === 'frequency-asc' ? 1 : -1;
        return (a.frequency === 'monthly' ? -1 : 1) * order;
      }
      return b.amount - a.amount; // Par défaut, tri par montant décroissant
    }
  });
});

const now = new Date().toLocaleDateString('sv-SE', {
    timeZone: 'Europe/Paris'
});

// Initialisation du formulaire avec des valeurs par défaut
const newExpense = ref<Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>>({
  title: '',
  description: '',
  amount: 0,
  category: 'autre',
  frequency: 'monthly',
  date: now,
  monthlyAmount: 0,
});

// Réinitialiser le formulaire
const resetForm = () => {
  newExpense.value = {
    title: '',
    description: '',
    amount: 0,
    category: 'autre',
    frequency: 'monthly',
    date: new Date().toISOString().split('T')[0],
    monthlyAmount: 0,
  };
  isEditing.value = false;
  showForm.value = false;
};

// Ajouter ou mettre à jour une dépense
const addExpense = () => {
  if (!newExpense.value.title || newExpense.value.amount <= 0) {
    return;
  }
  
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
      id: uuidv4(),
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
    monthlyAmount: expense.monthlyAmount,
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
