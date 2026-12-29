// EventDetail.jsx: the page of one event, with its participants, the join or leave button, the workshops and the reviews
// why: useParams reads the id in the url (S7), and the button is shown only to a logged member (S8 challenge 1)
import React, { useState, useEffect } from 'react'; // state and effect hooks
import { useParams, Link } from 'react-router-dom'; // the id of the url, and links
import { useSelector } from 'react-redux'; // to know who is logged in
import api from '../services/api'; // my axios with the api url
import WorkshopList from '../components/WorkshopList'; // the workshops of this event
import ReviewSection from '../components/ReviewSection'; // the reviews of this event
export default function EventDetail() {
  const { id } = useParams(); // /events/6b2b... gives the id of the event
  const user = useSelector((state) => state.auth.user); // null if nobody is logged in
  const [event, setEvent] = useState(null); // the event from my api
  const [loading, setLoading] = useState(true); // true until the api answers
  const [message, setMessage] = useState(''); // green message after join or leave
  const [erreur, setErreur] = useState(''); // red message from my api (full, over...)
  const [refresh, setRefresh] = useState(0); // +1 after join or leave, so useEffect loads the event again
  useEffect(() => {
    async function fetchOne() {
      try {
        const res = await api.get(`/events/${id}`); // the event with the names of the participants (populate)
        setEvent(res.data);
      } catch {
        setEvent(null); // 404 or bad id
      } finally {
        setLoading(false);
      }
    }
    fetchOne();
  }, [id, refresh]); // again when the id or refresh changes
  const handleAction = async (action) => { // action = 'join' or 'leave', the same function for the 2 buttons
    try {
      setErreur('');
      setMessage('');
      const res = await api.post(`/events/${id}/${action}`); // protected route, the interceptor adds my token
      setMessage(res.data.message + ' (' + res.data.places + ')'); // ex: You joined Beach day (3/20)
      setRefresh(refresh + 1); // load the new list of participants
    } catch (err) {
      setErreur(err.response?.data?.message || 'Something went wrong');
    }
  };
  if (loading) {
    return <p>Loading...</p>;
  }
  if (!event) {
    return <p>Event not found. <Link to="/events">Back to the events</Link></p>;
  }
  const joined = user && event.participants.some((p) => p._id === user._id); // am I already in the list?
  const full = event.participants.length >= event.capacity; // no place left
  const canManage = user && (event.createdBy?._id === user._id || user.role !== 'MEMBER'); // the owner of the event or an admin
  return (
    <div className="card">
      <h2>{event.title}</h2>
      <p>{new Date(event.date).toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'short' })}</p>
      {event.location && <p>Place: {event.location}</p>}
      <p>{event.description}</p>
      <p>Proposed by {event.createdBy?.name}</p>
      <h3>Participants ({event.participants.length}/{event.capacity})</h3>
      {event.participants.length === 0 && <p>Nobody yet, be the first one.</p>}
      <ul>
        {event.participants.map((p) => (
          <li key={p._id}>{p.name}</li>
        ))}
      </ul>
      {message && <p style={{ color: '#1e7b34' }}>{message}</p>}
      {erreur && <div className="error">{erreur}</div>}
      {!user && <p><Link to="/login">Login</Link> to join this event.</p>}
      {user && joined && <button className="btn" onClick={() => handleAction('leave')}>Leave the event</button>}
      {user && !joined && (
        <button className="btn" onClick={() => handleAction('join')} disabled={full}>
          {full ? 'Event is full' : 'Join the event'}
        </button>
      )}
      <WorkshopList eventId={id} canManage={canManage} />
      <ReviewSection eventId={id} joined={joined} eventDate={event.date} />
      <p><Link to="/events">Back to the events</Link></p>
    </div>
  );
}