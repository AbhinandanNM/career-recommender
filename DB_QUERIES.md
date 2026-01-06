# Database Queries and Tables Analysis

## 📊 Summary
- **Total Tables Used:** 11
- **Total Distinct Queries:** ~25

## 🗃️ Tables List
1. `users`
2. `student_profiles`
3. `mentor_profiles`
4. `placement_officers`
5. `job_roles`
6. `recommendations`
7. `mentor_sessions`
8. `official_messages`
9. `companies`
10. `student_applications`
11. `mentor_reviews`

---

## 🔍 SQL Queries Used in Project

### 1. Authentication (`routes/auth.js`)
- **Register User:**
  ```sql
  INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)
  ```
- **Create Role Profile (Student):**
  ```sql
  INSERT INTO student_profiles (user_id, first_name, last_name) VALUES (?, ?, ?)
  ```
- **Create Role Profile (Mentor):**
  ```sql
  INSERT INTO mentor_profiles (user_id) VALUES (?)
  ```
- **Create Role Profile (Placement):**
  ```sql
  INSERT INTO placement_officers (user_id) VALUES (?)
  ```
- **Login (Find User):**
  ```sql
  SELECT * FROM users WHERE email = ?
  ```

### 2. Student Module (`routes/student.js`)
- **Get Profile:**
  ```sql
  SELECT sp.*, u.name, u.email 
  FROM student_profiles sp
  JOIN users u ON sp.user_id = u.id
  WHERE sp.user_id = ?
  ```
- **Update Profile:**
  ```sql
  UPDATE student_profiles SET 
      first_name = ?, last_name = ?, phone = ?, college = ?, 
      degree = ?, branch = ?, graduation_year = ?, current_semester = ?, 
      cgpa = ?, skills = ?, interests = ?, internships = ?, projects = ?,
      resume_url = ?, linkedin_url = ?, github_url = ?
  WHERE user_id = ?
  ```

### 3. AI Engine (`services/aiEngine.js` & `routes/ai.js`)
- **Fetch All Job Roles:**
  ```sql
  SELECT * FROM job_roles
  ```
- **Save Recommendation:**
  ```sql
  INSERT INTO recommendations 
  (user_id, recommended_role_id, match_score, roadmap, skills_matched, skills_required) 
  VALUES (?, ?, ?, ?, ?, ?)
  ```
- **Get Recent Recommendations:**
  ```sql
  SELECT r.*, jr.role_name, jr.description 
  FROM recommendations r
  JOIN job_roles jr ON r.recommended_role_id = jr.id
  WHERE r.user_id = ? 
  ORDER BY r.generated_at DESC LIMIT 5
  ```

### 4. Mentor Module (`routes/mentor.js`)
- **Update Profile:**
  ```sql
  UPDATE mentor_profiles SET 
      title = ?, bio = ?, experience_years = ?, qualifications = ?, 
      certifications = ?, expertise_areas = ?, company = ?, position = ?,
      pricing_single_session = ?, pricing_monthly = ?, pricing_package = ?,
      availability = ?
  WHERE user_id = ?
  ```
- **Update Stats:**
  ```sql
  UPDATE mentor_profiles SET 
      followers = ?, reputation_score = ?, students_mentored = ?, 
      sessions_completed = ?, success_rate = ?
  WHERE user_id = ?
  ```
- **Create Session:**
  ```sql
  INSERT INTO mentor_sessions 
  (mentor_id, student_id, session_type, session_date, duration_minutes, price, status) 
  VALUES (?, ?, ?, ?, ?, ?, 'scheduled')
  ```

### 5. Placement Module (`routes/placement.js`)
- **Search Candidates:**
  ```sql
  SELECT sp.*, u.name, u.email 
  FROM student_profiles sp
  JOIN users u ON sp.user_id = u.id
  WHERE 1=1 
  AND (skills LIKE ? OR interests LIKE ?)
  AND degree LIKE ?
  AND graduation_year = ?
  AND cgpa >= ?
  ```

### 6. Messaging (`routes/messages.js`)
- **Get Conversations:**
  ```sql
  SELECT m.*, 
      s.name as sender_name, s.role as sender_role,
      r.name as receiver_name, r.role as receiver_role
  FROM official_messages m
  JOIN users s ON m.sender_id = s.id
  JOIN users r ON m.receiver_id = r.id
  WHERE m.sender_id = ? OR m.receiver_id = ?
  ORDER BY m.timestamp DESC
  ```
- **Send Message:**
  ```sql
  INSERT INTO official_messages 
  (sender_id, receiver_id, content, message_type, parent_message_id) 
  VALUES (?, ?, ?, ?, ?)
  ```
