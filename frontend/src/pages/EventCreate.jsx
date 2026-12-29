// EventCreate.jsx: the form to propose a new event (only for a logged member)
// why: like ArticleCreate in S7 with api.post then navigate, and the route is guarded by ProtectedRoute (S8)
import React, { useState } from 'react'; // the state hook
import { useNavigate } from 'react-router-dom'; // redirect after the creation
import api from '../services/api'; // my axios with the api url
export default function EventCreate() {
  const [title, setTitle] = useState(''); // one useState per input (controlled form)
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState(20); // 20 places by default
  const [image, setImage] = useState(''); // link of the picture of the event
  const [erreur, setErreur] = useState(''); // message from my api (date in the past...)
  const navigate = useNavigate(); // to go to my events after
  const handleSubmit = async (e) => {
    e.preventDefault(); // no page reload
    if (!title.trim() || !description.trim()) {
      setErreur('Title and description are required'); // same check as the prof, before calling the api
      return;
    }
    try {
      setErreur('');
      await api.post('/events', { title, description, date, location, capacity: Number(capacity), image }); // the input gives text, the model wants a number
      navigate('/my-events'); // there I see if it is pending or approved
    } catch (err) {
      setErreur(err.response?.data?.message || 'Cannot create the event');
    }
  };
  return (
    <div className="card" style={{ maxWidth: '520px', margin: '0 auto' }}>
      <h2>Propose an event</h2>
      <p>An admin checks it before it is public.</p>
      {erreur && <div className="error">{erreur}</div>}
      <form onSubmit={handleSubmit}>
        <label>Title</label>
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <label>Description</label>
        <textarea rows="4" value={description} onChange={(e) => setDescription(e.target.value)} required />
        <label>Date and hour</label>
        <input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} required />
        <label>Place</label>
        <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} />
        <label>Number of places</label>
        <input type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} required />
        <label>Picture link</label>
        <input type="text" placeholder="https://..." value={image} onChange={(e) => setImage(e.target.value)} />
        <button type="submit" className="btn">Send my event</button>
      </form>
    </div>
  );
}