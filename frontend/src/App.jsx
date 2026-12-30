
import { useCallback, useEffect, useState } from 'react'
import {
  NavLink,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import {
  FaUsers,
  FaTachometerAlt,
  FaTasks,
  FaChartBar,
  FaBell,
  FaCog,
  FaSignOutAlt,
  FaChevronDown,
} from 'react-icons/fa'

import api from './api'
import Login from './pages/Login'

import Dashboard from './pages/Dashboard'
import Employees from './pages/Employees'
import Tasks from './pages/Tasks'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import Notifications from './pages/Notifications'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: FaTachometerAlt },
  { to: '/employees', label: 'Employees', icon: FaUsers },
  { to: '/tasks', label: 'Tasks', icon: FaTasks },
  { to: '/reports', label: 'Reports', icon: FaChartBar },
]

function getTaskNotifications(tasks) {
  const notifications = []

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  tasks.forEach(task => {
    if (task.status === 'COMPLETED') {
      notifications.push({ id: `completed-${task.id}` })
      return
    }

    if (!task.dueDate) return

    const dueDate = new Date(`${task.dueDate}T00:00:00`)
    dueDate.setHours(0, 0, 0, 0)

    if (dueDate < today) {
      notifications.push({ id: `overdue-${task.id}` })
    } else if (dueDate.getTime() === today.getTime()) {
      notifications.push({ id: `today-${task.id}` })
    } else if (dueDate.getTime() === tomorrow.getTime()) {
      notifications.push({ id: `tomorrow-${task.id}` })
    }
  })

  return notifications
}

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('authToken')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return children
}

function MainLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  const [hasUnreadNotifications, setHasUnreadNotifications] =
    useState(false)

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('authUser') || '{}')
    } catch {
      return {}
    }
  })

  const refreshNotifications = useCallback(async () => {
    try {
      const response = await api.get('/tasks')
      const tasks = Array.isArray(response.data) ? response.data : []

      const notifications = getTaskNotifications(tasks)

      const savedReadIds = JSON.parse(
        localStorage.getItem('employeeReadNotifications') || '[]'
      )

      const unreadExists = notifications.some(
        notification => !savedReadIds.includes(notification.id)
      )

      setHasUnreadNotifications(unreadExists)
    } catch (error) {
      console.error('Could not load notification status:', error)
    }
  }, [])

  useEffect(() => {
    refreshNotifications()

    const handleNotificationsUpdated = () => {
      refreshNotifications()
    }

    const handleWindowFocus = () => {
      refreshNotifications()
    }

    window.addEventListener(
      'notifications-updated',
      handleNotificationsUpdated
    )

    window.addEventListener('focus', handleWindowFocus)

    return () => {
      window.removeEventListener(
        'notifications-updated',
        handleNotificationsUpdated
      )

      window.removeEventListener('focus', handleWindowFocus)
    }
  }, [refreshNotifications, location.pathname])

  function handleLogout() {
    localStorage.removeItem('authToken')
    localStorage.removeItem('authUser')

    navigate('/login', { replace: true })
  }

  const current = [
    ...navItems,
    { to: '/settings', label: 'Settings', icon: FaCog },
    { to: '/notifications', label: 'Notifications', icon: FaBell },
  ].find(item => item.to === location.pathname)

  const pageTitle = current?.label || 'Dashboard'
  const PageIcon = current?.icon || FaTachometerAlt

  const subtitle = pageTitle === 'Tasks'
    ? 'Manage and track employee tasks'
    : pageTitle === 'Reports'
      ? 'View team and task performance'
      : pageTitle === 'Employees'
        ? 'Manage your team and employee information'
        : pageTitle === 'Settings'
          ? 'Manage your application preferences'
          : pageTitle === 'Notifications'
            ? 'View your task notifications and alerts'
            : 'Overview of your team and work'

  return (
    <div className="app-shell">

      <aside className="sidebar">

        <div className="brand">
          <span className="brand-mark">
            <FaUsers />
          </span>

          <span>
            Employee Task
            <br />
            Management
          </span>
        </div>

        <nav className="side-nav" aria-label="Main navigation">

          {navItems.map(item => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `nav-link${isActive ? ' active' : ''}`
                }
              >
                <span className="nav-icon">
                  <Icon />
                </span>

                <span>{item.label}</span>
              </NavLink>
            )
          })}

          <div className="nav-divider" />

        </nav>

        <div className="sidebar-footer">

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `footer-item${isActive ? ' active' : ''}`
            }
          >
            <span className="nav-icon">
              <FaCog />
            </span>

            <span>Settings</span>
          </NavLink>

          <button
            className="footer-item"
            type="button"
            onClick={handleLogout}
          >
            <span className="nav-icon">
              <FaSignOutAlt />
            </span>

            <span>Logout</span>
          </button>

        </div>

      </aside>

      <main className="main-content">

        <header className="topbar">

          <div className="topbar-heading">

            <span className="topbar-page-icon">
              <PageIcon />
            </span>

            <div>
              <h1>{pageTitle}</h1>
              <p>{subtitle}</p>
            </div>

          </div>

          <div className="topbar-user">

            <button
              className="notification-button"
              aria-label="Notifications"
              type="button"
              onClick={() => navigate('/notifications')}
            >
              <FaBell />

              {hasUnreadNotifications && (
                <i className="notification-dot" />
              )}
            </button>

            <span className="user-avatar">
              {(user.name || 'U').charAt(0).toUpperCase()}
            </span>

            <strong>{user.name || 'User'}</strong>

            <span className="user-chevron">
              <FaChevronDown />
            </span>

          </div>

        </header>

        <div className="page-wrap">

          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/notifications" element={<Notifications />} />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>

        </div>

      </main>

    </div>
  )
}

export default function App() {
  return (
    <Routes>

      <Route path="/login" element={<Login />} />

      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      />

    </Routes>
  )
}
