// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Strapi uploads (STRAPI_URL, local backend by default) are optimized at build time.
const strapiUrl = new URL(process.env.STRAPI_URL ?? 'http://localhost:1337');

// https://astro.build/config
export default defineConfig({
  site: 'https://quechuastravel.com',

  // Las URLs del sitio WordPress actual terminan en "/". Mantenerlo evita
  // duplicados y preserva el SEO acumulado.
  trailingSlash: 'always',

  image: {
    remotePatterns: [
      { protocol: 'https', hostname: 'quechuastravel.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      {
        protocol: strapiUrl.protocol.replace(':', ''),
        hostname: strapiUrl.hostname,
        ...(strapiUrl.port ? { port: strapiUrl.port } : {}),
      },
      // Foto de Nazca (CC BY-SA 4.0): requiere crédito, ver destinations.json
      { protocol: 'https', hostname: 'upload.wikimedia.org' },
    ],
  },

  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Plus Jakarta Sans',
      cssVariable: '--font-jakarta',
      weights: ['400 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
  ],

  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [
    sitemap(),
  ],
});
