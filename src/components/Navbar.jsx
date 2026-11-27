import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <Link to="/" className="logo" onClick={closeMenu}>
        Queue<span>Less</span>
      </Link>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
      >
        {menuOpen ? '✕' : '☰'}
      </button>

      <div className={`nav-links ${menuOpen ? 'is-open' : ''}`}>
        <NavLink to="/" end onClick={closeMenu}>
          Home
        </NavLink>

        <NavLink to="/book" onClick={closeMenu}>
          Book Appointment
        </NavLink>

        <NavLink to="/appointments" onClick={closeMenu}>
          My Appointments
        </NavLink>

        <NavLink to="/admin" onClick={closeMenu}>
          Admin
        </NavLink>

        <NavLink to="/about" onClick={closeMenu}>
          About
        </NavLink>
      </div>

      <Link to="/book" className="nav-button">
        Get Started
      </Link>
    </nav>
  );
}

export default Navbar;