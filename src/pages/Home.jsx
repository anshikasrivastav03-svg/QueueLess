
import { Link } from 'react-router-dom';

function Home({ appointments }) {
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">SMART APPOINTMENT MANAGEMENT</span>

          <h1>
            Skip The Wait.
            <br />
            <span>Book With Ease.</span>
          </h1>

          <p>
            QueueLess makes appointment booking simple.
            Book your slot, manage appointments and save
            valuable time.
          </p>

          <div className="hero-buttons">
            <Link to="/book" className="primary-button">
              Book Appointment
            </Link>

            <Link to="/about" className="secondary-button">
              Learn More
            </Link>
          </div>

          <div className="hero-stats">
            <div>
              <h3>{appointments.length}+</h3>
              <p>Appointments</p>
            </div>

            <div>
              <h3>24/7</h3>
              <p>Easy Access</p>
            </div>

            <div>
              <h3>100%</h3>
              <p>Digital Booking</p>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-icon">📅</div>
          <h2>Your Time Matters</h2>
          <p>Manage appointments without the waiting.</p>
          <div className="visual-check">✓ Booking made simple</div>
          <div className="visual-check">✓ Easy appointment tracking</div>
          <div className="visual-check">✓ Digital management</div>
        </div>
      </section>

      <section className="features">
        <div className="section-heading">
          <span>OUR FEATURES</span>
          <h2>Everything You Need</h2>
          <p>Simple tools to make appointment management easier.</p>
        </div>

        <div className="feature-container">
          <div className="feature-card">
            <div className="feature-icon">📅</div>
            <h3>Easy Booking</h3>
            <p>Book appointments quickly using a simple online form.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📋</div>
            <h3>Manage Appointments</h3>
            <p>View, search, edit and delete your appointment records.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Live Status</h3>
            <p>Track whether an appointment is pending, confirmed or cancelled.</p>
          </div>
        </div>
      </section>

      <section className="home-cta">
        <h2>Ready to save your time?</h2>
        <p>Start managing your appointments with QueueLess.</p>
        <Link to="/book" className="primary-button">
          Book Your Slot
        </Link>
      </section>
    </>
  );
}

export default Home;
