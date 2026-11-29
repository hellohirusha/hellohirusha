import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  integrations: [react()],
  devToolbar: { enabled: false },
  vite: {
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'three-core',
                test: /[\\/]node_modules[\\/]three[\\/]build[\\/]three\.core\.js$/,
                priority: 2,
              },
              {
                name: 'three-renderer',
                test: /[\\/]node_modules[\\/]three[\\/]build[\\/]three\.module\.js$/,
                priority: 1,
              },
            ],
          },
        },
      },
    },
  },
});
