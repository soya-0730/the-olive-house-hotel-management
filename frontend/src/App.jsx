import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';

const initialRoomForm = {
  roomNumber: '',
  type: 'Standard',
  pricePerNight: '1500',
  capacity: '2',
  description: '',
};

const initialBookingForm = {
  roomId: '',
  name: '',
  email: '',
  phone: '',
  checkIn: '',
  checkOut: '',
  guests: '1',
};

const roomImages = ['/images/room-standard.jpg', '/images/room-suite.jpg', '/images/hotel-hero.jpg'];

function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(value));
}

function money(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(value || 0);
}

function Icon({ name, size = 19 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  const paths = {
    overview: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
    rooms: <><path d="M3 20V8.5A2.5 2.5 0 0 1 5.5 6h13A2.5 2.5 0 0 1 21 8.5V20"/><path d="M3 14h18M7 10h3M14 10h3M2 20h20"/></>,
    bookings: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 14h3M8 17h7"/></>,
    customers: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    bed: <><path d="M3 19V8M21 19V8M3 14h18M7 14V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v5M13 11h5a3 3 0 0 1 3 3"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 8v6M17 11h6"/></>,
    check: <><path d="m5 12 4 4L19 6"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></>,
    sparkle: <><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/></>,
  };
  return <svg {...common}>{paths[name] || paths.sparkle}</svg>;
}

export default function App() {
  const [activePage, setActivePage] = useState('Overview');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [roomForm, setRoomForm] = useState(initialRoomForm);
  const [bookingForm, setBookingForm] = useState(initialBookingForm);
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [roomData, bookingData, customerData] = await Promise.all([
        api.getRooms(), api.getBookings(), api.getCustomers(),
      ]);
      setRooms(roomData);
      setBookings(bookingData);
      setCustomers(customerData);
      setBookingForm((current) => ({
        ...current,
        roomId: current.roomId || roomData[0]?._id || '',
      }));
    } catch (loadError) {
      setError(`${loadError.message}. Make sure the backend is running and MongoDB is connected.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const confirmedBookings = useMemo(
    () => bookings.filter((booking) => booking.status === 'confirmed'),
    [bookings]
  );
  const occupiedRoomCount = useMemo(() => {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    return new Set(confirmedBookings
      .filter((booking) => new Date(booking.checkIn) <= today && new Date(booking.checkOut) > today)
      .map((booking) => booking.room?._id)
      .filter(Boolean)).size;
  }, [confirmedBookings]);

  async function handleAddRoom(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await api.addRoom({
        ...roomForm,
        pricePerNight: Number(roomForm.pricePerNight),
        capacity: Number(roomForm.capacity),
      });
      setRoomForm(initialRoomForm);
      setShowRoomForm(false);
      setNotice('Room added successfully.');
      await loadData();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleBooking(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await api.addBooking({
        roomId: bookingForm.roomId,
        guest: {
          name: bookingForm.name,
          email: bookingForm.email,
          phone: bookingForm.phone,
        },
        checkIn: bookingForm.checkIn,
        checkOut: bookingForm.checkOut,
        guests: Number(bookingForm.guests),
      });
      setBookingForm((current) => ({
        ...initialBookingForm,
        roomId: rooms[0]?._id || '',
      }));
      setNotice('Booking created successfully.');
      setActivePage('Bookings');
      await loadData();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleCancelBooking(id) {
    setError('');
    setNotice('');
    try {
      await api.cancelBooking(id);
      setNotice('Booking cancelled.');
      await loadData();
    } catch (cancelError) {
      setError(cancelError.message);
    }
  }

  const navItems = [
    { label: 'Overview', icon: 'overview' },
    { label: 'Rooms', icon: 'rooms' },
    { label: 'Bookings', icon: 'bookings' },
    { label: 'Customers', icon: 'customers' },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark">O</div>
          <div className="brand-copy"><strong>The Olive House</strong><span>BOUTIQUE HOTEL</span></div>
        </div>
        <div className="side-label">MANAGE PROPERTY</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              className={`nav-link ${activePage === item.label ? 'active' : ''}`}
              key={item.label}
              onClick={() => { setActivePage(item.label); setError(''); setNotice(''); }}
            >
              <span className="nav-icon"><Icon name={item.icon} /></span><span>{item.label}</span>
              {activePage === item.label && <span className="nav-active-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-card">
          <div className="sidebar-card-icon"><Icon name="sparkle" size={18} /></div>
          <p>Thoughtful stays.<br/>Seamless operations.</p>
          <span>Your property, at a glance.</span>
        </div>
        <div className="sidebar-bottom">
          <div className="profile-avatar">SD</div>
          <div className="profile-copy"><strong>Hotel Admin</strong><span>Property owner</span></div>
          <span className="profile-dots">•••</span>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>THE OLIVE HOUSE</span><b>/</b><strong>{activePage}</strong></div>
          <div className="topbar-right"><span className="property-status"><i /> Property workspace</span><div className="top-avatar">SD</div></div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">YOUR PROPERTY · {activePage.toUpperCase()}</p>
              <h1>{activePage === 'Overview' ? 'Good day, Admin.' : activePage}</h1>
              <p className="page-subtitle">
                {activePage === 'Overview' ? 'A clear view of your hotel, your guests and every stay.' : pageDescription(activePage)}
              </p>
            </div>
            <button className="button button-primary" onClick={() => { setActivePage('Bookings'); setError(''); setNotice(''); }}>
              <Icon name="plus" size={17} /> New booking
            </button>
          </div>

          {error && <div className="alert alert-error" role="alert">{error}</div>}
          {notice && <div className="alert alert-success" role="status"><Icon name="check" size={17}/>{notice}</div>}

          {loading ? (
            <div className="loading-panel"><span className="loading-spinner"/>Loading your property data…</div>
          ) : (
            <>
              {activePage === 'Overview' && (
                <>
                  <section className="welcome-banner">
                    <div className="welcome-copy">
                      <span className="banner-kicker"><Icon name="sparkle" size={15}/> A little more effortless, every day</span>
                      <h2>Hospitality starts<br/>with the details.</h2>
                      <p>Keep every room, reservation and guest experience in good hands.</p>
                      <button className="banner-link" onClick={() => setActivePage('Rooms')}>Explore your rooms <Icon name="arrow" size={16}/></button>
                    </div>
                    <div className="welcome-photo"><img src="/images/hotel-hero.jpg" alt="Warm, welcoming boutique hotel bedroom"/><span className="photo-caption">A place to feel at home</span></div>
                  </section>
                  <section className="stat-grid">
                    <StatCard label="Total rooms" value={rooms.length} foot="In your property" icon="rooms" />
                    <StatCard label="Confirmed bookings" value={confirmedBookings.length} foot="Upcoming and current" icon="bookings" />
                    <StatCard label="Occupied today" value={occupiedRoomCount} foot="Rooms in-house today" icon="bed" />
                    <StatCard label="Guest profiles" value={customers.length} foot="Saved customers" icon="customers" />
                  </section>
                  <div className="content-grid">
                    <section className="panel panel-large">
                      <div className="panel-heading"><div><span className="section-kicker">THE LATEST</span><h2>Recent reservations</h2><p>Your guests' upcoming and recent stays.</p></div><button className="text-button" onClick={() => setActivePage('Bookings')}>All bookings <Icon name="arrow" size={14}/></button></div>
                      <BookingTable bookings={bookings.slice(0, 5)} onCancel={handleCancelBooking} compact />
                    </section>
                    <section className="panel quick-panel">
                      <div className="panel-heading"><div><span className="section-kicker">SHORTCUTS</span><h2>Make it happen</h2><p>Common tasks, one click away.</p></div></div>
                      <button className="quick-action" onClick={() => { setActivePage('Bookings'); setNotice('Complete the booking form below to create a reservation.'); }}><span className="quick-icon sage"><Icon name="plus"/></span><span><strong>Create a booking</strong><small>Reserve a room for a guest</small></span><b><Icon name="arrow" size={16}/></b></button>
                      <button className="quick-action" onClick={() => { setActivePage('Rooms'); setShowRoomForm(true); }}><span className="quick-icon sand"><Icon name="rooms"/></span><span><strong>Add a room</strong><small>Grow your room inventory</small></span><b><Icon name="arrow" size={16}/></b></button>
                      <button className="quick-action" onClick={() => setActivePage('Customers')}><span className="quick-icon clay"><Icon name="customers"/></span><span><strong>View your guests</strong><small>See saved guest details</small></span><b><Icon name="arrow" size={16}/></b></button>
                    </section>
                  </div>
                  <section className="panel rooms-preview"><div className="panel-heading"><div><span className="section-kicker">YOUR SPACE</span><h2>Rooms at a glance</h2><p>A snapshot of the rooms you offer.</p></div><button className="text-button" onClick={() => setActivePage('Rooms')}>Manage rooms <Icon name="arrow" size={14}/></button></div><RoomGrid rooms={rooms.slice(0, 6)} /></section>
                </>
              )}

              {activePage === 'Rooms' && (
                <section className="panel page-panel">
                  <div className="panel-heading"><div><span className="section-kicker">ROOM INVENTORY</span><h2>Your rooms</h2><p>{rooms.length} rooms currently listed in your property.</p></div><button className="button button-primary" onClick={() => setShowRoomForm((value) => !value)}><Icon name="plus" size={16}/>{showRoomForm ? 'Close form' : 'Add a room'}</button></div>
                  {showRoomForm && <form className="form-panel" onSubmit={handleAddRoom}>
                    <h3>Add a room</h3>
                    <div className="form-grid">
                      <Field label="Room number"><input required value={roomForm.roomNumber} onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })} placeholder="e.g. 101" /></Field>
                      <Field label="Room type"><select value={roomForm.type} onChange={(e) => setRoomForm({ ...roomForm, type: e.target.value })}><option>Standard</option><option>Deluxe</option><option>Suite</option><option>Family</option></select></Field>
                      <Field label="Price per night (₹)"><input required type="number" min="0" value={roomForm.pricePerNight} onChange={(e) => setRoomForm({ ...roomForm, pricePerNight: e.target.value })} /></Field>
                      <Field label="Guest capacity"><input required type="number" min="1" max="10" value={roomForm.capacity} onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })} /></Field>
                      <Field label="Description"><input value={roomForm.description} onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })} placeholder="Optional details" /></Field>
                    </div>
                    <button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save room'}</button>
                  </form>}
                  <RoomGrid rooms={rooms} emptyText="No rooms added yet. Use Add a room to create your first listing." />
                </section>
              )}

              {activePage === 'Bookings' && (
                <div className="booking-layout">
                  <section className="panel booking-form-panel">
                    <div className="panel-heading"><div><span className="section-kicker">NEW RESERVATION</span><h2>Create a booking</h2><p>Enter the guest and stay details.</p></div></div>
                    {rooms.length === 0 ? <div className="empty-state">Add a room before creating a booking.</div> : <form onSubmit={handleBooking} className="stack-form">
                      <Field label="Select room"><select required value={bookingForm.roomId} onChange={(e) => setBookingForm({ ...bookingForm, roomId: e.target.value })}>{rooms.map((room) => <option key={room._id} value={room._id}>Room {room.roomNumber} · {room.type} · {money(room.pricePerNight)}/night</option>)}</select></Field>
                      <div className="form-grid two"><Field label="Guest name"><input required value={bookingForm.name} onChange={(e) => setBookingForm({ ...bookingForm, name: e.target.value })} placeholder="Full name" /></Field><Field label="Email address"><input required type="email" value={bookingForm.email} onChange={(e) => setBookingForm({ ...bookingForm, email: e.target.value })} placeholder="guest@email.com" /></Field></div>
                      <div className="form-grid two"><Field label="Phone number"><input required type="tel" value={bookingForm.phone} onChange={(e) => setBookingForm({ ...bookingForm, phone: e.target.value })} placeholder="Phone number" /></Field><Field label="Number of guests"><input required type="number" min="1" max={rooms.find((room) => room._id === bookingForm.roomId)?.capacity || 1} value={bookingForm.guests} onChange={(e) => setBookingForm({ ...bookingForm, guests: e.target.value })} /></Field></div>
                      <div className="form-grid two"><Field label="Check-in date"><input required type="date" min={new Date().toISOString().slice(0, 10)} value={bookingForm.checkIn} onChange={(e) => setBookingForm({ ...bookingForm, checkIn: e.target.value })} /></Field><Field label="Check-out date"><input required type="date" min={bookingForm.checkIn || new Date().toISOString().slice(0, 10)} value={bookingForm.checkOut} onChange={(e) => setBookingForm({ ...bookingForm, checkOut: e.target.value })} /></Field></div>
                      <p className="helper-text"><Icon name="check" size={15}/> The server checks for overlapping bookings before saving this reservation.</p>
                      <button className="button button-primary full-width" disabled={saving}>{saving ? 'Checking availability…' : 'Confirm booking'}</button>
                    </form>}
                  </section>
                  <section className="panel booking-list-panel"><div className="panel-heading"><div><span className="section-kicker">RESERVATION OVERVIEW</span><h2>All bookings</h2><p>{bookings.length} reservations recorded.</p></div><span className="count-chip">{bookings.length} total</span></div><BookingTable bookings={bookings} onCancel={handleCancelBooking} /></section>
                </div>
              )}

              {activePage === 'Customers' && (
                <section className="panel page-panel"><div className="panel-heading"><div><span className="section-kicker">GUEST RELATIONSHIPS</span><h2>Customer directory</h2><p>{customers.length} saved guest profiles.</p></div><span className="count-chip">{customers.length} guests</span></div>
                  {customers.length === 0 ? <div className="empty-state">Customer profiles will appear here after the first booking.</div> : <div className="table-wrap"><table><thead><tr><th>Customer</th><th>Email address</th><th>Phone</th><th>Added</th></tr></thead><tbody>{customers.map((customer) => <tr key={customer._id}><td><div className="guest-cell"><span className="guest-avatar">{customer.name?.slice(0, 1).toUpperCase()}</span><strong>{customer.name}</strong></div></td><td>{customer.email}</td><td>{customer.phone}</td><td>{formatDate(customer.createdAt)}</td></tr>)}</tbody></table></div>}
                </section>
              )}
            </>
          )}
          <footer className="footer-note"><span className="footer-mark">O</span> The Olive House <i>·</i> Hospitality, thoughtfully managed.</footer>
        </div>
      </main>
    </div>
  );
}

function pageDescription(page) {
  const descriptions = {
    Rooms: 'Manage your room types, rates and guest capacity.',
    Bookings: 'Keep every reservation organised from check-in to check-out.',
    Customers: 'Get to know the guests who choose your property.',
  };
  return descriptions[page] || 'Manage your hotel with confidence.';
}

function StatCard({ label, value, foot, icon }) {
  return <article className="stat-card"><div className="stat-topline"><span className="stat-icon"><Icon name={icon} size={20}/></span><span className="stat-accent"/></div><p>{label}</p><strong>{value}</strong><span>{foot}</span></article>;
}

function Field({ label, children }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}

function RoomGrid({ rooms, emptyText = 'No rooms to display.' }) {
  if (!rooms.length) return <div className="empty-state">{emptyText}</div>;
  return <div className="room-grid">{rooms.map((room, index) => {
    const type = (room.type || '').toLowerCase();
    const image = type.includes('suite') || type.includes('deluxe') ? roomImages[1] : type.includes('family') ? roomImages[2] : roomImages[0];
    return <article className="room-card" key={room._id}>
      <div className="room-image-wrap"><img src={image} alt={`${room.type} hotel room`} className="room-image"/><span className="room-number">ROOM {room.roomNumber}</span><span className="room-image-shade"/></div>
      <div className="room-info"><div><strong>{room.type}</strong><span><Icon name="users" size={13}/> Up to {room.capacity} guests</span></div><strong className="room-price">{money(room.pricePerNight)}<small> / night</small></strong></div>
    </article>;
  })}</div>;
}

function BookingTable({ bookings, onCancel, compact = false }) {
  if (!bookings.length) return <div className="empty-state">No bookings yet. Create a booking to see it here.</div>;
  return <div className="table-wrap"><table><thead><tr><th>Guest</th><th>Room</th><th>Stay dates</th><th>Status</th>{!compact && <th>Action</th>}</tr></thead><tbody>{bookings.map((booking) => <tr key={booking._id}><td><div className="guest-cell"><span className="guest-avatar">{booking.customer?.name?.slice(0, 1).toUpperCase() || '?'}</span><div><strong>{booking.customer?.name || 'Guest'}</strong><small>{booking.customer?.email || ''}</small></div></div></td><td>#{booking.room?.roomNumber || '—'}<small className="cell-subtitle">{booking.room?.type || ''}</small></td><td>{formatDate(booking.checkIn)}<small className="cell-subtitle">to {formatDate(booking.checkOut)}</small></td><td><span className={`status-pill ${booking.status}`}>{booking.status}</span></td>{!compact && <td>{booking.status === 'confirmed' ? <button className="cancel-button" onClick={() => onCancel(booking._id)}>Cancel booking</button> : '—'}</td>}</tr>)}</tbody></table></div>;
}
