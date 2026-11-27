
import { useState } from 'react';
import Sidebar from '../components/Sidebar';

function getDateKey(date) {
  const d = new Date(date);

  if (Number.isNaN(d.getTime())) return '';

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function AdminDashboard({
  appointments,
  onDelete,
  onStatusChange,
  onLogout
}) {
  const [currentMonth, setCurrentMonth] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  const [selectedDate, setSelectedDate] = useState(
    getDateKey(new Date())
  );

  const pending = appointments.filter(
    (item) => (item.status || 'Pending') === 'Pending'
  ).length;

  const confirmed = appointments.filter(
    (item) => item.status === 'Confirmed'
  ).length;

  const cancelled = appointments.filter(
    (item) => item.status === 'Cancelled'
  ).length;

  const total = appointments.length;

  const statusData = [
    { label: 'Pending', count: pending, color: '#f59e0b' },
    { label: 'Confirmed', count: confirmed, color: '#16a34a' },
    { label: 'Cancelled', count: cancelled, color: '#ef4444' }
  ];

  // Existing date analytics
  const dateCounts = {};

  appointments.forEach((item) => {
    const date = new Date(item.date);

    if (!Number.isNaN(date.getTime())) {
      const label = date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short'
      });

      dateCounts[label] = (dateCounts[label] || 0) + 1;
    }
  });

  const dateData = Object.entries(dateCounts).slice(-7);

  const maxDateCount = Math.max(
    1,
    ...dateData.map((item) => item[1])
  );

  // Calendar calculations
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Convert Sunday-first to Monday-first
  const startingDay = (firstDay + 6) % 7;

  const calendarDays = [
    ...Array(startingDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
  ];

  const todayKey = getDateKey(new Date());

  // Group appointments by date
  const appointmentsByDate = {};

  appointments.forEach((item) => {
    const key = getDateKey(item.date);

    if (key) {
      if (!appointmentsByDate[key]) {
        appointmentsByDate[key] = [];
      }

      appointmentsByDate[key].push(item);
    }
  });

  const selectedAppointments =
    appointmentsByDate[selectedDate] || [];

  const selectedDateLabel = selectedDate
    ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
        'en-IN',
        {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }
      )
    : '';

  const changeMonth = (direction) => {
    setCurrentMonth(
      new Date(year, month + direction, 1)
    );
  };

  return (
    <div className="admin-layout">
      <Sidebar />

      <section className="admin-content">

        {/* Dashboard Heading */}
        <div className="admin-heading">
          <span>OVERVIEW</span>
          <h1>Admin Dashboard</h1>
          <p>Welcome to your QueueLess management dashboard.</p>

          <button
            className="admin-logout-button"
            onClick={onLogout}
          >
            Logout
          </button>
        </div>

        {/* Statistics */}
        <div className="stats-grid">

          <div className="stat-card">
            <span>Total Appointments</span>
            <h2>{total}</h2>
            <div>📋 All bookings</div>
          </div>

          <div className="stat-card">
            <span>Pending</span>
            <h2>{pending}</h2>
            <div>⏳ Awaiting confirmation</div>
          </div>

          <div className="stat-card">
            <span>Confirmed</span>
            <h2>{confirmed}</h2>
            <div>✅ Approved bookings</div>
          </div>

          <div className="stat-card">
            <span>Cancelled</span>
            <h2>{cancelled}</h2>
            <div>❌ Cancelled bookings</div>
          </div>

        </div>

        {/* Existing Analytics */}
        <div className="analytics-grid">

          <div className="analytics-card">
            <h2>Appointment Status</h2>
            <p>Overview of all booking statuses</p>

            {statusData.map((item) => {
              const percentage = total
                ? (item.count / total) * 100
                : 0;

              return (
                <div className="chart-item" key={item.label}>
                  <div className="chart-label">
                    <span>{item.label}</span>
                    <strong>{item.count}</strong>
                  </div>

                  <div className="chart-track">
                    <div
                      className="chart-fill"
                      style={{
                        width: `${percentage}%`,
                        background: item.color
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="analytics-card">
            <h2>Appointments by Date</h2>
            <p>Booking distribution by appointment date</p>

            {dateData.length === 0 ? (
              <div className="chart-empty">
                No appointment data available.
              </div>
            ) : (
              <div className="date-chart">
                {dateData.map(([date, count]) => (
                  <div className="date-chart-item" key={date}>
                    <span>{date}</span>

                    <div className="date-chart-track">
                      <div
                        className="date-chart-fill"
                        style={{
                          width: `${(count / maxDateCount) * 100}%`
                        }}
                      />
                    </div>

                    <strong>{count}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* NEW CALENDAR */}
        <div className="calendar-section">

          <div className="calendar-heading">
            <div>
              <span>BOOKING SCHEDULE</span>
              <h2>Appointment Calendar</h2>
              <p>View and manage appointments by date.</p>
            </div>

            <button
              className="calendar-today-button"
              onClick={() => {
                const today = new Date();

                setCurrentMonth(
                  new Date(
                    today.getFullYear(),
                    today.getMonth(),
                    1
                  )
                );

                setSelectedDate(getDateKey(today));
              }}
            >
              Today
            </button>
          </div>

          <div className="calendar-card">

            <div className="calendar-navigation">
              <button
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
              >
                ←
              </button>

              <h3>
                {currentMonth.toLocaleDateString('en-IN', {
                  month: 'long',
                  year: 'numeric'
                })}
              </h3>

              <button
                onClick={() => changeMonth(1)}
                aria-label="Next month"
              >
                →
              </button>
            </div>

            <div className="calendar-grid">

              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(
                (day) => (
                  <div className="calendar-weekday" key={day}>
                    {day}
                  </div>
                )
              )}

              {calendarDays.map((day, index) => {
                if (!day) {
                  return (
                    <div
                      className="calendar-empty-day"
                      key={`empty-${index}`}
                    />
                  );
                }

                const dateKey = getDateKey(
                  new Date(year, month, day)
                );

                const dayAppointments =
                  appointmentsByDate[dateKey] || [];

                const isToday = dateKey === todayKey;
                const isSelected = dateKey === selectedDate;

                const hasPending = dayAppointments.some(
                  (item) => (item.status || 'Pending') === 'Pending'
                );

                const hasConfirmed = dayAppointments.some(
                  (item) => item.status === 'Confirmed'
                );

                const hasCancelled = dayAppointments.some(
                  (item) => item.status === 'Cancelled'
                );

                return (
                  <button
                    key={dateKey}
                    className={`calendar-day
                      ${isToday ? 'is-today' : ''}
                      ${isSelected ? 'is-selected' : ''}
                      ${dayAppointments.length ? 'has-appointments' : ''}
                    `}
                    onClick={() => setSelectedDate(dateKey)}
                  >
                    <span className="calendar-day-number">
                      {day}
                    </span>

                    {dayAppointments.length > 0 && (
                      <>
                        <span className="calendar-count">
                          {dayAppointments.length}
                        </span>

                        <div className="calendar-dots">
                          {hasPending && (
                            <i className="dot-pending" />
                          )}

                          {hasConfirmed && (
                            <i className="dot-confirmed" />
                          )}

                          {hasCancelled && (
                            <i className="dot-cancelled" />
                          )}
                        </div>
                      </>
                    )}
                  </button>
                );
              })}

            </div>

            <div className="calendar-legend">
              <span>
                <i className="dot-pending" /> Pending
              </span>

              <span>
                <i className="dot-confirmed" /> Confirmed
              </span>

              <span>
                <i className="dot-cancelled" /> Cancelled
              </span>
            </div>

          </div>

          {/* Selected Date Appointments */}
          <div className="selected-date-section">

            <div className="selected-date-heading">
              <div>
                <span>SELECTED DATE</span>
                <h3>{selectedDateLabel}</h3>
              </div>

              <span className="selected-date-count">
                {selectedAppointments.length} Appointments
              </span>
            </div>

            {selectedAppointments.length === 0 ? (
              <div className="calendar-no-appointments">
                <div>📅</div>
                <h3>No appointments on this date</h3>
                <p>Select another date to view its bookings.</p>
              </div>
            ) : (
              <div className="calendar-appointments-list">
                {selectedAppointments.map((appointment) => (
                  <div
                    className="calendar-appointment"
                    key={appointment._id}
                  >
                    <div className="calendar-appointment-info">
                      <h4>{appointment.name}</h4>
                      <p>{appointment.email}</p>
                      <small>
                        {appointment.bookingId || 'Existing booking'}
                      </small>
                    </div>

                    <span
                      className={`calendar-status status-${(
                        appointment.status || 'Pending'
                      ).toLowerCase()}`}
                    >
                      {appointment.status || 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            )}

          </div>

        </div>

        {/* Existing Appointment Management */}
        <div className="admin-table-section">

          <div className="table-heading">
            <div>
              <h2>Appointment Management</h2>
              <p>Manage and monitor all bookings.</p>
            </div>

            <span>{total} Records</span>
          </div>

          {appointments.length === 0 ? (
            <p>No appointments available.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((appointment) => (
                    <tr key={appointment._id}>
                      <td>{appointment.name}</td>

                      <td>{appointment.email}</td>

                      <td>
                        {new Date(
                          appointment.date
                        ).toLocaleDateString('en-IN')}
                      </td>

                      <td>
                        <select
                          value={appointment.status || 'Pending'}
                          onChange={(e) =>
                            onStatusChange(
                              appointment,
                              e.target.value
                            )
                          }
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>

                      <td>
                        <button
                          className="delete-button"
                          onClick={() =>
                            onDelete(appointment._id)
                          }
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>

      </section>
    </div>
  );
}

export default AdminDashboard;
