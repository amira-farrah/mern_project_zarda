// WorkshopList.jsx: the workshops of one event, shown inside the page of the event
// why: a workshop belongs to one event (1:N), so the component only needs the id of the event with props
import React, { useState, useEffect } from 'react'; // state and effect hooks
import api from '../services/api'; // my axios with the api url
export default function WorkshopList({ eventId, canManage }) { // canManage = true for the owner of the event or an admin
  const [workshops, setWorkshops] = useState([]); // the workshops from my api
  const [title, setTitle] = useState(''); // the small form to add a workshop
  const [date, setDate] = useState('');
  const [capacity, setCapacity] = useState(10);
  const [erreur, setErreur] = useState('');
  const [refresh, setRefresh] = useState(0); // +1 after add or delete, so the list is loaded again
  useEffect(() => {
    async function fetchWorkshops() {
      try {
        const res = await api.get(`/workshops/event/${eventId}`); // public route
        setWorkshops(res.data);
      } catch {
        setWorkshops([]);
      }
    }
    fetchWorkshops();
  }, [eventId, refresh]);
  const handleAdd = async (e) => {
    e.preventDefault(); // no page reload
    try {
      setErreur('');
      await api.post('/workshops', { event: eventId, title, date, capacity: Number(capacity) }); // my api checks the owner
      setTitle(''); // empty the form for the next one
      setDate('');
      setRefresh(refresh + 1);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Cannot add the workshop');
    }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this workshop?')) {
      return;
    }
    try {
      await api.delete(`/workshops/${id}`);
      setRefresh(refresh + 1);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Cannot delete the workshop');
    }
  };
  return (
    <div>
      <h3>Workshops ({workshops.length})</h3>
      {workshops.length === 0 && <p>No workshop for this event yet.</p>}
      <ul>
        {workshops.map((w) => (
          <li key={w._id}>
            {w.title}, {new Date(w.date).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
            {w.capacity && ', ' + w.capacity + ' places'}
            {canManage && <button className="btn" style={{ marginLeft: '10px' }} onClick={() => handleDelete(w._id)}>Delete</button>}
          </li>
        ))}
      </ul>
      {erreur && <div className="error">{erreur}</div>}
      {canManage && (
        <form onSubmit={handleAdd}>
          <label>New workshop</label>
          <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} required />
          <input type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
          <button type="submit" className="btn">Add the workshop</button>
        </form>
      )}
    </div>
  );
}