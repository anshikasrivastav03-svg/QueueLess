import { useState } from 'react';

function BookAppointment({ onBook }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    date: ''
  });

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setBooking(null);

    const result = await onBook(formData);

    setLoading(false);

    if (result?.success) {
      setBooking(result.appointment);

      setFormData({
        name: '',
        email: '',
        date: ''
      });
    }
  };

  return (
    <section className="page-section">
      <div className="page-heading">
        <span>BOOK ONLINE</span>
        <h1>Book Your Appointment</h1>
        <p>Fill in your details and choose your preferred date.</p>
      </div>

      <div className="booking-form">
        <div className="form-icon">📅</div>
        <h2>Appointment Details</h2>

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>

          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <label>Email Address</label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Appointment Date</label>

          <input
            type="date"
            name="date"
            min={new Date().toLocaleDateString('en-CA')}
            value={formData.date}
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            className="submit-button"
            disabled={loading}
          >
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>

        {booking && (
          <div className="booking-success">
            <div className="success-icon">✓</div>

            <h2>Booking Successful!</h2>

            <p>Your appointment has been booked successfully.</p>

            <div className="booking-reference">
              <span>Your Booking ID</span>

              <strong>{booking.bookingId}</strong>
            </div>

            <p className="booking-save-note">
              Save this Booking ID. You will need it to track your appointment.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default BookAppointment;