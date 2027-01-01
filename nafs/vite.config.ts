import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import { assertNoPublicSecrets, assertPublishableKey, contentSecurityPolicy, originOf } from './build-guards.ts';
import pkg from './package.json' with { type: 'json' };

/** تُضاف السياسة عند البناء فقط، لأن خادم التطوير يحتاج نصوصًا مضمّنة. */
function csp(policy: string): Plugin {
  return {
    name: 'nafs-csp',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend',
      },
    ],
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  assertNoPublicSecrets(env);
  assertPublishableKey(env.VITE_SUPABASE_PUBLISHABLE_KEY);
  const origins = ['VITE_API_BASE_URL', 'VITE_SUPABASE_URL'].map((name) => originOf(name, env[name]));

  return {
    base: './',
    define: { __APP_VERSION__: JSON.stringify(pkg.version) },
    build: { modulePreload: { polyfill: false }, assetsInlineLimit: 0, chunkSizeWarningLimit: 600 },
    plugins: [
      react(),
      tailwindcss(),
      csp(contentSecurityPolicy(origins)),
      VitePWA({
        // التحديث بإذن المستخدم: لا يُعاد تحميل الصفحة وهو في منتصف شيء
        registerType: 'prompt',
        injectRegister: false,
        includeAssets: ['icons/apple-touch-icon.png', 'icons/favicon.svg'],
        manifest: {
          id: './',
          name: 'نَفْس',
          short_name: 'نَفْس',
          lang: 'ar',
          dir: 'rtl',
          start_url: './',
          scope: './',
          display: 'standalone',
          orientation: 'portrait',
          background_color: '#dcebea',
          theme_color: '#dcebea',
          icons: [
            { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,woff2,png,svg,webp,bin,mp3}'],
          importScripts: ['push-sw.js'],
          navigateFallback: 'index.html',
          cleanupOutdatedCaches: true,
        },
      }),
    ],
    test: { include: ['tests/**/*.test.ts'], environment: 'node' },
  };
});
