require('./setup');
const authRoutes = require('../src/routes/authRoutes');
const taskRoutes = require('../src/routes/taskRoutes');

describe('Routes', () => {
  it('should export auth routes', () => {
    expect(authRoutes).toBeDefined();
  });

  it('should export task routes', () => {
    expect(taskRoutes).toBeDefined();
  });
});