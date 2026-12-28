
const API_BASE_URL = 'http://localhost:5000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}

export const api = {
  health: () => request('/health'),
  getRooms: () => request('/rooms'),
  addRoom: (room) =>
    request('/rooms', {
      method: 'POST',
      body: JSON.stringify(room),
    }),
  getBookings: () => request('/bookings'),
  addBooking: (booking) =>
    request('/bookings', {
      method: 'POST',
      body: JSON.stringify(booking),
    }),
  cancelBooking: (id) =>
    request(`/bookings/${id}/cancel`, { method: 'PATCH' }),
  getCustomers: () => request('/customers'),
};
