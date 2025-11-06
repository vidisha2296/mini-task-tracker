// MongoDB initialization script
db = db.getSiblingDB('tasktracker');

// Create collections
db.createCollection('users');
db.createCollection('tasks');

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.tasks.createIndex({ "owner": 1, "status": 1 });
db.tasks.createIndex({ "owner": 1, "dueDate": 1 });
db.tasks.createIndex({ "owner": 1, "createdAt": -1 });

print('MongoDB initialized successfully');