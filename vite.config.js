import { defineConfig } from 'vite';
// base './': dist klasörü herhangi bir adrese (alt klasöre bile) konabilsin
export default defineConfig({ base: './', build: { target: 'es2022', chunkSizeWarningLimit: 900 } });
