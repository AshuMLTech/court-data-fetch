import { beforeAll, afterAll, afterEach, vi } from 'vitest';
import '@testing-library/jest-dom';

// Mock environment variables
process.env.NODE_ENV = 'test';

// Global test setup
beforeAll(async () => {
  // Setup test database or other global resources
  console.log('Setting up test environment...');
});

afterAll(async () => {
  // Cleanup global resources
  console.log('Cleaning up test environment...');
});

afterEach(() => {
  // Reset mocks after each test
  vi.clearAllMocks();
});

// Mock fetch globally for tests
global.fetch = vi.fn();

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: vi.fn(),
  debug: vi.fn(),
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
};
