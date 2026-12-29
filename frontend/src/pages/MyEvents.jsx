// MyEvents.jsx: the events I proposed, with their status, and I can delete them
// why: a member must see if the admin approved or rejected his event (my route /api/events/mine)
import React, { useState, useEffect } from 'react'; // state and effect hooks
import { Link } from 'react-router-dom'; // links to the events
import api from '../services/api'; // my axios with the api url
const statusColor = { pending: '#c77700', approved: '#1e7b34', rejected: '#e70013' }; // one color for each status
export default function MyEvents() {
  const [events, setEvents] = useState([]); // my events
  const [loading, setLoading] = useState(true); // true until the api answers
  const [erreur, setErreur] = useState(''); // message from my api
  useEffect(() => {
    async function fetchMine() {
      try {
        const res = await api.get('/events/mine'); // protected, the interceptor adds my token
        setEvents(res.data);
      } catch {
        setErreur('Cannot load your events');
      } finally {
        setLoading(false);
      }
    }
    fetchMine();
  }, []);
  const handleDelete = async (eventId) => {
    if (!window.confirm('Delete this event?')) {
      return; // I clicked cancel
    }
    try {
      setErreur('');
      await api.delete(`/events/${eventId}`); // owner or admin only (checked in my api)
      setEvents(events.filter((e) => e._id !== eventId)); // remove it from the page without loading again
    } catch (err) {
      setErreur(err.response?.data?.message || 'Cannot delete the event'); // ex: the event has workshops
    }
  };
  if (loading) {
    return <p>Loading your events...</p>;
  }
  return (
    <div>
      <h2>My events</h2>
      <p><Link to="/new-event">Propose a new event</Link></p>
      {erreur && <div className="error">{erreur}</div>}
      {events.length === 0 && <p>You did not propose any event yet.</p>}
      {events.map((event) => (
        <div className="card" key={event._id}>
          <h3>{event.title}</h3>
          <p>{new Date(event.date).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</p>
          <p>Status: <strong style={{ color: statusColor[event.status] }}>{event.status}</strong></p>
          {event.status === 'approved' && <p><Link to={`/events/${event._id}`}>See the public page</Link></p>}
          <button className="btn" onClick={() => handleDelete(event._id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}