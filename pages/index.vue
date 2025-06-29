<template>
  <div>
    <div class="p-6 max-w-4xl mx-auto">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-sm font-bold text-blue-800">Gestion du Budget</h2>
        <div class="flex space-x-2">
          <nuxt-link class="text-blue-500 border-b border-blue-500 text-sm hover:text-blue-600" to="/">Dashboard</nuxt-link>
          <nuxt-link class="text-blue-500 border-b border-blue-500 text-sm hover:text-blue-600" to="/expenses">Dépenses</nuxt-link>
        </div>
      </div>
      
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
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-gray-50 p-4 rounded-lg">
              <h4 class="text-sm font-medium mb-2 text-center">Répartition par catégorie</h4>
              <DonutChart 
                :data="chartData"
              />
            </div>

            <div class="bg-gray-50 p-4 rounded-lg">
              <h4 class="text-sm font-medium mb-2 text-center">Dépenses par catégorie</h4>
              <BarChart 
                :data="barChartData"
              />
            </div>
          </div>
          
          <!-- Graphique des dépenses individuelles -->
          <div class="mt-6">
            <h3 class="text-sm font-semibold mb-4">Dépenses détaillées</h3>
            <div class="bg-gray-50 p-4 rounded-lg">
              <ExpensesBarChart 
                :expenses="expensesStore.expenses"
                :options="{
                  indexAxis: 'x',
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: {
                    x: {
                      ticks: {
                        autoSkip: false,
                        maxRotation: 0,
                        minRotation: 0,
                        font: {
                          size: 10
                        }
                      }
                    },
                    y: {
                      ticks: {
                        callback: function(value) {
                          return value + '€';
                        }
                      }
                    }
                  },
                  plugins: {
                    legend: {
                      display: false
                    },
                    tooltip: {
                      callbacks: {
                        title: function(context) {
                          return context[0].label;
                        },
                        label: function(context) {
                          const expense = expensesStore.expenses[context.dataIndex];
                          const date = new Date(expense.date).toLocaleDateString('fr-FR');
                          const category = expense.category || 'Non catégorisé';
                          return [
                            `Montant: ${expense.amount}€`,
                            `Catégorie: ${category}`,
                            `Date: ${date}`,
                            expense.description ? `Note: ${expense.description}` : ''
                          ].filter(Boolean);
                        }
                      }
                    }
                  }
                }"
              />
            </div>
          </div>
        </div>
      </div>

      
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useExpensesStore } from '~/stores/expenses';

import 'vue-toastification/dist/index.css';
import DonutChart from '~/components/DonutChart.vue';
import BarChart from '~/components/BarChart.vue';
import ExpensesBarChart from '~/components/ExpensesBarChart.vue';


// Initialisation du store
const expensesStore = useExpensesStore();


// Données pour les graphiques
const colors = [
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
];

// Données pour le graphique en donut
const chartData = ref({
  labels: [] as string[],
  datasets: [
    {
      data: [] as number[],
      backgroundColor: colors,
      borderWidth: 0,
    },
  ],
});

// Données pour le graphique en barres
const barChartData = ref({
  labels: [] as string[],
  datasets: [
    {
      label: 'Montant',
      data: [] as number[],
      backgroundColor: colors,
      borderWidth: 0,
      borderRadius: 4,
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
  
  const labels = sortedCategories.map(([category]) => category);
  const data = sortedCategories.map(([_, amount]) => parseFloat(amount.toFixed(2)));
  
  // Mettre à jour le graphique en donut
  chartData.value = {
    ...chartData.value,
    labels,
    datasets: [
      {
        ...chartData.value.datasets[0],
        data,
      },
    ],
  };
  
  // Mettre à jour le graphique en barres
  barChartData.value = {
    labels,
    datasets: [
      {
        ...barChartData.value.datasets[0],
        data,
        backgroundColor: colors.slice(0, labels.length),
      },
    ],
  };
};

// Mettre à jour le graphique lorsque les dépenses changent
watch(() => expensesStore.expenses, () => {
  updateChartData();
}, { immediate: true, deep: true });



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
</script>

<style scoped>
/* Ajoutez des styles personnalisés si nécessaire */
</style>