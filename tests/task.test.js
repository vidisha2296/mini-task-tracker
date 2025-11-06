require('./setup');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('../src/models/User');
const Task = require('../src/models/Task');
const { generateToken } = require('../src/middleware/auth');

// Mock the entire app to avoid port conflicts
jest.mock('../src/app', () => {
  const express = require('express');
  const app = express();
  app.use(require('express').json());
  
  // Mock middleware and routes for task tests
  const { protect } = require('../src/middleware/auth');
  const taskController = require('../src/controllers/taskController');
  
  app.use('/api/tasks', protect);
  app.get('/api/tasks', taskController.getAllTasks);
  app.post('/api/tasks', taskController.createTask);
  app.put('/api/tasks/:id', taskController.updateTask);
  app.delete('/api/tasks/:id', taskController.deleteTask);
  
  return app;
});

const app = require('../src/app');

let mongoServer;
let token;
let user;

// Mock Redis completely
jest.mock('../src/utils/redisClient', () => ({
  set: jest.fn(),
  get: jest.fn().mockResolvedValue(null),
  del: jest.fn(),
  clearUserCache: jest.fn(),
  connect: jest.fn(),
  client: {
    on: jest.fn(),
    ping: jest.fn()
  }
}));

beforeAll(async () => {
  // Increase timeout for MongoDB memory server
  jest.setTimeout(30000);
  
  mongoServer = await MongoMemoryServer.create({
    instance: {
      dbName: 'testdb'
    }
  });
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
}, 30000);

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await User.deleteMany({});
  await Task.deleteMany({});

  user = await User.create({
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123'
  });

  token = generateToken(user._id);
});

describe('Task Controller', () => {
  describe('GET /api/tasks', () => {
    it('should get all tasks for authenticated user', async () => {
      await Task.create([
        {
          title: 'Task 1',
          description: 'Description 1',
          owner: user._id
        },
        {
          title: 'Task 2',
          description: 'Description 2',
          owner: user._id
        }
      ]);

      const response = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.tasks).toHaveLength(2);
      expect(response.body.data.pagination.total).toBe(2);
    });

    it('should filter tasks by status', async () => {
      await Task.create([
        {
          title: 'Pending Task',
          status: 'pending',
          owner: user._id
        },
        {
          title: 'Completed Task',
          status: 'completed',
          owner: user._id
        }
      ]);

      const response = await request(app)
        .get('/api/tasks?status=completed')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.tasks).toHaveLength(1);
      expect(response.body.data.tasks[0].status).toBe('completed');
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .get('/api/tasks');

      expect(response.status).toBe(401);
      expect(response.body.status).toBe('fail');
    });

    it('should handle pagination', async () => {
      await Task.create([
        {
          title: 'Task 1',
          owner: user._id
        },
        {
          title: 'Task 2', 
          owner: user._id
        }
      ]);

      const response = await request(app)
        .get('/api/tasks?page=1&limit=1')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.tasks).toHaveLength(1);
      expect(response.body.data.pagination.page).toBe(1);
      expect(response.body.data.pagination.limit).toBe(1);
      expect(response.body.data.pagination.total).toBe(2);
    });
  });

  describe('POST /api/tasks', () => {
    it('should create a new task', async () => {
      const taskData = {
        title: 'New Task',
        description: 'Task description'
      };

      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send(taskData);

      expect(response.status).toBe(201);
      expect(response.body.status).toBe('success');
      expect(response.body.data.task.title).toBe(taskData.title);
      expect(response.body.data.task.owner).toBe(user._id.toString());

      // Verify task was saved to database
      const task = await Task.findOne({ title: taskData.title });
      expect(task).toBeDefined();
      expect(task.owner.toString()).toBe(user._id.toString());
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('fail');
    });

    it('should create task with status and dueDate', async () => {
      const taskData = {
        title: 'Task with due date',
        description: 'Description',
        status: 'completed',
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      };

      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send(taskData);

      expect(response.status).toBe(201);
      expect(response.body.data.task.status).toBe('completed');
      expect(response.body.data.task.dueDate).toBeDefined();
    });
  });

  describe('PUT /api/tasks/:id', () => {
    it('should update a task', async () => {
      const task = await Task.create({
        title: 'Original Task',
        owner: user._id
      });

      const updateData = {
        title: 'Updated Task',
        status: 'completed'
      };

      const response = await request(app)
        .put(`/api/tasks/${task._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.task.title).toBe(updateData.title);
      expect(response.body.data.task.status).toBe(updateData.status);
    });

    it('should not update other users tasks', async () => {
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@example.com',
        password: 'password123'
      });

      const task = await Task.create({
        title: 'Other User Task',
        owner: otherUser._id
      });

      const response = await request(app)
        .put(`/api/tasks/${task._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Updated' });

      expect(response.status).toBe(404);
      expect(response.body.status).toBe('fail');
    });

    it('should return 404 for non-existent task', async () => {
      const response = await request(app)
        .put('/api/tasks/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Updated' });

      expect(response.status).toBe(404);
      expect(response.body.status).toBe('fail');
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('should delete a task', async () => {
      const task = await Task.create({
        title: 'Task to delete',
        owner: user._id
      });

      const response = await request(app)
        .delete(`/api/tasks/${task._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(204);

      const deletedTask = await Task.findById(task._id);
      expect(deletedTask).toBeNull();
    });

    it('should not delete other users tasks', async () => {
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@example.com',
        password: 'password123'
      });

      const task = await Task.create({
        title: 'Other User Task',
        owner: otherUser._id
      });

      const response = await request(app)
        .delete(`/api/tasks/${task._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
    });
  });
});

describe('Task Edge Cases', () => {
  it('should handle invalid task ID format', async () => {
    const response = await request(app)
      .put('/api/tasks/invalid-id')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated' });

    expect(response.status).toBe(400);
  });

  it('should handle past due date validation', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Task with past date',
        dueDate: '2020-01-01'
      });

    expect(response.status).toBe(400);
  });
});