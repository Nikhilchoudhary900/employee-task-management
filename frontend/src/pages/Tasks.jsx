
import { useEffect, useMemo, useState } from 'react'
import {
  FaTasks,
  FaClock,
  FaCheckCircle,
  FaSyncAlt,
  FaSearch,
  FaPlus,
  FaCalendarAlt,
  FaEdit,
  FaTrash,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaUsers,
  FaClipboardList,
} from 'react-icons/fa'
import api from '../api'

const blank = {
  title: '',
  description: '',
  status: 'PENDING',
  employeeId: '',
  dueDate: ''
}

const PAGE_SIZE = 6

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(`${value}T00:00:00`)
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2)
    .map(part => part[0]).join('').toUpperCase() || '—'
}

export default function Tasks() {
  const [tasks, setTasks] = useState([])
  const [employees, setEmployees] = useState([])
  const [summary, setSummary] = useState(null)

  const [status, setStatus] = useState('')
  const [employeeId, setEmployeeId] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const [form, setForm] = useState(blank)
  const [editing, setEditing] = useState(null)
  const [show, setShow] = useState(false)

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  async function load() {
    setLoading(true)

    try {
      const [taskResponse, employeeResponse, summaryResponse] =
        await Promise.all([
          api.get('/tasks'),
          api.get('/employees'),
          api.get('/dashboard')
        ])

      setTasks(taskResponse.data)
      setEmployees(employeeResponse.data)
      setSummary(summaryResponse.data)
      setError('')
    } catch {
      setError('Could not load tasks. Please check that the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesStatus = !status || task.status === status

      const matchesEmployee =
        !employeeId || String(task.employeeId || '') === employeeId

      const term = search.trim().toLowerCase()

      const matchesSearch =
        !term ||
        `${task.title || ''} ${task.description || ''}`
          .toLowerCase().includes(term)

      return matchesStatus && matchesEmployee && matchesSearch
    })
  }, [tasks, status, employeeId, search])

  useEffect(() => {
    setPage(1)
  }, [status, employeeId, search])

  const pageCount = Math.max(
    1,
    Math.ceil(filteredTasks.length / PAGE_SIZE)
  )

  const visibleTasks = filteredTasks.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  )

  const pendingCount =
    summary?.pendingTasks ??
    tasks.filter(task => task.status === 'PENDING').length

  const completedCount =
    summary?.completedTasks ??
    tasks.filter(task => task.status === 'COMPLETED').length

  const inProgressCount = Math.max(
    0,
    (summary?.totalTasks ?? tasks.length) -
      pendingCount -
      completedCount
  )

  function openNew() {
    setEditing(null)
    setForm(blank)
    setError('')
    setShow(true)
  }

  function openEdit(task) {
    setEditing(task.id)

    setForm({
      title: task.title || '',
      description: task.description || '',
      status: task.status || 'PENDING',
      employeeId: task.employeeId ? String(task.employeeId) : '',
      dueDate: task.dueDate || ''
    })

    setError('')
    setShow(true)
  }

  async function save(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    const payload = {
      ...form,
      employeeId: form.employeeId
        ? Number(form.employeeId)
        : null,
      dueDate: form.dueDate || null
    }

    try {
      if (editing) {
        await api.put(`/tasks/${editing}`, payload)
      } else {
        await api.post('/tasks', payload)
      }

      setShow(false)
      setForm(blank)
      setEditing(null)

      await load()
    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Could not save task. Please check the details.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function changeStatus(id, newStatus) {
    setError('')

    try {
      await api.patch(`/tasks/${id}/status`, {
        status: newStatus
      })

      await load()
    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Could not update task status.'
      )
    }
  }

  async function remove(id) {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return
    }

    setError('')

    try {
      await api.delete(`/tasks/${id}`)
      await load()
    } catch {
      setError('Could not delete task.')
    }
  }

  return (
    <>
      <section className="task-stats">
        <StatCard
          label="Total Tasks"
          value={summary?.totalTasks ?? tasks.length}
          icon={FaTasks}
          tone="blue"
        />

        <StatCard
          label="Pending Tasks"
          value={pendingCount}
          icon={FaClock}
          tone="amber"
        />

        <StatCard
          label="In Progress"
          value={inProgressCount}
          icon={FaSyncAlt}
          tone="teal"
        />

        <StatCard
          label="Completed Tasks"
          value={completedCount}
          icon={FaCheckCircle}
          tone="green"
        />
      </section>

      <section className="task-toolbar-card">
        <div className="filter-field">
          <label htmlFor="employee-filter">Assigned To</label>

          <select
            id="employee-filter"
            className="form-select"
            value={employeeId}
            onChange={e => setEmployeeId(e.target.value)}
          >
            <option value="">All Employees</option>

            {employees.map(employee => (
              <option value={employee.id} key={employee.id}>
                {employee.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="status-filter">Status</label>

          <select
            id="status-filter"
            className="form-select"
            value={status}
            onChange={e => setStatus(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        <div className="task-search">
          <FaSearch className="task-search-icon" />

          <input
            className="form-control"
            placeholder="Search by title or description..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            aria-label="Search tasks"
          />
        </div>

        <button
          className="btn btn-primary create-task-button"
          onClick={openNew}
        >
          <FaPlus /> Create Task
        </button>
      </section>

      {error && (
        <div className="alert alert-danger mt-3">
          {error}
        </div>
      )}

      <section className="table-card task-table-card">
        <div className="table-responsive">
          <table className="table task-table align-middle mb-0">
            <thead>
              <tr>
                <th>Title</th>
                <th>Description</th>
                <th>Assigned To</th>
                <th>Due Date</th>
                <th>Status</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    Loading tasks...
                  </td>
                </tr>
              ) : visibleTasks.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    No tasks match your filters.
                  </td>
                </tr>
              ) : (
                visibleTasks.map(task => (
                  <tr key={task.id}>
                    <td className="task-title-cell">
                      {task.title}
                    </td>

                    <td className="task-description-cell">
                      {task.description || '—'}
                    </td>

                    <td>
                      <div className="assignee-cell">
                        <span className="person-avatar">
                          {initials(task.employeeName)}
                        </span>

                        <span>
                          {task.employeeName || 'Unassigned'}
                        </span>
                      </div>
                    </td>

                    <td className="due-date-cell">
                      <FaCalendarAlt className="calendar-icon" />
                      {formatDate(task.dueDate)}
                    </td>

                    <td>
                      <select
                        aria-label={`Status for ${task.title}`}
                        className={`status-select status-${(task.status || 'PENDING').toLowerCase()}`}
                        value={task.status || 'PENDING'}
                        onChange={e =>
                          changeStatus(task.id, e.target.value)
                        }
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="IN_PROGRESS">IN PROGRESS</option>
                        <option value="COMPLETED">COMPLETED</option>
                      </select>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          className="icon-action edit-action"
                          aria-label={`Edit ${task.title}`}
                          title="Edit task"
                          onClick={() => openEdit(task)}
                        >
                          <FaEdit />
                        </button>

                        <button
                          className="icon-action delete-action"
                          aria-label={`Delete ${task.title}`}
                          title="Delete task"
                          onClick={() => remove(task.id)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="pagination-row">
        <span>
          Showing {filteredTasks.length
            ? (page - 1) * PAGE_SIZE + 1
            : 0} to {Math.min(page * PAGE_SIZE, filteredTasks.length)}
          {' '}of {filteredTasks.length} tasks
        </span>

        <div className="pagination-controls">
          <button
            className="page-button"
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
          >
            <FaChevronLeft /> Previous
          </button>

          {Array.from(
            { length: pageCount },
            (_, index) => index + 1
          ).map(number => (
            <button
              key={number}
              className={`page-number${page === number ? ' active' : ''}`}
              onClick={() => setPage(number)}
            >
              {number}
            </button>
          ))}

          <button
            className="page-button"
            disabled={page === pageCount}
            onClick={() => setPage(p => p + 1)}
          >
            Next <FaChevronRight />
          </button>
        </div>
      </div>

      {show && (
        <div className="modal-backdrop-custom">
          <div className="form-modal">
            <div className="modal-heading">
              <h5>{editing ? 'Edit Task' : 'Create Task'}</h5>

              <button
                className="modal-close"
                aria-label="Close"
                type="button"
                onClick={() => setShow(false)}
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={save}>
              <label className="form-label">Task Title</label>

              <input
                className="form-control mb-3"
                required
                maxLength="200"
                value={form.title}
                onChange={e =>
                  setForm({ ...form, title: e.target.value })
                }
              />

              <label className="form-label">Description</label>

              <textarea
                className="form-control mb-3"
                rows="3"
                value={form.description}
                onChange={e =>
                  setForm({ ...form, description: e.target.value })
                }
              />

              <label className="form-label">Assign Employee</label>

              <select
                className="form-select mb-3"
                value={form.employeeId}
                onChange={e =>
                  setForm({ ...form, employeeId: e.target.value })
                }
              >
                <option value="">Unassigned</option>

                {employees.map(employee => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name}
                  </option>
                ))}
              </select>

              <label className="form-label">Due Date</label>

              <input
                type="date"
                className="form-control mb-3"
                value={form.dueDate}
                onChange={e =>
                  setForm({ ...form, dueDate: e.target.value })
                }
              />

              <label className="form-label">Status</label>

              <select
                className="form-select mb-4"
                value={form.status}
                onChange={e =>
                  setForm({ ...form, status: e.target.value })
                }
              >
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => setShow(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <div className={`task-stat-card ${tone}`}>
      <span className="task-stat-icon">
        <Icon />
      </span>

      <div>
        <div className="task-stat-label">{label}</div>
        <div className="task-stat-value">{value}</div>
      </div>
    </div>
  )
}
