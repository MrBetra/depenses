<template>
  <div>
    <div class="p-6 max-w-5xl mx-auto">
      <HeaderNav />

      <div class="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h1 class="text-3xl font-semibold">Config</h1>
        <div class="flex flex-wrap gap-4">
          <button 
            class="gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-sm text-gray-800 px-4 py-2 rounded-lg transition-colors ring-3 ring-gray-200 flex items-center cursor-pointer"
          >
            <UIcon name="solar:add-circle-line-duotone" class="size-6" />
            Placeholder
          </button>
        </div>
      </div>

      <div class="bg-white p-6 rounded-lg shadow overflow-hidden">
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quod.
        <div class="mt-4">
          <label for="baseAmount" class="block text-sm font-medium text-gray-700 mb-1">Base amount</label>
          <input id="baseAmount" v-model="baseAmount" type="number" class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" >
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useExpensesStore } from '~/stores/expenses';

const expensesStore = useExpensesStore();

const baseAmount = ref(expensesStore.baseAmount);

console.log(baseAmount.value);

watch(baseAmount, (newVal) => {
  expensesStore.baseAmount = newVal;
});

</script>
