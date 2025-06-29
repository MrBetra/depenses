<template>
  <div class="chart-container">
    <canvas ref="chart" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onBeforeUnmount } from 'vue';
import { Chart, registerables } from 'chart.js';
import type { ChartDataset, ChartOptions } from 'chart.js';

// Enregistrement des composants nécessaires
Chart.register(...registerables);

const props = defineProps<{
  data: {
    labels: string[];
    datasets: ChartDataset<'doughnut', number[]>[];
  };
  options?: ChartOptions<'doughnut'>;
}>();

const chart = ref<HTMLCanvasElement | null>(null);
let chartInstance: Chart<'doughnut', number[], string> | null = null;

const defaultOptions: ChartOptions<'doughnut'> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'right',
    },
    tooltip: {
      callbacks: {
        label: function(context) {
          const label = context.label || '';
          const value = context.raw as number;
          const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
          const percentage = Math.round((value / total) * 100);
          return `${label}: ${value} € (${percentage}%)`;
        }
      }
    }
  },
  cutout: '70%',
};

const renderChart = () => {
  if (!chart.value) return;

  // Détruire le graphique existant s'il y en a un
  if (chartInstance) {
    chartInstance.destroy();
  }

  // Créer un nouveau graphique
  chartInstance = new Chart(chart.value, {
    type: 'doughnut',
    data: props.data,
    options: { ...defaultOptions, ...props.options },
  });
};

// Observer les changements de données
watch(() => props.data, () => {
  renderChart();
}, { deep: true });

onMounted(() => {
  renderChart();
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
  height: 300px;
  width: 100%;
}
</style>
