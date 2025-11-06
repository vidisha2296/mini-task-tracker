require('./setup');
const redisClient = require('../src/utils/redisClient');

describe('Redis Client', () => {
  it('should have all required methods', () => {
    expect(typeof redisClient.set).toBe('function');
    expect(typeof redisClient.get).toBe('function');
    expect(typeof redisClient.del).toBe('function');
    expect(typeof redisClient.clearUserCache).toBe('function');
    expect(typeof redisClient.connect).toBe('function');
  });

  it('should mock set method', async () => {
    await redisClient.set('test', 'value');
    expect(redisClient.set).toHaveBeenCalled();
  });

  it('should mock get method', async () => {
    await redisClient.get('test');
    expect(redisClient.get).toHaveBeenCalled();
  });

  it('should mock del method', async () => {
    await redisClient.del('test');
    expect(redisClient.del).toHaveBeenCalled();
  });

  it('should mock clearUserCache method', async () => {
    await redisClient.clearUserCache('user123');
    expect(redisClient.clearUserCache).toHaveBeenCalled();
  });
});