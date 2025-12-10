# Career Recommender API

Node.js + Express REST API for the Career Recommender System.

## Features

- ✅ JWT Authentication & Authorization
- ✅ Role-based Access Control (Student, Mentor, Placement Officer)
- ✅ Student Profile Management
- ✅ AI-powered Career Recommendations
- ✅ Mentor Session Booking
- ✅ Candidate Search (Placement Officers)
- ✅ Official Messaging System

## Installation

### 1. Install Dependencies
```bash
cd api
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env` and update the values:
```bash
cp .env.example .env
```

Edit `.env`:
```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=career_recommender
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
```

### 3. Setup Database
Run the database schema:
```bash
mysql -u root -p < ../database_schema.sql
```

### 4. Start Server
```bash
npm start
# or for development with auto-reload
npm run dev
```

Server runs on: `http://localhost:3000`

## API Endpoints

### Authentication
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|--------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |

### Student
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|--------------|
| POST | `/api/student/profile` | Create/Update profile | Yes (Student) |
| GET | `/api/student/profile/:id` | Get student profile | Yes |
| POST | `/api/student/request-recommendation` | Request AI recommendations | Yes (Student) |

### AI Engine
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|--------------|
| POST | `/api/ai/recommend` | Generate career recommendations | Yes |

### Mentor
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|--------------|
| POST | `/api/mentor/profile` | Create/Update mentor profile | Yes (Mentor) |
| POST | `/api/mentor/update` | Update mentor statistics | Yes (Mentor) |
| POST | `/api/mentor/session/create` | Create mentoring session | Yes (Mentor/Student) |
| POST | `/api/mentor/message/reply` | Reply to messages | Yes (Mentor) |

### Placement Officer
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|--------------|
| GET | `/api/placement/search` | Search candidates | Yes (Placement Officer) |
| POST | `/api/placement/message/send` | Send message to students | Yes (Placement Officer) |

### Messages
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|--------------|
| GET | `/api/messages/:id` | Get user messages | Yes |
| POST | `/api/messages/send` | Send message | Yes |

## Usage Examples

### Register User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "student"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Update Student Profile (Protected)
```bash
curl -X POST http://localhost:3000/api/student/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "college": "ABC University",
    "degree": "B.Tech",
    "branch": "Computer Science",
    "graduationYear": 2025,
    "cgpa": 8.5,
    "skills": ["Python", "JavaScript", "React"]
  }'
```

### Get AI Recommendations
```bash
curl -X POST http://localhost:3000/api/ai/recommend \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Search Candidates (Placement Officer)
```bash
curl -X GET "http://localhost:3000/api/placement/search?skills=Python&minCgpa=7.5" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## File Structure

```
api/
├── config/
│   └── database.js          # MySQL connection pool
├── middleware/
│   └── auth.js              # JWT authentication & role middleware
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── student.js           # Student routes
│   ├── ai.js                # AI recommendation engine
│   ├── mentor.js            # Mentor routes
│   ├── placement.js         # Placement officer routes
│   └── messages.js          # Messaging routes
├── .env.example             # Environment variables template
├── package.json             # Dependencies
└── server.js                # Main server file
```

## Technologies Used

- **Express.js** - Web framework
- **MySQL2** - Database driver
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment configuration

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Role-based access control
- Input validation
- SQL injection prevention (parameterized queries)

## Development

Install nodemon for auto-reload during development:
```bash
npm install -D nodemon
npm run dev
```
