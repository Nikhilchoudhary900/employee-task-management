
import { useEffect, useState } from 'react'
import {
  FaBell,
  FaCheckCircle,
  FaClock,
  FaExclamationCircle,
  FaTrashAlt,
  FaCheckDouble,
  FaTasks
} from 'react-icons/fa'
import api from '../api'

function getTaskNotifications(tasks) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  return tasks.flatMap(task => {
    if (task.status === 'COMPLETED') {
      return [{
        id: `completed-${task.id}`,
        title: 'Task Completed',
        message: `${task.title} has been completed successfully.`,
        type: 'success',
        date: task.dueDate
      }]
    }

    if (!task.dueDate) return []

    const dueDate = new Date(`${task.dueDate}T00:00:00`)

    if (dueDate < today) {
      return [{
        id: `overdue-${task.id}`,
        title: 'Overdue Task',
        message: `${task.title} is overdue. Please complete it.`,
        type: 'danger',
        date: task.dueDate
      }]
    }

    if (dueDate.getTime() === today.getTime()) {
      return [{
        id: `today-${task.id}`,
        title: 'Task Due Today',
        message: `${task.title} is scheduled for today.`,
        type: 'warning',
        date: task.dueDate
      }]
    }

    if (dueDate.getTime() === tomorrow.getTime()) {
      return [{
        id: `tomorrow-${task.id}`,
        title: 'Upcoming Task',
        message: `${task.title} is due tomorrow.`,
        type: 'info',
        date: task.dueDate
      }]
    }

    return []
  })
}

function formatDate(value) {
  if (!value) return 'No due date'

  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [readIds, setReadIds] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('employeeReadNotifications') || '[]'
      )
    } catch {
      return []
    }
  })

  const [clearedIds, setClearedIds] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('employeeClearedNotifications') || '[]'
      )
    } catch {
      return []
    }
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadNotifications() {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/tasks')
      const tasks = Array.isArray(response.data) ? response.data : []

      const generated = getTaskNotifications(tasks)

      const cleared = JSON.parse(
        localStorage.getItem('employeeClearedNotifications') || '[]'
      )

      setNotifications(
        generated.filter(item => !cleared.includes(item.id))
      )
    } catch (err) {
      console.error(err)
      setError('Unable to load notifications. Please check your server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  function saveReadIds(updated) {
    setReadIds(updated)
    localStorage.setItem(
      'employeeReadNotifications',
      JSON.stringify(updated)
    )
    window.dispatchEvent(new Event('notifications-updated'))
  }

  function markRead(id) {
    saveReadIds([...new Set([...readIds, id])])
  }

  function markAllRead() {
    saveReadIds([
      ...new Set([
        ...readIds,
        ...notifications.map(item => item.id)
      ])
    ])
  }

  function clearAll() {
    const updated = [
      ...new Set([
        ...clearedIds,
        ...notifications.map(item => item.id)
      ])
    ]

    setClearedIds(updated)

    localStorage.setItem(
      'employeeClearedNotifications',
      JSON.stringify(updated)
    )

    setNotifications([])

    window.dispatchEvent(new Event('notifications-updated'))
  }

  const unreadCount = notifications.filter(
    item => !readIds.includes(item.id)
  ).length

  const readCount = notifications.length - unreadCount

  function getIcon(type) {
    switch (type) {
      case 'success':
        return <FaCheckCircle />
      case 'danger':
        return <FaExclamationCircle />
      case 'warning':
        return <FaClock />
      default:
        return <FaBell />
    }
  }

  if (loading) {
    return (
      <div className="notification-page">
        <div className="notification-loading">
          <FaBell />
          <p>Loading notifications...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="notification-page">
      <div className="notification-header">
        <div>
          <h2>Notifications</h2>
          <p>Stay updated with your employee tasks and activities.</p>
        </div>

        <button className="notification-refresh" onClick={loadNotifications}>
          <FaBell /> Refresh
        </button>
      </div>

      {error && (
        <div className="notification-error">
          {error}
          <button onClick={loadNotifications}>Retry</button>
        </div>
      )}

      <div className="notification-stats">
        <div className="notification-stat-card">
          <div className="stat-icon blue">
            <FaBell />
          </div>
          <div>
            <h3>{notifications.length}</h3>
            <p>Total Notifications</p>
          </div>
        </div>

        <div className="notification-stat-card">
          <div className="stat-icon orange">
            <FaExclamationCircle />
          </div>
          <div>
            <h3>{unreadCount}</h3>
            <p>Unread Notifications</p>
          </div>
        </div>

        <div className="notification-stat-card">
          <div className="stat-icon green">
            <FaCheckCircle />
          </div>
          <div>
            <h3>{readCount}</h3>
            <p>Read Notifications</p>
          </div>
        </div>
      </div>

      <div className="notification-panel">
        <div className="notification-panel-header">
          <div>
            <h3>Recent Notifications</h3>
            <p>You have {unreadCount} unread notifications.</p>
          </div>

          <div className="notification-buttons">
            <button
              className="mark-all-btn"
              onClick={markAllRead}
              disabled={unreadCount === 0}
            >
              <FaCheckDouble /> Mark All Read
            </button>

            <button
              className="clear-all-btn"
              onClick={clearAll}
              disabled={notifications.length === 0}
            >
              <FaTrashAlt /> Clear All
            </button>
          </div>
        </div>

        <div className="notification-list">
          {notifications.length === 0 ? (
            <div className="notification-empty">
              <div className="empty-icon">
                <FaBell />
              </div>
              <h3>You're All Caught Up!</h3>
              <p>No notifications available right now.</p>
            </div>
          ) : (
            notifications.map(item => {
              const isRead = readIds.includes(item.id)

              return (
                <div
                  key={item.id}
                  className={`notification-row ${item.type} ${isRead ? 'read' : 'unread'}`}
                >
                  <div className={`notification-row-icon ${item.type}`}>
                    {getIcon(item.type)}
                  </div>

                  <div className="notification-row-content">
                    <div className="notification-title-line">
                      <h4>{item.title}</h4>
                      {!isRead && <span className="unread-dot"></span>}
                    </div>

                    <p>{item.message}</p>

                    <span className="notification-date">
                      <FaClock /> {formatDate(item.date)}
                    </span>
                  </div>

                  <div className="notification-row-action">
                    {isRead ? (
                      <span className="already-read">
                        <FaCheckCircle /> Read
                      </span>
                    ) : (
                      <button onClick={() => markRead(item.id)}>
                        Mark as Read
                      </button>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      <div className="notification-footer">
        <FaTasks />
        <span>Employee Task Management System</span>
      </div>
    </div>
  )
}
