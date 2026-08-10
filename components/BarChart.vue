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
    datasets: ChartDataset<'bar', number[]>[];
  };
  options?: ChartOptions<'bar'>;
}>();

const chart = ref<HTMLCanvasElement | null>(null);
let chartInstance: Chart<'bar', number[], string> | null = null;

const defaultOptions: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
      position: 'top',
    },
    tooltip: {
      callbacks: {
        label: function(context) {
          const label = context.dataset.label || '';
          const value = context.raw as number;
          const total = Number(context.dataset.data?.reduce((a: number|null, b: number|null) => a + b, 0) || 0);
          const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
          return `${label}: ${value}€ (${percentage}%)`;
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

const renderChart = () => {
  if (!chart.value) return;

  // Détruire le graphique existant s'il y en a un
  if (chartInstance) {
    chartInstance.destroy();
  }

  // Créer un nouveau graphique
  const ctx = chart.value.getContext('2d');
  if (!ctx) return;

  chartInstance = new Chart(ctx, {
    type: 'bar',
    data: props.data,
    options: { ...defaultOptions, ...props.options }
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
