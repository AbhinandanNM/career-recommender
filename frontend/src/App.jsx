import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import StudentProfile from './pages/StudentProfile';
import AIResults from './pages/AIResults';
import MentorProfile from './pages/MentorProfile';
import MentorDashboard from './pages/MentorDashboard';
import MentorPricing from './pages/MentorPricing';
import Mentors from './pages/Mentors';
import Messaging from './pages/Messaging';
import PlacementSearch from './pages/PlacementSearch';
import PlacementDashboard from './pages/PlacementDashboard';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/student-profile" element={<PrivateRoute><StudentProfile /></PrivateRoute>} />
          <Route path="/ai-results" element={<PrivateRoute><AIResults /></PrivateRoute>} />
          <Route path="/mentor-dashboard" element={<PrivateRoute><MentorDashboard /></PrivateRoute>} />
          <Route path="/mentor-profile" element={<PrivateRoute><MentorProfile /></PrivateRoute>} />
          <Route path="/mentor-pricing" element={<PrivateRoute><MentorPricing /></PrivateRoute>} />
          <Route path="/mentors" element={<PrivateRoute><Mentors /></PrivateRoute>} />
          <Route path="/messages" element={<PrivateRoute><Messaging /></PrivateRoute>} />
          <Route path="/placement-dashboard" element={<PrivateRoute><PlacementDashboard /></PrivateRoute>} />
          <Route path="/placement-search" element={<PrivateRoute><PlacementSearch /></PrivateRoute>} />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
