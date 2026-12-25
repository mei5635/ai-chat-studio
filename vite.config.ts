import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Relative asset paths also work when GitHub Pages serves this repo below /<repo>/.
export default defineConfig({ base: './', plugins: [react()] });
