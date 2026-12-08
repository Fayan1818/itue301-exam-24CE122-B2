export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function getAuthToken() {
  try {
    const raw = localStorage.getItem('medislot_auth');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed.token || null;
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    throw new ApiError(
      data.message || `Request failed with status ${res.status}`,
      res.status
    );
  }

  return data;
}

export async function loginUser({ email, password }) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function registerPatient({ name, email, phone, password }) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, phone, password }),
  });
}

export async function fetchDoctors() {
  const data = await request('/doctors');
  return data.doctors || [];
}

export async function toggleDoctorAvailability(doctorId) {
  const data = await request(`/doctors/${doctorId}`, {
    method: 'PATCH',
  });
  return data.doctor;
}

export async function fetchMyAppointments() {
  const data = await request('/appointments/my');
  return data.appointments || [];
}

export async function fetchDoctorAppointments() {
  return request('/appointments/doctor');
}

export async function bookAppointment({ doctorId, date, timeSlot, visitType }) {
  const data = await request('/appointments', {
    method: 'POST',
    body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
  });
  return data.appointment;
}

export async function cancelAppointment(appointmentId) {
  const data = await request(`/appointments/${appointmentId}/cancel`, {
    method: 'PATCH',
  });
  return data.appointment;
}

export async function updateAppointmentStatus(appointmentId, status) {
  const data = await request(`/appointments/${appointmentId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return data.appointment;
}
