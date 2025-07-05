<template>
  <div class="chart-container">
    <canvas ref="chart" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onBeforeUnmount } from 'vue';
import { Chart, registerables } from 'chart.js';
import type { ChartOptions } from 'chart.js';
import type { Expense } from '~/types/expense';
import { useExpensesStore } from '~/stores/expenses';

// Initialisation du store
const expensesStore = useExpensesStore();

// Enregistrement des composants nécessaires
Chart.register(...registerables);

const props = defineProps<{
  expenses: Expense[];
  options?: ChartOptions<'bar'>;
}>();



const chart = ref<HTMLCanvasElement | null>(null);
let chartInstance: Chart<'bar', number[], string> | null = null;

const defaultOptions: ChartOptions<'bar'> = {
  indexAxis: 'y',
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      callbacks: {
        label: function(context) {
          const expense = props.expenses[context.dataIndex];
          const date = new Date(expense.date).toLocaleDateString('fr-FR');
          const category = expense.category || 'Non catégorisé';
          return [
            `Montant: ${expense.monthlyAmount}€`,
            `Catégorie: ${category}`,
            `Date: ${date}`,
            expense.description ? `Note: ${expense.description}` : ''
          ].filter(Boolean);
        }
      }
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        callback: function(value) {
          return value + '€';
        }
      }
    }
  }
};

const updateChart = () => {
  if (!chart.value) return;

  // Trier les dépenses par date (les plus récentes en premier)
  // const sortedExpenses = [...props.expenses].sort((a, b) => 
  //   new Date(b.date).getTime() - new Date(a.date).getTime()
  // );

  const sortedExpenses = [...props.expenses]

  // Préparer les données pour le graphique
  const labels = sortedExpenses.map(expense => {
    return `${expense.title}`;
  });

  const data = sortedExpenses.map(expense => expense.monthlyAmount);

  // Détruire le graphique existant s'il y en a un
  if (chartInstance) {
    chartInstance.destroy();
  }

  // Créer un nouveau graphique
  const ctx = chart.value.getContext('2d');
  if (!ctx) return;

  chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Montant (€)',
          data,
          backgroundColor: expensesStore.colors,
        },
      ],
    },
    options: { ...defaultOptions, ...props.options },
  });
};

// Mettre à jour le graphique lorsque les dépenses changent
watch(() => props.expenses, () => {
  updateChart();
}, { deep: true });

onMounted(() => {
  updateChart();
});

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.destroy();
  }
});
</script>

<style scoped>
.chart-container {
  position: relative;
  height: 400px; /* Hauteur augmentée pour mieux afficher les barres */
  width: 100%;
  overflow-y: auto; /* Ajout d'une barre de défilement si nécessaire */
}
</style>
