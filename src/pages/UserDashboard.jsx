
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function UserDashboard({ user, onLogout }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const fetchMyAppointments = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/appointments/my`,
        { credentials: 'include' }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to load appointments.');
      }

      setAppointments(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyAppointments();
  }, []);

  const stats = useMemo(() => ({
    total: appointments.length,
    pending: appointments.filter(
      (item) => item.status?.toLowerCase() === 'pending'
    ).length,
    confirmed: appointments.filter(
      (item) => item.status?.toLowerCase() === 'confirmed'
    ).length,
    cancelled: appointments.filter(
      (item) => item.status?.toLowerCase() === 'cancelled'
    ).length
  }), [appointments]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const matchesFilter =
        activeFilter === 'All' ||
        appointment.status?.toLowerCase() === activeFilter.toLowerCase();

      const searchText = search.toLowerCase();

      const matchesSearch =
        (appointment.bookingId || '').toLowerCase().includes(searchText) ||
        (appointment.email || '').toLowerCase().includes(searchText) ||
        (appointment.name || '').toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [appointments, activeFilter, search]);

  const formatDate = (date) => {
    if (!date) return 'Not available';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Not available';
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <section className="page-section user-dashboard">

      {/* Dashboard heading */}
      <div className="user-dashboard-welcome">
        <div>
          <span className="user-eyebrow">CUSTOMER PORTAL</span>
          <h1>Welcome back, {user?.name || 'Customer'}!</h1>
          <p>Here's an overview of your appointments and bookings.</p>
        </div>

        <Link to="/book" className="user-primary-btn">
          + Book Appointment
        </Link>
      </div>

      {/* Statistics */}
      <div className="user-stats-grid">

        <div className="user-stat-card">
          <div className="user-stat-icon total-icon">▦</div>
          <div>
            <span>Total Appointments</span>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon pending-icon">◷</div>
          <div>
            <span>Pending</span>
            <h2>{stats.pending}</h2>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon confirmed-icon">✓</div>
          <div>
            <span>Confirmed</span>
            <h2>{stats.confirmed}</h2>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon cancelled-icon">×</div>
          <div>
            <span>Cancelled</span>
            <h2>{stats.cancelled}</h2>
          </div>
        </div>

      </div>

      {/* Appointments section */}
      <div className="user-appointments-panel">

        <div className="user-panel-heading">
          <div>
            <h2>My Appointments</h2>
            <p>View and track all your appointment bookings.</p>
          </div>

          <button
            type="button"
            className="user-refresh-btn"
            onClick={fetchMyAppointments}
            disabled={loading}
          >
            ↻ {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {/* Search */}
        <div className="user-appointment-tools">
          <input
            type="search"
            placeholder="Search by booking ID, name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search appointments"
          />
        </div>

        {/* Filters */}
        <div className="user-filter-tabs">
          {['All', 'Pending', 'Confirmed', 'Cancelled'].map((filter) => (
            <button
              key={filter}
              type="button"
              className={activeFilter === filter ? 'active' : ''}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
              {filter === 'All' ? ` (${stats.total})` :
                ` (${stats[filter.toLowerCase()]})`}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="user-dashboard-state">
            <p>Loading your appointments...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="user-dashboard-state user-error-state">
            <p>{error}</p>
            <button onClick={fetchMyAppointments} type="button">
              Try Again
            </button>
          </div>
        )}

        {/* Appointment cards */}
        {!loading && !error && filteredAppointments.length > 0 && (
          <div className="user-appointment-list">

            {filteredAppointments.map((appointment) => {
              const status = (appointment.status || 'Pending').toLowerCase();

              return (
                <article
                  className="user-appointment-card"
                  key={appointment._id}
                >
                  <div className="user-card-top">
                    <div>
                      <span className="user-booking-label">BOOKING ID</span>
                      <h3>{appointment.bookingId || 'Not available'}</h3>
                    </div>

                    <span className={`user-status-badge ${status}`}>
                      {appointment.status || 'Pending'}
                    </span>
                  </div>

                  <div className="user-card-details">
                    <div>
                      <span>Customer</span>
                      <strong>{appointment.name}</strong>
                    </div>

                    <div>
                      <span>Email Address</span>
                      <strong>{appointment.email}</strong>
                    </div>

                    <div>
                      <span>Appointment Date</span>
                      <strong>{formatDate(appointment.date)}</strong>
                    </div>
                  </div>
                </article>
              );
            })}

          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredAppointments.length === 0 && (
          <div className="user-dashboard-state">
            <h3>
              {appointments.length === 0
                ? 'No appointments yet'
                : 'No matching appointments'}
            </h3>

            <p>
              {appointments.length === 0
                ? 'Your bookings will appear here after you book an appointment.'
                : 'Try another search or select a different status filter.'}
            </p>

            {appointments.length === 0 && (
              <Link to="/book" className="user-primary-btn">
                Book Your First Appointment
              </Link>
            )}
          </div>
        )}

      </div>
<div className="user-account-panel">
  <div>
    <span className="user-eyebrow">ACCOUNT INFORMATION</span>
    <h2>{user?.name || 'Customer'}</h2>
    <p>{user?.email || 'Email not available'}</p>
  </div>
</div>

    </section>
  );
}

export default UserDashboard;
