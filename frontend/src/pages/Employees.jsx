
import { useEffect, useState } from 'react'
import {
  FaUsers,
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaTimes,
  FaUserTie,
  FaEnvelope,
  FaBuilding,
} from 'react-icons/fa'
import api from '../api'

const empty = { name: '', email: '', department: '' }

export default function Employees() {
  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  async function load(q = search) {
    setLoading(true)
    try {
      const r = await api.get('/employees', {
        params: q ? { search: q } : {}
      })
      setItems(r.data)
      setError('')
    } catch {
      setError('Could not load employees. Check your backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load('')
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => load(search), 300)
    return () => clearTimeout(timer)
  }, [search])

  function openNew() {
    setEditing(null)
    setForm(empty)
    setError('')
    setShow(true)
  }

  function openEdit(employee) {
    setEditing(employee.id)
    setForm({
      name: employee.name,
      email: employee.email,
      department: employee.department || ''
    })
    setError('')
    setShow(true)
  }

  async function save(ev) {
    ev.preventDefault()
    setSaving(true)
    setError('')

    try {
      if (editing) {
        await api.put('/employees/' + editing, form)
      } else {
        await api.post('/employees', form)
      }

      setShow(false)
      setForm(empty)
      await load()
    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Could not save employee. Please check the information.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function remove(id) {
    if (!window.confirm('Are you sure you want to delete this employee?')) return

    try {
      await api.delete('/employees/' + id)
      await load()
    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Could not delete employee.'
      )
    }
  }

  return (
    <div className="employees-page">

      <div className="page-heading">
        <div>
          <h2>Employee Management</h2>
          <p>Manage your team members and their information.</p>
        </div>

        <button className="btn btn-primary employee-add-btn" onClick={openNew}>
          <FaPlus /> Add Employee
        </button>
      </div>

      <div className="employee-summary">
        <div>
          <span className="employee-summary-icon">
            <FaUsers />
          </span>
          <div>
            <small>Total Employees</small>
            <strong>{items.length}</strong>
          </div>
        </div>

        <span className="employee-summary-note">
          Team directory
        </span>
      </div>

      <div className="employee-toolbar">
        <div className="employee-search">
          <FaSearch className="employee-search-icon" />
          <input
            className="form-control"
            placeholder="Search by employee name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <span className="employee-count">
          {items.length} employees found
        </span>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      <div className="table-card table-responsive">
        <table className="table align-middle mb-0 employee-table">
          <thead>
            <tr>
              <th>EMPLOYEE</th>
              <th>EMAIL ADDRESS</th>
              <th>DEPARTMENT</th>
              <th className="text-end">ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="empty-state">
                  Loading employees...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan="4" className="empty-state">
                  No employees found. Try another search.
                </td>
              </tr>
            ) : (
              items.map(employee => (
                <tr key={employee.id}>
                  <td>
                    <div className="person-cell">
                      <span className="person-avatar">
                        {employee.name?.[0]?.toUpperCase()}
                      </span>
                      <strong>{employee.name}</strong>
                    </div>
                  </td>

                  <td>
                    <span className="employee-email-cell">
                      <FaEnvelope />
                      {employee.email}
                    </span>
                  </td>

                  <td>
                    <span className="dept-pill">
                      <FaBuilding />
                      {employee.department || 'Not specified'}
                    </span>
                  </td>

                  <td>
                    <div className="employee-actions">
                      <button
                        className="btn btn-sm btn-light employee-edit-btn"
                        onClick={() => openEdit(employee)}
                      >
                        <FaEdit /> Edit
                      </button>

                      <button
                        className="btn btn-sm btn-outline-danger employee-delete-btn"
                        onClick={() => remove(employee.id)}
                      >
                        <FaTrash /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {show && (
        <div className="modal-backdrop-custom">
          <div className="form-modal">

            <div className="modal-heading">
              <div>
                <h5>{editing ? 'Edit Employee' : 'Add New Employee'}</h5>
                <p className="text-secondary small mb-0">
                  Enter the employee information below.
                </p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShow(false)}
                type="button"
                aria-label="Close"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={save}>
              <label className="form-label">Full Name *</label>
              <input
                className="form-control mb-3"
                placeholder="Enter employee name"
                required
                maxLength="100"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />

              <label className="form-label">Email Address *</label>
              <input
                type="email"
                className="form-control mb-3"
                placeholder="employee@example.com"
                required
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
              />

              <label className="form-label">Department</label>
              <input
                className="form-control mb-4"
                placeholder="e.g. IT, HR, Marketing"
                value={form.department}
                onChange={e => setForm({ ...form, department: e.target.value })}
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => setShow(false)}
                >
                  Cancel
                </button>

                <button
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
