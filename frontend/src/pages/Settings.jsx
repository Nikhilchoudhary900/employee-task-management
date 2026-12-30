
import { useEffect, useState } from 'react'
import {
  FaUser,
  FaEnvelope,
  FaBuilding,
  FaBell,
  FaSave,
  FaUserCog,
  FaDatabase,
  FaCheckCircle,
  FaEdit,
} from 'react-icons/fa'
import api from '../api'

const defaultSettings = {
  emailNotifications: true,
  taskReminders: true,
  overdueAlerts: true,
}

export default function Settings() {
  const [employees, setEmployees] = useState([])
  const [employeeId, setEmployeeId] = useState('')
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    department: '',
  })

  const [settings, setSettings] = useState(defaultSettings)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const stored = localStorage.getItem('employeeAppSettings')
      if (stored) {
        setSettings({ ...defaultSettings, ...JSON.parse(stored) })
      }
    } catch {
      localStorage.removeItem('employeeAppSettings')
    }

    loadEmployees()
  }, [])

  async function loadEmployees() {
    try {
      const response = await api.get('/employees')
      const data = response.data || []
      setEmployees(data)

      if (data.length) {
        const storedId = localStorage.getItem('settingsEmployeeId')
        const employee = data.find(
          item => String(item.id) === storedId
        ) || data[0]

        setEmployeeId(String(employee.id))
        setProfile({
          name: employee.name || '',
          email: employee.email || '',
          department: employee.department || '',
        })
      }
    } catch {
      setError('Unable to load employee information.')
    } finally {
      setLoading(false)
    }
  }

  function selectEmployee(id) {
    const employee = employees.find(
      item => String(item.id) === id
    )

    if (!employee) return

    setEmployeeId(id)
    setProfile({
      name: employee.name || '',
      email: employee.email || '',
      department: employee.department || '',
    })

    localStorage.setItem('settingsEmployeeId', id)
    setEditing(false)
    setSaved(false)
    setError('')
  }

  function updateProfile(field, value) {
    setProfile(previous => ({
      ...previous,
      [field]: value,
    }))
    setSaved(false)
  }

  function updateSetting(field, value) {
    setSettings(previous => ({
      ...previous,
      [field]: value,
    }))
    setSaved(false)
  }

  async function saveProfile(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      await api.put(`/employees/${employeeId}`, profile)

      setEmployees(previous =>
        previous.map(employee =>
          String(employee.id) === employeeId
            ? { ...employee, ...profile }
            : employee
        )
      )

      setEditing(false)
      setSaved(true)
    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Could not update profile. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  function savePreferences() {
    try {
      localStorage.setItem(
        'employeeAppSettings',
        JSON.stringify(settings)
      )
      setSaved(true)
    } catch {
      setError('Could not save preferences.')
    }
  }

  const initials = profile.name
    ? profile.name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase()
    : 'NA'

  return (
    <div className="settings-page">

      <div className="settings-heading">
        <div>
          <h2>Settings</h2>
          <p>Manage your profile and application preferences.</p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="settings-card">Loading profile...</div>
      ) : employees.length === 0 ? (
        <div className="settings-card">
          No employees found. Please add an employee first.
        </div>
      ) : (
        <>
          {/* Profile Summary */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <FaUser />
              <div>
                <h3>My Profile</h3>
                <p>Your selected employee profile information.</p>
              </div>
            </div>

            <div className="settings-profile-summary">
              <div className="settings-avatar">
                {initials}
              </div>

              <div className="settings-profile-details">
                <h3>{profile.name}</h3>
                <p><FaEnvelope /> {profile.email}</p>
                <p><FaBuilding /> {profile.department || 'Department not specified'}</p>
              </div>

              <button
                type="button"
                className="btn btn-light settings-edit-button"
                onClick={() => setEditing(!editing)}
              >
                <FaEdit /> {editing ? 'Cancel Edit' : 'Edit Profile'}
              </button>
            </div>

            <div className="settings-field">
              <label>Select Profile</label>
              <select
                value={employeeId}
                onChange={event => selectEmployee(event.target.value)}
              >
                {employees.map(employee => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name} - {employee.email}
                  </option>
                ))}
              </select>
            </div>

            {editing && (
              <form onSubmit={saveProfile} className="settings-edit-form">
                <div className="settings-profile-grid">
                  <div className="settings-field">
                    <label>Full Name</label>
                    <input
                      className="form-control"
                      required
                      maxLength="100"
                      value={profile.name}
                      onChange={event =>
                        updateProfile('name', event.target.value)
                      }
                    />
                  </div>

                  <div className="settings-field">
                    <label>Email Address</label>
                    <input
                      className="form-control"
                      type="email"
                      required
                      maxLength="150"
                      value={profile.email}
                      onChange={event =>
                        updateProfile('email', event.target.value)
                      }
                    />
                  </div>

                  <div className="settings-field">
                    <label>Department</label>
                    <input
                      className="form-control"
                      maxLength="100"
                      value={profile.department}
                      onChange={event =>
                        updateProfile('department', event.target.value)
                      }
                    />
                  </div>
                </div>

                <button
                  className="btn btn-primary settings-save"
                  disabled={saving}
                >
                  <FaSave /> {saving ? 'Updating...' : 'Update Profile'}
                </button>
              </form>
            )}
          </section>

          {/* Notification Preferences */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <FaBell />
              <div>
                <h3>Notification Preferences</h3>
                <p>Control your task notification preferences.</p>
              </div>
            </div>

            <div className="settings-option">
              <div>
                <strong>Email Notifications</strong>
                <p>Enable email notification preferences.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={event =>
                  updateSetting('emailNotifications', event.target.checked)
                }
              />
            </div>

            <div className="settings-option">
              <div>
                <strong>Task Reminders</strong>
                <p>Reminders for upcoming task deadlines.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.taskReminders}
                onChange={event =>
                  updateSetting('taskReminders', event.target.checked)
                }
              />
            </div>

            <div className="settings-option">
              <div>
                <strong>Overdue Task Alerts</strong>
                <p>Alerts for tasks that pass their due date.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.overdueAlerts}
                onChange={event =>
                  updateSetting('overdueAlerts', event.target.checked)
                }
              />
            </div>

            <button
              type="button"
              className="btn btn-primary settings-save"
              onClick={savePreferences}
            >
              <FaSave /> Save Preferences
            </button>
          </section>

          {/* Application Information */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <FaUserCog />
              <div>
                <h3>Application Information</h3>
                <p>System details and configuration.</p>
              </div>
            </div>

            <div className="settings-info">
              <span>Application</span>
              <strong>Employee Task Management</strong>
            </div>

            <div className="settings-info">
              <span>Version</span>
              <strong>1.0.0</strong>
            </div>

            <div className="settings-info">
              <span>Database</span>
              <strong><FaDatabase /> PostgreSQL</strong>
            </div>
          </section>
        </>
      )}

      {saved && (
        <p className="settings-success">
          <FaCheckCircle /> Changes saved successfully!
        </p>
      )}

    </div>
  )
}
