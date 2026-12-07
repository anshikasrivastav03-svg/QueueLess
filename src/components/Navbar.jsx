
import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';

function Navbar({ user, onUserLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async () => {
    await onUserLogout();
    closeMenu();
    navigate('/');
  };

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

        {user ? (
          <>
            <NavLink to="/my-account" onClick={closeMenu}>
              My Account
            </NavLink>

            <button
              type="button"
              className="nav-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/register" onClick={closeMenu}>
              Register
            </NavLink>

            <NavLink to="/user/login" onClick={closeMenu}>
              Login
            </NavLink>
          </>
        )}

        <NavLink to="/admin" onClick={closeMenu}>
          Admin
        </NavLink>

        <NavLink to="/about" onClick={closeMenu}>
          About
        </NavLink>
      </div>

      <Link to="/book" className="nav-button" onClick={closeMenu}>
        Get Started
      </Link>
    </nav>
  );
}

export default Navbar;
