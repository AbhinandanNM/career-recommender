# Career Recommender System - Setup & Troubleshooting Guide

## 1. Step-by-Step Setup Guide

### Step 1: Install Prerequisites
1. **Node.js**: Download and install from [nodejs.org](https://nodejs.org/).
2. **XAMPP**: Download and install from [apachefriends.org](https://www.apachefriends.org/).

### Step 2: Database Setup
1. Open XAMPP Control Panel and Start **Apache** and **MySQL**.
2. Open browser and go to `http://localhost/phpmyadmin`.
3. Click **New** in the sidebar.
4. Database name: `career_recommender` -> Click **Create**.
5. Click **Import** tab.
6. Choose File: `database_schema.sql` (from the project folder).
7. Click **Import** at the bottom.

### Step 3: Backend Configuration
1. Navigate to the `api` folder:
   ```bash
   cd api
   ```
2. Create/Edit `.env` file:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=career_recommender
   JWT_SECRET=career_recommender_secret_key_2024_change_in_production
   JWT_EXPIRE=7d
   NODE_ENV=development
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   node server.js
   ```
   *Success Message:* `🚀 Career Recommender API Server running on port 5000`

### Step 4: Frontend Access
1. Open `index.html` in your browser (Chrome/Edge/Firefox).
2. No specific server needed for HTML, but using "Live Server" extension in VS Code is recommended.

## 2. Testing Modules

### Student Module
1. **Register**: Go to `register.html`, select "Student", fill details.
2. **Profile**: You will be redirected to `student-profile.html`. Fill ALL fields.
3. **Dashboard**: See your stats and "Loading recommendations...".
4. **AI Results**: Click "Generate Recommendations". Verify you see job roles, match scores, and roadmap.

### Mentor Module
1. **Register**: New account, select "Mentor".
2. **Profile**: Fill professional details and **Pricing**.
3. **Pricing**: Verify you can set session rates.

### Placement Module
1. **Register**: New account, select "Placement Officer".
2. **Search**: Go to `placement-search.html`.
3. **Filter**: Enter "Python" or "B.Tech" to find the student you created.

### Messaging
1. Go to `messaging.html`.
2. You should see conversations if you sent messages from Placement/Mentor pages.

## 3. Troubleshooting Guide

### Database Errors
- **Error**: `ER_BAD_DB_ERROR: Unknown database 'career_recommender'`
  - **Fix**: Go to phpMyAdmin and ensure you created the database with the EXACT name `career_recommender`.
- **Error**: `ECONNREFUSED`
  - **Fix**: Ensure MySQL is running in XAMPP. Port should be 3306.

### Authentication Errors
- **Error**: `401 Unauthorized` or `Invalid Token`
  - **Fix**: Your session expired. Click "Logout" and Login again.
- **Error**: `JWT Expired`
  - **Fix**: Login again to get a fresh token.

### API/Fetch Errors
- **Error**: `Failed to fetch` or `Network Error`
  - **Fix**: Ensure Node.js server is running (`node server.js`).
  - **Fix**: Ensure frontend is calling `http://localhost:5000`.
- **Error**: `CORS policy`
  - **Fix**: The backend `server.js` has `app.use(cors())`. Ensure you installed cors: `npm install cors`.

### Form Data Mismatch
- **Issue**: Data not saving.
- **Fix**: Check browser console (F12).
- **Fix**: Ensure you filled ALL required fields marked with `*`.
- **Fix**: For arrays (skills), ensure you added at least one item.

### "Loading..." Stuck
- **Fix**: Check console for errors.
- **Fix**: Ensure you have completed your profile. The system needs profile data to generate recommendations.

## 4. Verification
- **Backend Routes**: All routes in `server.js` match the frontend calls.
- **Database**: Schema matches the fields sent by frontend.
- **Zero Errors**: All `try-catch` blocks in frontend handle errors gracefully.
