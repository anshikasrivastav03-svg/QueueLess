import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function AdminLogin({ onLogin }) {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    const success = await onLogin({ email, password });

    setLoading(false);

    if (success) {
      navigate('/admin', { replace: true });
    } else {
      setError('Invalid email or password. Please try again.');
    }
  };

  return (
    <section className="admin-login-page">
      <div className="admin-login-card">
        <Link to="/" className="logo">
          Queue<span>Less</span>
        </Link>

        <div className="admin-login-heading">
          <span>SECURE ACCESS</span>
          <h1>Admin Login</h1>
          <p>Sign in to manage your QueueLess appointments.</p>
        </div>

        <form onSubmit={handleSubmit} className="admin-login-form">
          <label htmlFor="admin-email">Email Address</label>
          <input
            id="admin-email"
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />

          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            placeholder="Enter admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          {error && <p className="admin-login-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Login to Dashboard'}
          </button>
        </form>

        <Link to="/" className="back-home-link">
          ← Back to Home
        </Link>
      </div>
    </section>
  );
}

export default AdminLogin;