# mini-task-trackermarkdown
# Mini Task Tracker

A complete Task Tracker Web Application built with Node.js, Express, MongoDB, Redis, and Docker. Features user authentication, task management, Redis caching, and comprehensive testing.

## 🚀 Features

- **User Authentication** - JWT-based signup and login
- **Task Management** - Create, read, update, delete tasks
- **Redis Caching** - Automatic caching with cache invalidation
- **Task Filtering** - Filter by status and due date (bonus feature)
- **Pagination** - Efficient data loading
- **Docker Support** - Complete containerization
- **Comprehensive Testing** - 32/32 tests passing with 70%+ coverage

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Cache**: Redis
- **Authentication**: JWT
- **Testing**: Jest, Supertest
- **Containerization**: Docker, Docker Compose

## 📋 API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user
- `POST /api/auth/login` - Authenticate user

### Tasks (Require Authentication)
- `GET /api/tasks` - Get user's tasks (supports filtering & pagination)
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Query Parameters for GET /api/tasks
- `status` - Filter by status (pending/completed)
- `dueDate` - Filter by due date
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `sortBy` - Field to sort by (default: createdAt)
- `order` - Sort order (asc/desc, default: desc)

## 🏃‍♂️ Quick Start

### Using Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mini-task-tracker
Set up environment variables

bash
cp .env.example .env
# Edit .env with your configuration
Start the application

bash
docker-compose up --build
Access the services

API: http://localhost:3000

Mongo Express (DB UI): http://localhost:8081

Username: admin

Password: password123

Manual Setup
Install dependencies

bash
npm install
Set up environment variables

bash
cp .env.example .env
# Edit .env with your configuration
Start MongoDB and Redis

bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:6.0
docker run -d -p 6379:6379 --name redis redis:7-alpine

# Or install locally
Start the application

bash
npm run dev
🧪 Testing
Local Development
bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
Test Results
text
Test Suites: 5 passed, 5 total
Tests:       32 passed, 32 total
Time:        6.05 s
Coverage Report
text
File                | % Stmts | % Branch | % Funcs | % Lines
--------------------|---------|----------|---------|---------
All files           |   70.85 |    73.46 |      50 |   71.26
controllers         |   92.30 |    86.66 |     100 |   92.30
middleware          |   88.88 |    87.50 |     100 |   88.88
models              |   95.00 |    75.00 |     100 |  100.00
routes              |  100.00 |   100.00 |   100.00 |  100.00
🐳 Docker Services
api - Node.js application (port 3000)

mongodb - MongoDB database (port 27017)

redis - Redis cache (port 6379)

mongo-express - Web-based MongoDB admin (port 8081)

🔧 Environment Variables
Create a .env file from .env.example:

env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/tasktracker
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=12
📁 Project Structure
text
mini-task-tracker/
├── src/
│   ├── controllers/     # Route controllers
│   ├── models/         # MongoDB models (User, Task)
│   ├── middleware/     # Custom middleware (Auth)
│   ├── routes/         # API routes
│   ├── utils/          # Utilities (Redis client)
│   ├── config/         # Configuration
│   └── app.js          # Main application
├── tests/              # Test files
├── .env.example        # Environment template
├── docker-compose.yml  # Docker composition
├── Dockerfile          # Docker configuration
├── Dockerfile.prod     # Production Dockerfile
├── docker-compose.prod.yml # Production compose
├── mongo-init.js       # MongoDB initialization
├── package.json        # Dependencies and scripts
└── README.md           # This file
🚀 Usage Examples
1. Create User
bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
2. Login and Get Token
bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
3. Create Task (use token from login)
bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Complete assignment",
    "description": "Finish the mini task tracker",
    "dueDate": "2025-11-10"
  }'
4. Get Tasks with Filtering
bash
curl -X GET "http://localhost:3000/api/tasks?status=pending&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
📝 Assignment Requirements Checklist
✅ User & Task Models with Mongoose

✅ REST API with all endpoints

✅ JWT Authentication

✅ Redis Caching with invalidation

✅ Comprehensive Testing (32/32 tests)

✅ 70%+ Test Coverage (70.85% achieved)

✅ Docker Containerization

✅ Task Filtering (bonus feature)

✅ Proper Error Handling

✅ Code Structure & Readability

🐛 Troubleshooting
Common Issues
Port already in use

bash
docker-compose down
docker-compose up --build
MongoDB connection issues

bash
docker-compose restart mongodb
Redis connection issues

bash
docker-compose restart redis
Health Checks
bash
# Check API health
curl http://localhost:3000/api/health

# Check MongoDB
docker-compose exec mongodb mongosh --eval "db.adminCommand('ping')"

# Check Redis
docker-compose exec redis redis-cli ping
📄 License
This project is licensed under the MIT License.

Built with ❤️ for the Mini Task Tracker Assignment

text

## 🎯 Key Highlights:

1. **Complete setup instructions** for both Docker and manual
2. **API documentation** with real curl examples
3. **Test results** showing 32/32 tests passing
4. **Coverage report** proving 70%+ coverage
5. **Project structure** matching your actual files
6. **Troubleshooting section** for common issues
7. **Assignment checklist** showing all requirements met

## 🚀 Ready to Use:

Copy this entire content into your `README.md` file and your project documentation will be complete and professional! 🎉
<img width="613" height="648" alt="Screenshot 2025-11-06 at 9 22 32 PM" src="https://github.com/user-attachments/assets/43a2c200-34e3-4f5e-8c14-16b0c8dddb6b" />
<img width="601" height="670" alt="Screenshot 2025-11-06 at 9 22 50 PM" src="https://github.com/user-attachments/assets/c27126f2-2c87-41f8-9d15-438f4032e559" />
<img width="637" height="646" alt="Screenshot 2025-11-06 at 9 21 59 PM" src="https://github.com/user-attachments/assets/7b9a1c5a-2372-4c12-a532-53ff6d1253a9" />
<img width="624" height="490" alt="Screenshot 2025-11-06 at 9 21 43 PM" src="https://github.com/user-attachments/assets/4d5851c3-bb98-4715-8e89-68301199d26c" />



