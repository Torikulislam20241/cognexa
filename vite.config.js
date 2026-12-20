import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Base is set to './' so the built site works on any static host
// (GitHub Pages project sites, Netlify, cPanel subfolders) using relative links.
export default defineConfig({
  plugins: [react()],
  base: './',
})
