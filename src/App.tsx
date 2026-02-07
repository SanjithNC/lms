import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import AdminDashboard from './pages/AdminDashboard';
import StudentPortal from './pages/StudentPortal';
import LoginPage from './pages/LoginPage';
import RoleSelectionPage from './pages/RoleSelectionPage';
import StudentLoginPage from './pages/StudentLoginPage';
import StudentRegistrationPage from './pages/StudentRegistrationPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NavBar } from './components/NavBar';
import StackRegisterPage from './pages/StackRegisterPage';
import BookSearchPage from './pages/BookSearchPage';

function RequireAuth({ children }: { children: React.ReactElement }) {
    const auth = useAuth();
    const location = useLocation();

    if (!auth.user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
}

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <NavBar />
                <Routes>
                    <Route path="/" element={<RoleSelectionPage />} />
                    <Route path="/student-login" element={<StudentLoginPage />} />
                    <Route path="/student-registration" element={<StudentRegistrationPage />} />
                    <Route path="/admin-login" element={<LoginPage />} />

                    <Route path="/student" element={<StudentPortal />} />
                    <Route path="/login" element={<Navigate to="/admin-login" replace />} />

                    {/* PROTECTED ROUTE */}
                    <Route path="/admin" element={
                        <RequireAuth>
                            <AdminDashboard />
                        </RequireAuth>
                    } />
                    <Route path="/admin/stack-register" element={
                        <RequireAuth>
                            <StackRegisterPage />
                        </RequireAuth>
                    } />
                    <Route path="/search" element={<BookSearchPage />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    )
}

export default App
