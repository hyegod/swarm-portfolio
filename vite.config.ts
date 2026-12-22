import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function resolveSiteOrigin(): string {
  const explicit = process.env.VITE_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) return `https://${vercelProd.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) return `https://${vercelPreview.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  return '';
}

function ogMetaOriginPlugin(): Plugin {
  return {
    name: 'goddev-og-meta-origin',
    transformIndexHtml(html) {
      const origin = resolveSiteOrigin();
      const ogUrl = origin ? `${origin}/` : '/';
      const ogImage = origin ? `${origin}/og-image.png` : '/og-image.png';
      const canonicalTag = origin ? `<link rel="canonical" href="${origin}/" />` : '';

      return html
        .replace(/<!--CANONICAL_TAG-->/g, canonicalTag)
        .replace(/%OG_URL%/g, ogUrl)
        .replace(/%OG_IMAGE%/g, ogImage);
    },
  };
}

export default defineConfig({
  plugins: [react(), ogMetaOriginPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          gsap: ['gsap', 'gsap/ScrollTrigger'],
          router: ['react-router-dom'],
          lenis: ['lenis'],
        },
      },
    },
  },
});
