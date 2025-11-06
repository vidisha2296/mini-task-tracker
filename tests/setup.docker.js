// Setup for Docker tests - use the actual MongoDB container
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-for-testing-only';
process.env.JWT_EXPIRES_IN = '1h';
process.env.BCRYPT_SALT_ROUNDS = '12';

// Use the Docker MongoDB instance instead of in-memory
process.env.MONGODB_URI = 'mongodb://mongodb:27017/tasktracker_test';

// Mock console.log for cleaner test output
global.console = {
  ...console,
  log: jest.fn(),
  info: jest.fn(),
  debug: jest.fn(),
};