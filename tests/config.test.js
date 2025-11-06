require('./setup');
const connectDB = require('../src/config/database');
const mongoose = require('mongoose');

jest.mock('mongoose', () => ({
  connect: jest.fn(),
  connection: {
    on: jest.fn(),
    readyState: 0
  }
}));

describe('Database Config', () => {
  it('should export connectDB function', () => {
    expect(typeof connectDB).toBe('function');
  });
});