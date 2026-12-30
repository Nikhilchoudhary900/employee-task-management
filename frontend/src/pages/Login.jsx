
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaUsers, FaEnvelope, FaLock, FaUser } from 'react-icons/fa'
import api from '../api'

export default function Login() {
  const navigate = useNavigate()

  const [isRegister, setIsRegister] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const endpoint = isRegister
        ? '/auth/register'
        : '/auth/login'

      const payload = isRegister
        ? form
        : {
            email: form.email,
            password: form.password,
          }

      const response = await api.post(endpoint, payload)
      const data = response.data

      localStorage.setItem('authToken', data.token)

      localStorage.setItem(
        'authUser',
        JSON.stringify({
          id: data.id,
          name: data.name,
          email: data.email,
          role: data.role,
        })
      )

      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-brand">
          <div className="login-logo">
            <FaUsers />
          </div>

          <h1>Employee Task</h1>
          <h2>Management System</h2>

          <p>
            Manage your team and tasks efficiently.
          </p>
        </div>

        <div className="login-heading">
          <h2>{isRegister ? 'Create Account' : 'Welcome Back!'}</h2>

          <p>
            {isRegister
              ? 'Register your employee account'
              : 'Login to continue to your dashboard'}
          </p>
        </div>

        {error && (
          <div className="login-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {isRegister && (
            <div className="login-input-group">
              <label>Full Name</label>

              <div className="login-input">
                <FaUser />

                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  maxLength={100}
                  required
                />
              </div>
            </div>
          )}

          <div className="login-input-group">
            <label>Email Address</label>

            <div className="login-input">
              <FaEnvelope />

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                maxLength={150}
                required
              />
            </div>
          </div>

          <div className="login-input-group">
            <label>Password</label>

            <div className="login-input">
              <FaLock />

              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                minLength={isRegister ? 8 : undefined}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : isRegister
                ? 'Create Account'
                : 'Login'}
          </button>

        </form>

        <div className="login-switch">
          {isRegister
            ? 'Already have an account?'
            : "Don't have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister)
              setError('')
              setForm({
                name: '',
                email: '',
                password: '',
              })
            }}
          >
            {isRegister ? 'Login' : 'Register'}
          </button>
        </div>

        <p className="login-footer">
          Employee Task Management © 2026
        </p>

      </div>
    </div>
  )
}
