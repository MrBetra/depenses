<template>
  <div>
    <div class="p-6 max-w-5xl mx-auto">
      <HeaderNav />
      
      <!-- Statistiques -->
      <div class="bg-white p-6 rounded-lg shadow-md mb-8">
        <!-- <h3 class="text-sm font-semibold mb-4">Résumé</h3> -->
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
        
        <!-- Graphiques -->
        <div class="mt-6">
          <!-- <h3 class="text-sm font-semibold mb-4">Répartition par catégorie</h3> -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-gray-50 p-4 rounded-lg">
              <h4 class="text-gray-600/65 text-sm  mb-8 text-center">Répartition par catégorie</h4>
              <DonutChart 
                :data="chartData"
              />
            </div>

            <!-- Graphique des dépenses par mois -->
            <div class="bg-gray-50 p-4 rounded-lg">
              <h4 class="text-gray-600/65 text-sm  mb-4 text-center">Dépenses par catégorie et par mois</h4>
              <BarChart 
                :data="barChartData"
              />
            </div>
          </div>
          
          <!-- Graphiques des dépenses individuelles -->
          <div class="mt-6">
            <h3 class="text-gray-600/65 text-sm mb-4 text-center">Dépenses détaillées par mois</h3>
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
                        autoSkip: true,
                        font: {
                          size: 10
                        },
                      }
                    },
                    y: {
                      ticks: {
                        callback: function(value) {
                          return value + '€';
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

console.log(expensesStore.expenses);


// Données pour le graphique en donut
const chartData = ref({
  labels: [] as string[],
  datasets: [
    {
      data: [] as number[],
      backgroundColor: expensesStore.colors,
      borderWidth: 0,
    },
  ],
});

// Données pour le graphique en barres
const barChartData = ref({
  labels: [] as string[],
  datasets: [
    {
      label: 'Montant (€)',
      data: [] as number[],
      backgroundColor: expensesStore.colors,
    },
  ],
});

const updateChartData = () => {
  const categories = new Map<string, number>();
  
  expensesStore.expenses.forEach(expense => {
    const amount = expense.monthlyAmount || expense.amount; // Utilisation de monthlyAmount s'il existe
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
  const data = sortedCategories.map(([_, monthlyAmount]) => parseFloat(monthlyAmount.toFixed(2)));
  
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
        backgroundColor: expensesStore.colors.slice(0, labels.length),
        label: 'Montant mensuel (€)',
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
    .reduce((total, expense) => total + expense.monthlyAmount, 0);

  return monthlyExpenses.toFixed(2);
});
</script>

<style scoped>

</style>