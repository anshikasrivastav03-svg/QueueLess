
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

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const API_URL = `${API_BASE_URL}/api/appointments`;
const AUTH_URL = `${API_BASE_URL}/api/auth`;

function AppContent() {
  const [appointments, setAppointments] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);

  // Fetch appointments for authenticated admin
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

  // Check existing admin session
  useEffect(() => {
    const checkAdminSession = async () => {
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
        console.error('Session check failed:', error);
        setIsAdmin(false);
      } finally {
        setAuthChecking(false);
      }
    };

    checkAdminSession();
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
      console.error('Login error:', error);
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
      console.error('Logout error:', error);

    } finally {
      setIsAdmin(false);
      setAppointments([]);
    }
  };

  // Public appointment booking
  const handleBooking = async (formData) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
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
      <Navbar />

      <main>
        <Routes>
          <Route
            path="/"
            element={<Home appointments={[]} />}
          />

          <Route
            path="/book"
            element={<BookAppointment onBook={handleBooking} />}
          />

          <Route
            path="/appointments"
            element={<MyAppointments />}
          />

          <Route
            path="/about"
            element={<About />}
          />

          <Route
            path="/admin/login"
            element={
              authChecking ? (
                <p className="auth-loading">
                  Checking session...
                </p>
              ) : isAdmin ? (
                <Navigate to="/admin" replace />
              ) : (
                <AdminLogin onLogin={handleLogin} />
              )
            }
          />

          <Route
            path="/admin"
            element={
              authChecking ? (
                <p className="auth-loading">
                  Checking admin session...
                </p>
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
