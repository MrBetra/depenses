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
      labels: {
          generateLabels: (chart: Chart<'doughnut', number[], string>) => {
            const datasets = chart.data.datasets;
            return datasets[0].data.map((data, i) => {
              const meta = chart.getDatasetMeta(0);
              const percent = (data / (meta.total || 1)) * 100;
              // console.log('data', data);
              // console.log('total', meta?.total);
              const style = meta.data[i].options;
              
              return {
                text: `${chart.data.labels[i]} (${percent.toFixed(0)}%)`,
                fillStyle: style?.backgroundColor,
                strokeStyle: style?.borderColor,
                lineWidth: style?.borderWidth,
                hidden: !chart.getDataVisibility(i),
                index: i
              }
            });
          }
        }
    },
    tooltip: {
      callbacks: {
        label: function(context) {
          const label = context.label || '';
          const value = context.raw as number;
          const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
          const percentage = Math.round((value / total) * 100);
          return `${label}: ${value}€ (${percentage}%)`;
        }
      }
    }
  },
  cutout: '50%',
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
