import { defineNuxtConfig } from "nuxt/config"

export default defineNuxtConfig({
  devtools: { enabled: false },
  experimental: {
    defaults: {
      nuxtLink: {
        prefetch: false,
      },
    },
  },
  site: {
    url: 'https://drpuerta.com',
    name: 'Dr. Puerta',
  },
  modules: [    
  '@formkit/nuxt',
  '@pinia/nuxt',
  '@nuxtjs/seo',
  '@nuxt/image',
  '@nuxtjs/i18n'
],
formkit: {
  autoImport: true,
},
app: {
  head: {
    title: 'Dr. Puerta Otorrinolaringología',
    titleTemplate: '%s',
    link: [
      {
        rel: 'icon',
        type: 'image/x-icon',
        href: '/favicon.ico'
      }
    ],
  },
  rootAttrs: {
    id: 'dr-puerta',
  },
},
image: {
  format: ['webp', 'png'],
  screens: {
    xs: 320,
    md: 1024,
    xl: 1280,
  },
},
i18n: {
  lazy: true,
  bundle: {
    compositionOnly: true,
    fullInstall: false,
    dropMessageCompiler: true,
  },
  // baseUrl: process.env.BASE_URL || "https://something",
  langDir: "locales/",
  defaultLocale: "es",
  detectBrowserLanguage: false,
  strategy: "prefix_except_default",
  baseUrl: "https://drpuerta.com",
  locales: [
    {
      language: "es-CO",
      code: "es",
      file: "es.json",
    },
    {
      language: "en-US",
      code: "en",
      file: "en.json",
    }
  ],
},
runtimeConfig: {
  convexUrl: process.env.NUXT_CONVEX_URL || process.env.CONVEX_URL || '',
  public: {
    turnstileSiteKey: process.env.NUXT_PUBLIC_TURNSTILE_SITE_KEY || '',
    gtm: {
      id: 'GTM-WB3N45XT',
      enableRouterSync: true,
      ignoredViews: ['homepage'],
      trackOnNextTick: false,
    },
  },
},
  compatibilityDate: "2024-07-11",
})