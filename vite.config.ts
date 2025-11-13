/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 4040,
  },
  build: {
    // Enable code splitting
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks for better caching
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'auth-vendor': ['@auth0/auth0-react'],
          'ui-vendor': ['lucide-react', 'sonner'],
          'state-vendor': ['recoil'],
          // Landing page chunk (separate from main app)
          'landing': [
            './src/components/landing/LandingPage',
            './src/components/landing/HeroSection',
            './src/components/landing/ProblemSection',
            './src/components/landing/SolutionSection',
            './src/components/landing/HowItWorksSection',
            './src/components/landing/FeaturesSection',
            './src/components/landing/SocialProofSection',
            './src/components/landing/TemplateGallerySection',
            './src/components/landing/PricingSection',
            './src/components/landing/FAQSection',
            './src/components/landing/FinalCTASection',
            './src/components/landing/LandingHeader',
            './src/components/landing/LandingFooter',
          ],
        },
      },
    },
    // Optimize chunk size
    chunkSizeWarningLimit: 1000,
    // Enable minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.logs in production
        drop_debugger: true,
      },
    },
    // Enable source maps for production debugging (optional)
    sourcemap: false,
  },
  // Optimize dependencies
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      '@auth0/auth0-react',
      'lucide-react',
      'recoil',
    ],
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
