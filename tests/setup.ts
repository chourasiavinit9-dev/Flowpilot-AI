import '@testing-library/jest-dom/vitest';
import { config } from 'dotenv';
import path from 'path';
import { vi } from 'vitest';

// Load .env for server integration tests
config({ path: path.resolve(process.cwd(), '.env') });

// Mock Firebase SDK module
vi.mock('../src/lib/firebase', () => ({
  auth: {},
  db: {},
  googleProvider: {},
}));

