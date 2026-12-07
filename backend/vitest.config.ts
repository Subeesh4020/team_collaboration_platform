import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // env: {
    //   NODE_ENV: 'test',
    //   MONGODB_URI: 'mongodb://localhost:27017/app_test',
    //   JWT_SECRET: 'test-secret-test-secret-test-secret-123',
    // },
  },
});
