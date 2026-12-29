// AdminEvents.jsx: the events waiting for a decision, the admin approves or rejects them
// why: a member's event is pending at the start, it becomes public only after this page (my route /api/events/pending)
import React, { useState, useEffect } from 'react'; // state and effect hooks
import { Link } from 'react-router-dom'; // link to the other admin page
import api from '../services/api'; // my axios with the api url
export default function AdminEvents() {
  const [events, setEvents] = useState([]); // the pending events
  const [loading, setLoading] = useState(true); // true until the api answers
  const [message, setMessage] = useState(''); // green message after a decision
  const [erreur, setErreur] = useState(''); // red message from my api
  useEffect(() => {
    async function fetchPending() {
      try {
        const res = await api.get('/events/pending'); // ADMIN and SUPER_ADMIN only
        setEvents(res.data);
      } catch {
        setErreur('Cannot load the pending events');
      } finally {
        setLoading(false);
      }
    }
    fetchPending();
  }, []);
  const decide = async (id, status) => { // status = 'approved' or 'rejected', one function for the 2 buttons
    try {
      setErreur('');
      const res = await api.put(`/events/${id}/status`, { status }); // my changeEventStatus
      setMessage(res.data.message); // ex: Event approved
      setEvents(events.filter((e) => e._id !== id)); // it is not pending anymore, so it leaves the list
    } catch (err) {
      setErreur(err.response?.data?.message || 'Cannot change the status');
    }
  };
  if (loading) {
    return <p>Loading the pending events...</p>;
  }
  return (
    <div>
      <h2>Admin: events to check</h2>
      <p><Link to="/admin/members">Go to the members</Link></p>
      {message && <p style={{ color: '#1e7b34' }}>{message}</p>}
      {erreur && <div className="error">{erreur}</div>}
      {events.length === 0 && <p>No event is waiting, everything is checked.</p>}
      {events.map((event) => (
        <div className="card" key={event._id}>
          <h3>{event.title}</h3>
          <p>{new Date(event.date).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}{event.location && ', ' + event.location}</p>
          <p>{event.description}</p>
          <p>Proposed by {event.createdBy?.name} ({event.createdBy?.email}), {event.capacity} places</p>
          <button className="btn" onClick={() => decide(event._id, 'approved')}>Approve</button>
          <button className="btn" style={{ marginLeft: '10px', background: '#e70013' }} onClick={() => decide(event._id, 'rejected')}>Reject</button>
        </div>
      ))}
    </div>
  );
}