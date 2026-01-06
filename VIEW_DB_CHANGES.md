
# Mongoose Migration

You have successfully migrated the backend to MongoDB using Mongoose.

## Steps Completed
1. [x] Installed `mongoose`.
2. [x] Replaced `mysql` connection with `mongoose` connection in `config/database.js`.
3. [x] Created Mongoose schemas in `api/models/`.
4. [x] Refactored ALL routes (`auth.js`, `student.js`, `mentor.js`, `placement.js`, `messages.js`, `ai.js`) to use Mongoose models.
5. [x] Refactored `aiEngine.js` service to use Mongoose querying.

## How to Run
1. Ensure MongoDB is running locally (`mongod`), OR set `MONGO_URI` in `.env`.
   - Default: `mongodb://localhost:27017/career_recommender`
2. Start the server:
   ```bash
   cd api
   npm install
   node server.js
   ```
3. Start the Frontend (Vite):
   ```bash
   cd frontend
   npm run dev
   ```

## Checking Data
The application now stores data in MongoDB. You may want to seed the `JobRoles` again because the existing SQL data is not automatically migrated. 
In a real migration, you would write a script to move data. For this project, you likely need to re-create users or use a seed script.

### Seed Script Suggestion
Create a `seed.js` to insert the job roles so AI works immediately.

```javascript
const mongoose = require('mongoose');
const JobRole = require('./api/models/JobRole');
const connectDB = require('./api/config/database');

const seedJobRoles = async () => {
    await connectDB();
    await JobRole.deleteMany();
    await JobRole.create([
        { role_name: 'Full Stack Developer', required_skills: ['React','Node.js','MongoDB'], ... },
        // ...
    ]);
    process.exit();
};
seedJobRoles();
```

## Environment
Ensure `.env` has:
```
MONGO_URI=mongodb://localhost:27017/career_recommender
JWT_SECRET=your_jwt_secret
PORT=5000
```
