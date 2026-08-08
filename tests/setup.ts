import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock Firebase SDK module
vi.mock('../src/lib/firebase', () => ({
  auth: {},
  db: {},
  googleProvider: {},
}));
