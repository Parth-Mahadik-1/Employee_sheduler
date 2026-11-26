import { useEffect, useState } from 'react'
import App from './App.jsx'
import EmployeeApp from './EmployeeApp.jsx'
import { demoApi } from './api'

export default function DemoEntry() {
  const [screen, setScreen] = useState('home')
  const [employee, setEmployee] = useState(null)

  if (screen === 'manager') {
    return <App manager={{ name: 'Portfolio Manager' }} onSignOut={() => setScreen('home')} />
  }
  if (screen === 'employee' && employee) {
    return <EmployeeApp account={employee} onSignOut={() => setEmployee(null)} />
  }
  if (screen === 'employee') {
    return <EmployeePicker onSelect={setEmployee} onBack={() => setScreen('home')} />
  }

  return <main className="demo-entry">
    <section className="demo-entry-panel">
      <div className="brand"><span className="brand-mark">D</span><span>datastraw</span></div>
      <div className="demo-entry-heading">
        <span>PORTFOLIO DEMO</span>
        <h1>Explore the smart roster</h1>
        <p>Choose a view to explore the same live roster from a manager or employee perspective. No account is required for this public demonstration.</p>
      </div>
      <div className="demo-role-grid">
        <button type="button" className="demo-role-card manager" onClick={() => setScreen('manager')}>
          <span className="demo-role-icon">▦</span>
          <strong>Manager view</strong>
          <small>Generate rosters, review staffing, simulate replacements and manage requests.</small>
          <b>Open manager dashboard →</b>
        </button>
        <button type="button" className="demo-role-card employee" onClick={() => setScreen('employee')}>
          <span className="demo-role-icon">◎</span>
          <strong>Employee view</strong>
          <small>Select an active employee to see only that person's schedule and requests.</small>
          <b>Choose an employee →</b>
        </button>
      </div>
      <p className="demo-entry-note">Portfolio mode uses a dedicated demonstration database. Authentication is intentionally disabled.</p>
    </section>
  </main>
}

function EmployeePicker({ onSelect, onBack }) {
  const [search, setSearch] = useState('')
  const [data, setData] = useState({ employees: [], total_matches: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      setLoading(true)
      setError('')
      demoApi.listEmployees(search, 10)
        .then((result) => { if (active) setData(result) })
        .catch((failure) => { if (active) setError(failure.message) })
        .finally(() => { if (active) setLoading(false) })
    }, 180)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [search])

  return <main className="demo-entry employee-picker-shell">
    <section className="employee-picker-panel">
      <div className="employee-picker-top">
        <button type="button" className="demo-back" onClick={onBack}>← Back</button>
        <div className="brand"><span className="brand-mark">D</span><span>datastraw</span></div>
      </div>
      <div className="demo-entry-heading">
        <span>EMPLOYEE DEMO</span>
        <h1>Select an employee</h1>
        <p>The first 10 active employees are shown. Search by employee name, ID or designation to find another record.</p>
      </div>
      <label className="employee-picker-search">
        <span>Search employees</span>
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, employee ID or designation" autoFocus />
      </label>
      {error && <div className="alert error"><strong>Employees could not be loaded.</strong> {error}</div>}
      {loading ? <div className="demo-picker-loading">Loading employees…</div> : <div className="employee-picker-list">
        {data.employees.map((item) => <button type="button" key={item.employee_id} onClick={() => onSelect(item)}>
          <span className="employee-picker-avatar">{initials(item.name)}</span>
          <span><strong>{item.name}</strong><small>Employee #{item.employee_id} · {item.designation}</small></span>
          <b>View dashboard →</b>
        </button>)}
        {!data.employees.length && !error && <p className="empty-history">No active employees match this search.</p>}
      </div>}
      {!loading && data.total_matches > data.employees.length && <p className="employee-picker-count">Showing 10 of {data.total_matches} matches. Use search to narrow the list.</p>}
    </section>
  </main>
}

function initials(name = '') {
  return name.split(' ').filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
}
