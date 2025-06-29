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
  maintainAspectRatio: false,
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
            `Montant: ${expense.amount}€`,
            `Catégorie: ${category}`,
            `Date: ${date}`,
            expense.description ? `Note: ${expense.description}` : ''
          ].filter(Boolean);
        }
      }
    }
  },
  scales: {
    x: {
      beginAtZero: true,
      ticks: {
        callback: function(value) {
          return value + '€';
        }
      }
    }
  }
};

// const getRandomBlueColor = () => {
//   // Générer des valeurs faibles pour le rouge (0-3)
//   const red = Math.floor(Math.random() * 4).toString(16);
  
//   // Générer des valeurs faibles à moyennes pour le vert (0-7)
//   const green = Math.floor(Math.random() * 8).toString(16);
  
//   // Générer des valeurs élevées pour le bleu (8-F)
//   const blueValues = '89ABCDEF';
//   const blue = blueValues[Math.floor(Math.random() * blueValues.length)];
  
//   // Assembler la couleur avec des valeurs doubles pour chaque composant
//   return `#${red}${red}${green}${green}${blue}${blue}`;
// };

const getRandomBlueColor = () => {
  // Pour des tons pastel, on utilise des valeurs RGB élevées avec dominance bleue
  
  // Rouge : 180-220 (valeurs élevées pour l'effet pastel)
  const red = Math.floor(Math.random() * 41) + 180;
  
  // Vert : 190-230 (légèrement plus élevé pour des nuances douces)
  const green = Math.floor(Math.random() * 41) + 190;
  
  // Bleu : 220-255 (valeurs très élevées pour maintenir la dominance bleue)
  const blue = Math.floor(Math.random() * 36) + 220;
  
  // Convertir en hexadécimal et assembler
  const toHex = (val) => val.toString(16).padStart(2, '0');
  
  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
};

const updateChart = () => {
  if (!chart.value) return;

  // Trier les dépenses par date (les plus récentes en premier)
  const sortedExpenses = [...props.expenses].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  // Préparer les données pour le graphique
  const labels = sortedExpenses.map(expense => {
    const date = new Date(expense.date);
    return `${expense.title} (${date.toLocaleDateString('fr-FR')})`;
  });

  const data = sortedExpenses.map(expense => expense.amount);
  const backgroundColors = sortedExpenses.map(() => getRandomBlueColor());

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
          backgroundColor: backgroundColors,
          borderWidth: 0,
          borderRadius: 4,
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
