process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-for-testing-only';
process.env.JWT_EXPIRES_IN = '1h';
process.env.BCRYPT_SALT_ROUNDS = '12';
process.env.REDIS_URL = 'redis://localhost:6379'; // Add this

// Mock Redis completely before any imports
jest.mock('../src/utils/redisClient', () => ({
  set: jest.fn(),
  get: jest.fn(),
  del: jest.fn(),
  clearUserCache: jest.fn(),
  connect: jest.fn(),
  client: {
    on: jest.fn(),
    ping: jest.fn(),
    connect: jest.fn()
  }
}));

// Suppress Redis connection errors
global.console = {
  ...console,
  log: jest.fn(),
  info: jest.fn(),
  debug: jest.fn(),
  error: jest.fn(), // Add this to suppress Redis errors
};