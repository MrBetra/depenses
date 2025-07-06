<template>
  <div>
    <div class="">
      <div class="flex justify-center items-center mb-7 relative">
        
        <div class="flex justify-center gap-4">  
          <nuxt-link 
            class="text-gray-400 uppercase font-semibold text-[11px] tracking-wide hover:text-gray-800" 
            :class="{ 'font-bold text-orange-400': $route.path === '/' }" 
            to="/">
            Dashboard
          </nuxt-link>
          <nuxt-link 
            class="text-gray-400 uppercase font-semibold text-[11px] tracking-wide hover:text-gray-800" 
            :class="{ 'font-bold text-orange-400': $route.path === '/expenses' }" 
            to="/expenses">
            Dépenses
          </nuxt-link>
          <nuxt-link 
            class="text-gray-400 uppercase font-semibold text-[11px] tracking-wide hover:text-gray-800" 
            :class="{ 'font-bold text-orange-400': $route.path === '/config' }" 
            to="/config">
            Config
          </nuxt-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">

</script>
