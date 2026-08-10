<template>
  <div>
    <div class="px-6 py-8 max-w-5xl mx-auto">
      <HeaderNav />

      <div class="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h1 class="text-3xl font-semibold">Config</h1>
        <!-- <div class="flex flex-wrap gap-4">
          <button 
            class="gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-sm text-gray-800 px-4 py-2 rounded-lg transition-colors ring-3 ring-gray-200 flex items-center cursor-pointer"
          >
            <UIcon name="solar:download-square-line-duotone" class="size-6" />
            Sauvegarder
          </button>
        </div> -->
      </div>

      <div class="bg-white p-6 rounded-lg shadow overflow-hidden">
        <div class="">
          <label for="baseAmount" class="block text-sm font-medium text-gray-700">Base income</label>
          <p class="text-gray-600/65 text-xs  mt-1">Configure total income, include all monthly income</p>
          <div class="inline-flex items-center gap-2 mt-4 relative">
            <input id="baseAmount" v-model.number="baseAmount" :type="typeInput" min="0" step="0.01" class="w-3xs border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-3 focus:ring-blue-100" >
            <button 
              class="absolute right-6 top-2 text-gray-400 hover:text-gray-500 focus:outline-none" 
              @click="toggleTypeInput"
            >
              <UIcon :name="typeInput === 'password' ? 'solar:eye-broken' : 'solar:eye-closed-bold-duotone'" class="size-6" />
            </button>
            <span>€</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useExpensesStore } from '~/stores/expenses';

const expensesStore = useExpensesStore();

const baseAmount = computed({
  get: () => expensesStore.baseAmount,
  set: (value) => {
    expensesStore.baseAmount = Number(value);
  }
});

const typeInput = ref(baseAmount.value === 0 ? 'number' : 'password');

const toggleTypeInput = () => {
  typeInput.value = typeInput.value === 'password' ? 'number' : 'password';
};

</script>
