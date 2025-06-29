import tailwindcss from '@tailwindcss/vite';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({

  compatibilityDate: '2025-05-15',
  
  devtools: { 
    enabled: true
  },

  // SSR
  ssr: false,

  // App
  app: {
    head: {
      title: 'Finance Manager',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Gestionnaire de finances personnelles moderne et intuitif' },
        { name: 'theme-color', content: '#0ea5e9' }
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/icon.png' }
      ]
    }
  },

  // Vite
  vite: {
    plugins: [
      tailwindcss()
    ]
  },

  // Plugins
  plugins: [
    '~/plugins/toast.ts'
  ],

  // Modules
  modules: [
    '@pinia/nuxt',
    '@nuxt/eslint',
    '@nuxt/content',
    '@nuxt/image',
    '@nuxt/scripts',
    '@nuxt/ui'
  ],
  
  // Configuration des composants
  components: [
    {
      path: '~/components',
      pathPrefix: false,
    },
  ],

  // CSS
  css: [
    'assets/css/main.css',
  ],

  // Auto-imports
  imports: {
    dirs: ['stores'],
  },

  // Icons from @nuxt/ui
  icon: {
    mode: 'css',
    cssLayer: 'base'
  },

  // Pinia
  pinia: {
    autoImports: ['defineStore', 'acceptHMRUpdate'],
  },

   // Configuration TypeScript
   typescript: {
    strict: false,
    typeCheck: false,  // Désactivé temporairement pour résoudre les problèmes de démarrage
    tsConfig: {
      compilerOptions: {
        moduleResolution: 'node',
        target: 'ESNext',
        strict: true,
        jsx: 'preserve',
        module: 'ESNext',
        sourceMap: true,
        resolveJsonModule: true,
        isolatedModules: true,
        esModuleInterop: true,
        lib: ['ESNext', 'DOM'],
        skipLibCheck: true,
        noEmit: true,
      },
      include: [
        '**/*.ts',
        '**/*.tsx',
        '**/*.vue',
        '.nuxt/types/**/*.d.ts',
        'types/**/*.d.ts',
        'types/**/*.ts',
        'composables/**',
        'utils/**',
        'stores/**',
      ],
    },
  },
})