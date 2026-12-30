
import { useEffect, useMemo, useState } from 'react'
import {
  FaUsers,
  FaTasks,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSyncAlt,
  FaDownload,
  FaChartPie,
  FaChartBar,
  FaPrint,
  FaClock,
  FaTrophy
} from 'react-icons/fa'
import api from '../api'

function isOverdue(task) {
  if (!task.dueDate || task.status === 'COMPLETED') return false

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const due = new Date(`${task.dueDate}T00:00:00`)
  return due < today
}

function downloadCsv(rows) {
  const header = [
    'Employee',
    'Total Tasks',
    'Pending',
    'In Progress',
    'Completed',
    'Overdue',
    'Completion Percentage'
  ]

  const body = rows.map(row => [
    row.name,
    row.total,
    row.pending,
    row.inProgress,
    row.completed,
    row.overdue,
    `${row.completion}%`
  ])

  const csv = [header, ...body]
    .map(line =>
      line.map(value =>
        `"${String(value ?? '').replaceAll('"', '""')}"`
      ).join(',')
    )
    .join('\n')

  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;'
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'employee-task-report.csv'
  link.click()

  URL.revokeObjectURL(url)
}

function getInitials(name = '') {
  return name.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase() || '—'
}

export default function Reports() {
  const [tasks, setTasks] = useState([])
  const [employees, setEmployees] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadReports() {
    setLoading(true)
    setError('')

    try {
      const [taskResponse, employeeResponse] = await Promise.all([
        api.get('/tasks'),
        api.get('/employees')
      ])

      setTasks(
        Array.isArray(taskResponse.data) ? taskResponse.data : []
      )

      setEmployees(
        Array.isArray(employeeResponse.data) ? employeeResponse.data : []
      )
    } catch (err) {
      console.error('Reports loading error:', err)
      setError(
        'Could not load reports. Please check whether the backend is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReports()
  }, [])

  const reportRows = useMemo(() => {
    return employees.map(employee => {
      const assigned = tasks.filter(
        task => String(task.employeeId) === String(employee.id)
      )

      const total = assigned.length

      const pending = assigned.filter(
        task => task.status === 'PENDING'
      ).length

      const inProgress = assigned.filter(
        task => task.status === 'IN_PROGRESS'
      ).length

      const completed = assigned.filter(
        task => task.status === 'COMPLETED'
      ).length

      const overdue = assigned.filter(isOverdue).length

      const completion = total
        ? Math.round((completed / total) * 100)
        : 0

      return {
        id: employee.id,
        name: employee.name,
        total,
        pending,
        inProgress,
        completed,
        overdue,
        completion
      }
    }).sort((a, b) =>
      b.completion - a.completion ||
      b.total - a.total ||
      a.name.localeCompare(b.name)
    )
  }, [employees, tasks])

  const totalTasks = tasks.length

  const completed = tasks.filter(
    task => task.status === 'COMPLETED'
  ).length

  const pending = tasks.filter(
    task => task.status === 'PENDING'
  ).length

  const inProgress = tasks.filter(
    task => task.status === 'IN_PROGRESS'
  ).length

  const overdue = tasks.filter(isOverdue).length

  const totalEmployees = employees.length

  const completion = totalTasks
    ? Math.round((completed / totalTasks) * 100)
    : 0

  const statusItems = [
    { label: 'Completed', value: completed, tone: 'completed' },
    { label: 'In Progress', value: inProgress, tone: 'progress' },
    { label: 'Pending', value: pending, tone: 'pending' }
  ]

  const topPerformer = reportRows.find(row => row.total > 0)

  if (loading && !tasks.length && !employees.length) {
    return (
      <div className="reports-page">
        <div className="reports-loading">
          <FaChartBar /> Loading reports...
        </div>
      </div>
    )
  }

  if (error && !tasks.length && !employees.length) {
    return (
      <div className="reports-page">
        <div className="alert alert-danger">{error}</div>

        <button
          className="btn btn-primary"
          onClick={loadReports}
        >
          <FaSyncAlt /> Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="reports-page">

      {/* PAGE HEADER */}

      <div className="reports-heading-row">
        <div className="dashboard-intro reports-intro">
          <div>
            <h2>Reports &amp; Analytics</h2>
            <p>
              Track task progress and understand your team's workload.
            </p>
          </div>
        </div>

        <div className="d-flex gap-2 flex-wrap reports-actions">

          <button
            className="btn btn-outline-primary reports-refresh"
            onClick={loadReports}
            disabled={loading}
          >
            <FaSyncAlt />
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>

          <button
            className="btn btn-primary reports-export"
            onClick={() => downloadCsv(reportRows)}
            disabled={!reportRows.length}
          >
            <FaDownload /> Export CSV
          </button>

          <button
            className="btn btn-outline-primary reports-print"
            onClick={() => window.print()}
          >
            <FaPrint /> Print / PDF
          </button>

        </div>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {/* STATISTICS */}

      <div className="reports-stat-grid">

        <article className="reports-stat-card report-blue">
          <span className="reports-stat-icon">
            <FaUsers />
          </span>

          <div>
            <span>Total Employees</span>
            <strong>{totalEmployees}</strong>
            <small>Team members</small>
          </div>
        </article>

        <article className="reports-stat-card report-purple">
          <span className="reports-stat-icon">
            <FaTasks />
          </span>

          <div>
            <span>Total Tasks</span>
            <strong>{totalTasks}</strong>
            <small>All assigned work</small>
          </div>
        </article>

        <article className="reports-stat-card report-green">
          <span className="reports-stat-icon">
            <FaCheckCircle />
          </span>

          <div>
            <span>Completed Tasks</span>
            <strong>{completed}</strong>
            <small>{completion}% completion rate</small>
          </div>
        </article>

        <article className="reports-stat-card report-amber">
          <span className="reports-stat-icon">
            <FaExclamationTriangle />
          </span>

          <div>
            <span>Overdue Tasks</span>
            <strong>{overdue}</strong>
            <small>Past due and not completed</small>
          </div>
        </article>

      </div>

      {/* EXTRA SUMMARY */}

      <div className="reports-mini-stats">

        <div>
          <span className="mini-stat-dot pending"></span>
          <span>Pending</span>
          <strong>{pending}</strong>
        </div>

        <div>
          <span className="mini-stat-dot progress"></span>
          <span>In Progress</span>
          <strong>{inProgress}</strong>
        </div>

        <div>
          <span className="mini-stat-dot completed"></span>
          <span>Completed</span>
          <strong>{completed}</strong>
        </div>

      </div>

      {/* ANALYTICS */}

      <div className="reports-analysis-grid">

        <section className="reports-card completion-card">

          <div className="reports-card-heading">
            <div>
              <h3>Overall Task Completion</h3>
              <p>Completed tasks compared with all tasks</p>
            </div>

            <span className="reports-heading-symbol">
              <FaChartPie />
            </span>
          </div>

          <div className="completion-content">

            <div
              className="completion-ring"
              style={{ '--completion': `${completion}%` }}
            >
              <div>
                <strong>{completion}%</strong>
                <span>Completed</span>
              </div>
            </div>

            <div className="completion-copy">

              <strong>
                {completed} <span>of {totalTasks} tasks</span>
              </strong>

              <p>
                {completion === 100 && totalTasks > 0
                  ? 'All tasks are completed. Great work!'
                  : 'Keep moving tasks forward to reach your team goals.'}
              </p>

              <div className="completion-track">
                <span style={{ width: `${completion}%` }} />
              </div>

            </div>

          </div>
        </section>

        <section className="reports-card status-card">

          <div className="reports-card-heading">
            <div>
              <h3>Task Status Breakdown</h3>
              <p>Current distribution of all tasks</p>
            </div>

            <span className="reports-heading-symbol">
              <FaChartBar />
            </span>
          </div>

          <div className="status-breakdown">

            {statusItems.map(item => {
              const percent = totalTasks
                ? Math.round((item.value / totalTasks) * 100)
                : 0

              return (
                <div
                  className="status-breakdown-row"
                  key={item.label}
                >

                  <div className="status-breakdown-label">
                    <span className={`status-dot ${item.tone}`} />

                    {item.label}

                    <strong>{item.value}</strong>

                    <small>{percent}%</small>
                  </div>

                  <div className="status-breakdown-track">
                    <span
                      className={item.tone}
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                </div>
              )
            })}

          </div>
        </section>

      </div>

      {/* TOP PERFORMER */}

      {topPerformer && (
        <section className="reports-top-performer">

          <div className="top-performer-icon">
            <FaTrophy />
          </div>

          <div className="top-performer-content">
            <span>TOP PERFORMER</span>
            <h3>{topPerformer.name}</h3>
            <p>
              {topPerformer.completed} completed out of{' '}
              {topPerformer.total} assigned tasks.
            </p>
          </div>

          <div className="top-performer-percentage">
            <strong>{topPerformer.completion}%</strong>
            <span>Completion</span>
          </div>

        </section>
      )}

      {/* EMPLOYEE WORKLOAD */}

      <section className="reports-card workload-card">

        <div className="reports-card-heading workload-heading">

          <div>
            <h3>Employee Workload &amp; Performance</h3>
            <p>
              Task distribution and completion percentage across your team.
            </p>
          </div>

          <span className="workload-total">
            {employees.length} employees
          </span>

        </div>

        <div className="table-responsive">

          <table className="table reports-table align-middle mb-0">

            <thead>
              <tr>
                <th>Employee</th>
                <th>Total Tasks</th>
                <th>Pending</th>
                <th>In Progress</th>
                <th>Completed</th>
                <th>Overdue</th>
                <th>Performance</th>
              </tr>
            </thead>

            <tbody>

              {reportRows.length ? (
                reportRows.map((row, index) => (
                  <tr key={row.id}>

                    <td>
                      <div className="reports-employee">

                        <span className={`reports-avatar avatar-${index % 5}`}>
                          {getInitials(row.name)}
                        </span>

                        <strong>{row.name}</strong>

                      </div>
                    </td>

                    <td>
                      <strong>{row.total}</strong>
                    </td>

                    <td>
                      <span className="report-count pending-count">
                        {row.pending}
                      </span>
                    </td>

                    <td>
                      <span className="report-count progress-count">
                        {row.inProgress}
                      </span>
                    </td>

                    <td>
                      <span className="report-count completed-count">
                        {row.completed}
                      </span>
                    </td>

                    <td>
                      <span className={`report-count ${row.overdue ? 'overdue-count' : 'completed-count'}`}>
                        {row.overdue}
                      </span>
                    </td>

                    <td>
                      <div className="employee-performance">

                        <div className="employee-performance-label">
                          <strong>{row.completion}%</strong>
                        </div>

                        <div className="employee-performance-track">
                          <span
                            style={{ width: `${row.completion}%` }}
                          />
                        </div>

                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="empty-state">
                    No employee data available yet.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </section>

    </div>
  )
}
