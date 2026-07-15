import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Login from './pages/Login';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';

function ProtectedRoute({ children }) {
  const { currentUser } = useAuth();

  if (currentUser === undefined) {
    return <div>Loading...</div>; // Handling initial loading state in context, but just in case
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function RoleBasedRouting() {
  const { currentUser, userRole } = useAuth();
  
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Determine which dashboard to show based on the user's email or role.
  // We mock the teacher check using a specific email since there's no backend admin setup.
  if (currentUser.email === 'akashdeepsir@example.com' || userRole === 'teacher') {
    return <TeacherDashboard />;
  }
  
  return <StudentDashboard />;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <RoleBasedRouting />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
