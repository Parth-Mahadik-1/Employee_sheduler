const apiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

async function request(path, options = {}) {
  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.method === 'POST' ? { 'X-Roster-Request': '1' } : {}),
      ...options.headers,
    },
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const detail = Array.isArray(payload.detail) ? payload.detail.join(' ') : payload.detail
    const error = new Error(detail || `The roster API returned ${response.status}.`)
    error.status = response.status
    throw error
  }
  return payload
}

export const demoApi = {
  listEmployees: (search = '', limit = 10) => request(`/api/v1/demo/employees?search=${encodeURIComponent(search)}&limit=${limit}`),
}

export const employeeApi = {
  getDashboard: (employeeId, year, month) => request(`/api/v1/employee/dashboard?employee_id=${employeeId}&year=${year}&month=${month}`),
  createRequest: (employeeId, payload) => request(`/api/v1/employee/requests?employee_id=${employeeId}`, {
    method: 'POST', body: JSON.stringify(payload),
  }),
}

export const dashboardApi = {
  getDashboard: (year, month) => request(`/api/v1/dashboard?year=${year}&month=${month}`),
  getReport: (year, month) => request(`/api/v1/reports?year=${year}&month=${month}`),
  getRequests: (year, month) => request(`/api/v1/requests?year=${year}&month=${month}`),
  simulateRequest: (requestId) => request(`/api/v1/requests/${requestId}/simulate`, { method: 'POST' }),
  generateDashboard: (year, month) => request('/api/v1/dashboard/generate', {
    method: 'POST', body: JSON.stringify({ year, month }),
  }),
  createLeaveRequest: (payload) => request('/api/v1/requests', {
    method: 'POST', body: JSON.stringify(payload),
  }),
  approveLeaveRequest: (requestId, review_note = '') => request(`/api/v1/requests/${requestId}/approve`, {
    method: 'POST', body: JSON.stringify({ review_note }),
  }),
  rejectLeaveRequest: (requestId, review_note = '') => request(`/api/v1/requests/${requestId}/reject`, {
    method: 'POST', body: JSON.stringify({ review_note }),
  }),
  cancelLeaveApproval: (requestId) => request(`/api/v1/requests/${requestId}/cancel`, {
    method: 'POST',
  }),
}
