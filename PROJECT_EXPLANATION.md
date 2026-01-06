# 🎓 Career Recommendation System - The Ultimate Guide

Welcome to your **Career Recommendation System**! Think of this project as a **smart digital career counselor** that lives on the web. It helps students find their perfect job role, connects them with mentors, and helps placement officers find the right candidates.

Here is an ultra-detailed, simple explanation of how everything works, from the moment you open the page to when data is saved in the database.

---

## 🏗️ The Architecture (The 3 Pillars)

Imagine a restaurant:
1.  **Frontend (The Menu & Waiter)**: This is what you see and touch. It takes your order.
    *   *Tech:* HTML, CSS, JavaScript.
2.  **Backend (The Kitchen)**: This is where the work happens. It processes your order.
    *   *Tech:* Node.js, Express.
3.  **Database (The Pantry)**: This is where ingredients (data) are stored.
    *   *Tech:* MySQL / MariaDB.

---

## 🔄 Detailed User Flows (What actually happens?)

### 1. Registration & Login (The "Bouncer")
**Goal:** Securely identify who is using the system.

*   **Step 1:** You enter your name, email, and password on `register.html`.
*   **Step 2:** You click "Register". The **Frontend** bundles this data and sends a `POST` request to the **Backend**.
*   **Step 3:** The **Backend** receives the password. It doesn't save it directly (that's unsafe!). It "hashes" it (turns `password123` into `dh837dh3...`) so no one can read it.
*   **Step 4:** The **Backend** saves the user to the **Database** (`users` table).
*   **Step 5:** When you **Login**, the backend checks if your password matches. If yes, it gives you a **JWT Token**.
    *   *Analogy:* Think of the **Token** like a **VIP Wristband**. You show it at the door (every page load), and the system knows you are logged in without asking for your password again.
    *   This token is saved in your browser's **Local Storage**.

### 2. The Student Profile (The "Resume")
**Goal:** Gather data to make smart recommendations.

*   **Step 1:** You go to `student-profile.html`.
*   **Step 2:** You fill in your Degree (B.Tech), CGPA (8.5), and Skills (Python, Java).
*   **Step 3:** You click "Save".
*   **Step 4:** The **Frontend** sends this data to the **Backend**.
*   **Step 5:** The **Backend** updates the `student_profiles` table in the **Database**.
    *   *Note:* Lists like "Python, Java" are stored as text or JSON so the AI can read them later.

### 3. The AI Engine (The "Brain") 🧠
**Goal:** Match the student to the best job.

*   **Step 1:** You click "Generate Recommendations" on the Dashboard.
*   **Step 2:** The **Backend** (`aiEngine.js`) wakes up. It does three things:
    *   **Fetch:** It gets your profile (Skills: Python) and ALL Job Roles from the database (Data Analyst, Developer, etc.).
    *   **Match:** It compares your skills with the job requirements.
        *   *Logic:* If Job requires "Python" and you have "Python", you get points!
        *   *Logic:* If Job requires "B.Tech" and you have "B.Tech", more points!
    *   **Score:** It calculates a percentage (e.g., 85% Match).
*   **Step 3:** It generates a **Roadmap**.
    *   *Logic:* If you lack "SQL" for a Data Analyst role, the AI adds "Learn SQL" to your roadmap.
*   **Step 4:** The result is saved in the `recommendations` table and sent back to your screen (`ai-results.html`).

### 4. Mentorship (The "Guide")
**Goal:** Connect students with experts.

*   **Step 1:** A **Mentor** registers and sets their price (e.g., ₹500/session) on `mentor-profile.html`.
*   **Step 2:** A **Student** sees this mentor.
*   **Step 3:** When a session is booked, the system creates a record in the `mentor_sessions` table.
*   **Step 4:** Both users can now see this meeting in their dashboard.

### 5. Placement Search (The "Recruiter")
**Goal:** Find students for jobs.

*   **Step 1:** A **Placement Officer** logs in.
*   **Step 2:** They search for "Python" and "CGPA > 8.0".
*   **Step 3:** The **Backend** runs a smart SQL query:
    ```sql
    SELECT * FROM students WHERE skills LIKE '%Python%' AND cgpa >= 8.0
    ```
*   **Step 4:** The **Database** returns the list of matching students.
*   **Step 5:** The officer can send a message, which goes into the `official_messages` table.

---

## 🛠️ Under the Hood (Technical Terms Simplified)

*   **API (Application Programming Interface)**: The waiter. It takes requests from the frontend and brings data from the backend.
    *   *Example:* `GET /api/student/profile` means "Hey waiter, bring me my profile data!"
*   **JSON (JavaScript Object Notation)**: The language they speak.
    *   *Example:* `{"name": "John", "skill": "Java"}`. It's how data looks when flying across the internet.
*   **AJAX / Fetch**: The technology that lets the page update *without* reloading.
    *   *Example:* When you click "Save", the page doesn't blink white; it just says "Saved!". That's Fetch working in the background.

## 🚀 Why is this "Production Ready"?
1.  **Security**: Passwords are encrypted.
2.  **Scalability**: The database is structured (normalized) to handle thousands of users.
3.  **Modularity**: The code is split into files (`auth.js`, `student.js`, `ai.js`) so it's easy to manage.
4.  **Real Data**: No fake text. Everything comes from your database.

---

This system is a full-cycle web application: **Data In (Forms) → Processing (Node.js/AI) → Storage (SQL) → Data Out (Dashboard).**
