<template>
  <div>
    <div class="">
      <div class="flex justify-between items-center mb-7">
        <h2 class="text-sm font-bold text-orange-300 flex items-center gap-1">
          <nuxt-link to="/">
            <UIcon name="ic:baseline-insert-chart" class="size-8" />
          </nuxt-link>
        </h2>
        <div class="flex space-x-5">  
          <nuxt-link class="text-blue-300 uppercase font-semibold text-xs hover:text-gray-800" to="/">Stats</nuxt-link>
          <nuxt-link class="text-orange-300 uppercase font-semibold text-xs hover:text-gray-800" to="/expenses">Dépenses</nuxt-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">

</script>
