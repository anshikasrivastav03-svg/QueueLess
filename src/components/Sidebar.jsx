import { NavLink, Link } from 'react-router-dom';

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h3>Queue<span>Less</span></h3>
        <p>ADMIN PANEL</p>
      </div>

      <div className="sidebar-menu">
        <NavLink to="/admin" end>
          <span>▦</span> Dashboard
        </NavLink>

        <NavLink to="/appointments">
          <span>▣</span> Appointments
        </NavLink>

        <Link to="/">
          <span>↗</span> Visit Website
        </Link>
      </div>

      <div className="sidebar-footer">
        <p>QueueLess Admin</p>
        <small>Manage your appointments</small>
      </div>
    </aside>
  );
}

export default Sidebar;