
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="footer">
      <div>
        <h2>Queue<span>Less</span></h2>
        <p>Smart appointments. Less waiting.</p>
      </div>

      <div className="footer-links">
        <Link to="/">Home</Link>
        <Link to="/book">Book Appointment</Link>
        <Link to="/about">About</Link>
      </div>

      <p className="copyright">
        © 2026 QueueLess. All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;
