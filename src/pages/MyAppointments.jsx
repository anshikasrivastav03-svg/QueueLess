import { useState } from 'react';
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const API_URL = `${API_BASE_URL}/api/appointments`;

function MyAppointments() {
  const [bookingId, setBookingId] = useState('');
  const [email, setEmail] = useState('');

  const [appointment, setAppointment] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError('');
    setAppointment(null);

    try {
      const response = await fetch(
        `${API_URL}/track?bookingId=${encodeURIComponent(
          bookingId
        )}&email=${encodeURIComponent(email)}`,
        {
          method: 'GET'
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      setAppointment(result.appointment);

    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-section">
      <div className="page-heading">
        <span>YOUR BOOKINGS</span>
        <h1>My Appointments</h1>
        <p>Track your appointment using your Booking ID.</p>
      </div>

      <div className="tracking-container">
        <div className="tracking-icon">🔍</div>

        <h2>Find Your Appointment</h2>

        <p>Enter your Booking ID and registered email address.</p>

        <form onSubmit={handleTrack} className="tracking-form">
          <label>Booking ID</label>

          <input
            type="text"
            placeholder="Example: QL-A1B2C3D4E5F6"
            value={bookingId}
            onChange={(e) => setBookingId(e.target.value)}
            required
          />

          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Track Appointment'}
          </button>
        </form>

        {error && (
          <div className="tracking-error">
            {error}
          </div>
        )}

        {appointment && (
          <div className="tracking-result">
            <div className="tracking-result-heading">
              <span>APPOINTMENT FOUND</span>
              <h2>Your Booking Details</h2>
            </div>

            <div className="tracking-detail">
              <span>Booking ID</span>
              <strong>{appointment.bookingId}</strong>
            </div>

            <div className="tracking-detail">
              <span>Customer Name</span>
              <strong>{appointment.name}</strong>
            </div>

            <div className="tracking-detail">
              <span>Email Address</span>
              <strong>{appointment.email}</strong>
            </div>

            <div className="tracking-detail">
              <span>Appointment Date</span>
              <strong>
                {new Date(appointment.date).toLocaleDateString('en-IN')}
              </strong>
            </div>

            <div className="tracking-detail">
              <span>Booking Status</span>

              <strong className={`status-${appointment.status.toLowerCase()}`}>
                {appointment.status}
              </strong>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default MyAppointments;