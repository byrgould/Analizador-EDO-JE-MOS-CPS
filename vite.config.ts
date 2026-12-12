import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        mos: resolve(import.meta.dirname, 'mos.html'),
        submos: resolve(import.meta.dirname, 'submos.html'),
        dalessandro: resolve(import.meta.dirname, 'dalessandro.html'),
        partch: resolve(import.meta.dirname, 'partch.html'),
        pythagorean: resolve(import.meta.dirname, 'pythagorean.html')
      }
    }
  }
});
