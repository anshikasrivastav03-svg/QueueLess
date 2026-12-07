
import './App.css';

import { useEffect, useState } from 'react';

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import BookAppointment from './pages/BookAppointment';
import MyAppointments from './pages/MyAppointments';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import About from './pages/About';
import Register from './pages/Register';
import UserLogin from './pages/UserLogin';
import UserDashboard from './pages/UserDashboard';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const API_URL = `${API_BASE_URL}/api/appointments`;
const AUTH_URL = `${API_BASE_URL}/api/auth`;

function AppContent() {
  const [appointments, setAppointments] = useState([]);

  // Admin authentication
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);

  // Customer authentication
  const [user, setUser] = useState(null);
  const [userAuthChecking, setUserAuthChecking] = useState(true);

  // Fetch appointments for admin
  const fetchAppointments = async () => {
    try {
      const response = await fetch(API_URL, {
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Unable to fetch appointments');
      }

      const data = await response.json();
      setAppointments(data);

    } catch (error) {
      console.error(error);
    }
  };

  // Check existing admin and customer sessions
  useEffect(() => {
    const checkSessions = async () => {
      // Check admin session
      try {
        const response = await fetch(`${AUTH_URL}/me`, {
          credentials: 'include'
        });

        if (response.ok) {
          setIsAdmin(true);
          await fetchAppointments();
        } else {
          setIsAdmin(false);
          setAppointments([]);
        }
      } catch (error) {
        console.error('Admin session check failed:', error);
        setIsAdmin(false);
      } finally {
        setAuthChecking(false);
      }

      // Check customer session
      try {
        const response = await fetch(`${AUTH_URL}/user/me`, {
          credentials: 'include'
        });

        if (response.ok) {
          const result = await response.json();
          setUser(result.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Customer session check failed:', error);
        setUser(null);
      } finally {
        setUserAuthChecking(false);
      }
    };

    checkSessions();
  }, []);

  // Admin login
  const handleLogin = async (credentials) => {
    try {
      const response = await fetch(`${AUTH_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(credentials)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Login failed');
      }

      setIsAdmin(true);
      await fetchAppointments();

      return true;

    } catch (error) {
      console.error('Admin login error:', error);
      return false;
    }
  };

  // Admin logout
  const handleLogout = async () => {
    try {
      await fetch(`${AUTH_URL}/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Admin logout error:', error);
    } finally {
      setIsAdmin(false);
      setAppointments([]);
    }
  };

  // CUSTOMER REGISTRATION
  const handleUserRegister = async (formData) => {
    try {
      const response = await fetch(`${AUTH_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Registration failed');
      }

      // Automatically log in the newly registered customer
      setUser(result.user);

      return true;

    } catch (error) {
      console.error('Customer registration error:', error);
      return error.message || 'Registration failed.';
    }
  };

  // Customer login
  const handleUserLogin = async (credentials) => {
    try {
      const response = await fetch(`${AUTH_URL}/user/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(credentials)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Customer login failed');
      }

      setUser(result.user);
      return true;

    } catch (error) {
      console.error('Customer login error:', error);
      return false;
    }
  };

  // Customer logout
  const handleUserLogout = async () => {
    try {
      await fetch(`${AUTH_URL}/user/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Customer logout error:', error);
    } finally {
      setUser(null);
    }
  };

  // Customer appointment booking
  const handleBooking = async (formData) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Booking failed');
      }

      if (isAdmin) {
        await fetchAppointments();
      }

      return {
        success: true,
        appointment: result.appointment
      };

    } catch (error) {
      console.error('Booking error:', error);
      alert(error.message);

      return {
        success: false
      };
    }
  };

  // Admin delete appointment
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this appointment?'
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Delete failed');
      }

      setAppointments((prev) =>
        prev.filter((item) => item._id !== id)
      );

      alert('Appointment deleted successfully!');

    } catch (error) {
      alert(error.message);
    }
  };

  // Admin update appointment
  const handleUpdate = async (id, formData) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Update failed');
      }

      setAppointments((prev) =>
        prev.map((item) =>
          item._id === id ? result.appointment : item
        )
      );

      alert('Appointment updated successfully!');

      return true;

    } catch (error) {
      alert(error.message);
      return false;
    }
  };

  // Admin status update
  const handleStatusChange = async (appointment, status) => {
    await handleUpdate(appointment._id, {
      name: appointment.name,
      email: appointment.email,
      date: appointment.date,
      status
    });
  };

  return (
    <div className="app">
      <Navbar
        user={user}
        onUserLogout={handleUserLogout}
      />

      <main>
        <Routes>
          <Route
            path="/"
            element={<Home appointments={[]} />}
          />

          {/* Protected Customer Booking */}
          <Route
            path="/book"
            element={
              userAuthChecking ? (
                <p className="auth-loading">Checking session...</p>
              ) : !user ? (
                <Navigate to="/register" replace />
              ) : (
                <BookAppointment onBook={handleBooking} />
              )
            }
          />

          {/* Public appointment tracking */}
          <Route
            path="/appointments"
            element={<MyAppointments />}
          />

          <Route
            path="/about"
            element={<About />}
          />

          {/* Customer Registration */}
          <Route
            path="/register"
            element={
              userAuthChecking ? (
                <p className="auth-loading">Checking session...</p>
              ) : user ? (
                <Navigate to="/book" replace />
              ) : (
                <Register onRegister={handleUserRegister} />
              )
            }
          />

          {/* Customer Login */}
          <Route
            path="/user/login"
            element={
              userAuthChecking ? (
                <p className="auth-loading">Checking session...</p>
              ) : user ? (
                <Navigate to="/my-account" replace />
              ) : (
                <UserLogin onLogin={handleUserLogin} />
              )
            }
          />

          {/* Customer Dashboard */}
          <Route
            path="/my-account"
            element={
              userAuthChecking ? (
                <p className="auth-loading">Checking session...</p>
              ) : !user ? (
                <Navigate to="/user/login" replace />
              ) : (
                <UserDashboard
                  user={user}
                  onLogout={handleUserLogout}
                />
              )
            }
          />

          {/* Admin Login */}
          <Route
            path="/admin/login"
            element={
              authChecking ? (
                <p className="auth-loading">Checking session...</p>
              ) : isAdmin ? (
                <Navigate to="/admin" replace />
              ) : (
                <AdminLogin onLogin={handleLogin} />
              )
            }
          />

          {/* Admin Dashboard */}
          <Route
            path="/admin"
            element={
              authChecking ? (
                <p className="auth-loading">Checking admin session...</p>
              ) : !isAdmin ? (
                <Navigate to="/admin/login" replace />
              ) : (
                <AdminDashboard
                  appointments={appointments}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                  onLogout={handleLogout}
                />
              )
            }
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
