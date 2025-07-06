<template>
  <div>
    <div class="px-6 py-8 max-w-5xl mx-auto">
      <HeaderNav />
      
      <!-- Statistiques -->
      <div class="bg-white p-6 rounded-lg shadow-md mb-8">
        <!-- <h3 class="text-sm font-semibold mb-4">Résumé</h3> -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div class="bg-gray-50 p-4 rounded-lg border border-gray-100 border border-gray-200 ring-3 ring-gray-100">
            <p class="text-sm text-gray-500">Dépenses annuelles</p>
            <p class="text-2xl font-bold">{{ yearlyTotal }}</p>
          </div>
          <div class="bg-gray-50 p-4 rounded-lg border border-gray-100 border border-gray-200 ring-3 ring-gray-100">
            <p class="text-sm text-gray-500">Dépenses mensuelles</p>
            <p class="text-2xl font-bold">{{ monthlyTotal }}</p>
          </div>
          <div class="bg-[#ffd7be] p-4 rounded-lg border border-[#d8b29a]/50 ring-3 ring-[#fadcc8]/70">
            <p class="text-sm text-[#846c5c]">Dépenses totales mensuelles</p>
            <!-- <p class="text-2xl font-bold">{{ expensesStore.expenses.length }}</p> -->
            <p class="text-2xl font-bold text-[#5e4a3d]">{{ totalExpensesByMonthFormatted }}</p>
            
          </div>
        </div>
        
        <!-- Graphiques -->
        <div class="mt-6">
          <!-- <h3 class="text-sm font-semibold mb-4">Répartition par catégorie</h3> -->
          <div class="bg-[#f9e9de]/35 p-8 rounded-lg mb-6">
            <div class=" bg-[#f9e9de]/65 rounded-full mb-2 border border-[#d8b29a]/50">
              <div class="bg-[#ffd7be] h-2 rounded-full" :style="{ width: percentageUsed + '%' }"></div>
            </div>
            <p class="text-xs text-[#846c5c] text-right"><span class="font-bold ">{{ percentageUsed }}%</span> du revenu</p>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

            <div class="bg-gray-50 p-8 rounded-lg">
              <h2 class="text-gray-600/65 text-sm  mb-8">Répartition par catégorie</h2>
              <DonutChart 
                :data="chartData"
              /> 
            </div>

            <!-- Graphique des dépenses par mois -->
            <div class="bg-gray-50 p-8 rounded-lg">
              <h2 class="text-gray-600/65 text-sm  mb-4">Dépenses par catégorie et par mois</h2>
              <BarChart 
                :data="barChartData"
              />
            </div>
          </div>
          
          <!-- Graphiques des dépenses individuelles -->
          <div class="mt-6">
            <h2 class="text-gray-600/65 text-sm mb-4">Dépenses détaillées par mois</h2>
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
  const monthlyExpenses = expensesStore.expenses
    .filter(expense => expense.frequency === 'monthly')
    .reduce((total, expense) => total + expense.amount, 0);

  return Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(monthlyExpenses);
});

const yearlyTotal = computed(() => {
  const yearlyExpenses = expensesStore.expenses
    .filter(expense => expense.frequency === 'yearly')
    .reduce((total, expense) => total + expense.amount, 0);

  return Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(yearlyExpenses);
});

const totalExpensesByMonth = computed(() => {
  const monthlyExpenses = expensesStore.expenses
    .reduce((total, expense) => total + expense.monthlyAmount, 0);

  return monthlyExpenses;
});

const totalExpensesByMonthFormatted = computed(() => {
  return Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(totalExpensesByMonth.value);
});

const percentageUsed = computed(() => {
  const baseAmount = Number(expensesStore.baseAmount);
  if (baseAmount <= 0) return 0;
  return ((totalExpensesByMonth.value / baseAmount) * 100).toFixed(0);
});
</script>

<style scoped>

</style>