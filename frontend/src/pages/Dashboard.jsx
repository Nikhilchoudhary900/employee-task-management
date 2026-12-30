
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FaTasks,
  FaClock,
  FaCheckCircle,
  FaUsers,
  FaSyncAlt,
  FaArrowRight,
  FaChartLine,
  FaBolt,
  FaUserFriends,
  FaClipboardList,
  FaChartBar,
} from 'react-icons/fa'
import api from '../api'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/dashboard')
      setStats(response.data)
    } catch (err) {
      setError('Could not load dashboard. Please check whether the backend is running.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const totalTasks = Number(stats?.totalTasks ?? 0)
  const pendingTasks = Number(stats?.pendingTasks ?? 0)
  const completedTasks = Number(stats?.completedTasks ?? 0)
  const totalEmployees = Number(stats?.totalEmployees ?? 0)

  const completionRate = totalTasks > 0
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0

  const cards = [
    { label: 'Total Tasks', value: totalTasks, icon: FaTasks, tone: 'blue' },
    { label: 'Pending Tasks', value: pendingTasks, icon: FaClock, tone: 'amber' },
    { label: 'Completed Tasks', value: completedTasks, icon: FaCheckCircle, tone: 'green' },
    { label: 'Total Employees', value: totalEmployees, icon: FaUsers, tone: 'teal' },
  ]

  return (
    <div className="dashboard-page">

      <div className="dashboard-intro">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Here's what's happening in your workspace today.</p>
        </div>

        <button
          className="btn btn-primary dashboard-refresh"
          onClick={loadDashboard}
          disabled={loading}
        >
          <FaSyncAlt /> Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
          <button className="dashboard-retry" onClick={loadDashboard}>
            Try Again
          </button>
        </div>
      )}

      {loading && (
        <div className="dashboard-loading">
          Loading your dashboard...
        </div>
      )}

      {!loading && !error && stats && (
        <>
          <div className="task-stats dashboard-stats">
            {cards.map(({ label, value, icon: Icon, tone }) => (
              <div className={`task-stat-card ${tone}`} key={label}>
                <span className="task-stat-icon">
                  <Icon />
                </span>

                <div>
                  <div className="task-stat-label">{label}</div>
                  <div className="task-stat-value">
                    {value.toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <section className="dashboard-welcome">
            <div>
              <span className="welcome-eyebrow">
                YOUR WORKSPACE
              </span>

              <h2>Keep your team moving forward.</h2>

              <p>
                Manage employees, assign work, and track progress
                from one place.
              </p>

              <Link to="/employees" className="welcome-link">
                Manage Employees <FaArrowRight />
              </Link>
            </div>

            <div className="welcome-illustration">
              <FaUsers />
            </div>
          </section>

          <div className="dashboard-extra-grid">

            <section className="dashboard-progress-card">
              <div className="dashboard-section-heading">
                <div>
                  <h3>Task Completion</h3>
                  <p>Your team's overall task progress</p>
                </div>

                <span className="dashboard-progress-icon">
                  <FaChartLine />
                </span>
              </div>

              <div className="dashboard-progress-number">
                {completionRate}%
              </div>

              <div className="dashboard-progress-track">
                <span style={{ width: `${completionRate}%` }} />
              </div>

              <div className="dashboard-progress-footer">
                <span>{completedTasks} completed</span>
                <span>{totalTasks} total tasks</span>
              </div>
            </section>

            <section className="dashboard-quick-card">
              <div className="dashboard-section-heading">
                <div>
                  <h3>Quick Actions</h3>
                  <p>Manage your workspace</p>
                </div>

                <span className="dashboard-progress-icon">
                  <FaBolt />
                </span>
              </div>

              <Link to="/employees" className="dashboard-action-link">
                <span className="dashboard-action-icon">
                  <FaUserFriends />
                </span>
                <span>
                  <strong>Manage Employees</strong>
                  <small>View and manage your team</small>
                </span>
                <b><FaArrowRight /></b>
              </Link>

              <Link to="/tasks" className="dashboard-action-link">
                <span className="dashboard-action-icon">
                  <FaClipboardList />
                </span>
                <span>
                  <strong>Manage Tasks</strong>
                  <small>Create and assign tasks</small>
                </span>
                <b><FaArrowRight /></b>
              </Link>

              <Link to="/reports" className="dashboard-action-link">
                <span className="dashboard-action-icon">
                  <FaChartBar />
                </span>
                <span>
                  <strong>View Reports</strong>
                  <small>Check team performance</small>
                </span>
                <b><FaArrowRight /></b>
              </Link>
            </section>

          </div>
        </>
      )}
    </div>
  )
}
