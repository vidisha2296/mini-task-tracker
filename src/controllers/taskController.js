const Task = require('../models/Task');
const redisClient = require('../utils/redisClient');

const cacheTasks = async (req, res, next) => {
  try {
    const { status, dueDate, page = 1, limit = 10 } = req.query;
    const cacheKey = `tasks:${req.user.id}:${status}:${dueDate}:${page}:${limit}`;
    
    const cachedTasks = await redisClient.get(cacheKey);
    
    if (cachedTasks) {
      return res.status(200).json({
        status: 'success',
        fromCache: true,
        data: cachedTasks
      });
    }
    
    req.cacheKey = cacheKey;
    next();
  } catch (error) {
    next();
  }
};

exports.getAllTasks = [
  cacheTasks,
  async (req, res) => {
    try {
      const { status, dueDate, page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = req.query;
      
      const query = { owner: req.user.id };
      
      if (status) {
        query.status = status;
      }
      
      if (dueDate) {
        query.dueDate = { $lte: new Date(dueDate) };
      }
      
      const sort = {};
      sort[sortBy] = order === 'desc' ? -1 : 1;
      
      const tasks = await Task.find(query)
        .sort(sort)
        .limit(limit * 1)
        .skip((page - 1) * limit);
      
      const total = await Task.countDocuments(query);
      
      const result = {
        tasks,
        pagination: {
          page: page * 1,
          limit: limit * 1,
          total,
          pages: Math.ceil(total / limit)
        }
      };
      
      if (req.cacheKey) {
        await redisClient.set(req.cacheKey, result, 300);
      }
      
      res.status(200).json({
        status: 'success',
        fromCache: false,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        status: 'fail',
        message: error.message
      });
    }
  }
];

exports.createTask = async (req, res) => {
  try {
    const { title, description, status, dueDate } = req.body;
    
    const task = await Task.create({
      title,
      description,
      status,
      dueDate,
      owner: req.user.id
    });
    
    await redisClient.clearUserCache(req.user.id);
    
    res.status(201).json({
      status: 'success',
      data: {
        task
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status, dueDate } = req.body;
    
    const task = await Task.findOneAndUpdate(
      { _id: id, owner: req.user.id },
      { title, description, status, dueDate },
      { new: true, runValidators: true }
    );
    
    if (!task) {
      return res.status(404).json({
        status: 'fail',
        message: 'Task not found'
      });
    }
    
    await redisClient.clearUserCache(req.user.id);
    
    res.status(200).json({
      status: 'success',
      data: {
        task
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    
    const task = await Task.findOneAndDelete({ _id: id, owner: req.user.id });
    
    if (!task) {
      return res.status(404).json({
        status: 'fail',
        message: 'Task not found'
      });
    }
    
    await redisClient.clearUserCache(req.user.id);
    
    res.status(204).json({
      status: 'success',
      data: null
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};