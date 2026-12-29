// ReviewSection.jsx: the reviews of one event, with the average and the form to give my opinion
// why: everybody can read the reviews, but only a member who joined the event can write one (checked in my api too)
import React, { useState, useEffect } from 'react'; // state and effect hooks
import { useSelector } from 'react-redux'; // to know who is logged in
import api from '../services/api'; // my axios with the api url
export default function ReviewSection({ eventId, joined, eventDate }) { // joined = true if I am in the participants, eventDate = the day of the event
  const user = useSelector((state) => state.auth.user); // null if nobody is logged in
  const [data, setData] = useState({ count: 0, average: 0, reviews: [] }); // the answer of my api
  const [rating, setRating] = useState(5); // 5 by default
  const [comment, setComment] = useState('');
  const [erreur, setErreur] = useState('');
  const [refresh, setRefresh] = useState(0); // +1 after a new review or a delete
  useEffect(() => {
    async function fetchReviews() {
      try {
        const res = await api.get(`/reviews/event/${eventId}`); // public route, gives count, average and reviews
        setData(res.data);
      } catch {
        setData({ count: 0, average: 0, reviews: [] });
      }
    }
    fetchReviews();
  }, [eventId, refresh]);
  const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n); // 4 gives ★★★★☆
  const already = user && data.reviews.some((r) => r.member?._id === user._id); // did I already write one?
  const isOver = new Date(eventDate) < new Date(); // we can only give an opinion on an event that already happened
  const handleSubmit = async (e) => {
    e.preventDefault(); // no page reload
    try {
      setErreur('');
      await api.post('/reviews', { event: eventId, rating: Number(rating), comment }); // member comes from my token in the api
      setComment('');
      setRefresh(refresh + 1);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Cannot send the review');
    }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) {
      return;
    }
    try {
      await api.delete(`/reviews/${id}`); // the writer or an admin
      setRefresh(refresh + 1);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Cannot delete the review');
    }
  };
  return (
    <div>
      <h3>Reviews ({data.count}){data.count > 0 && ', average ' + data.average + '/5'}</h3>
      {data.count === 0 && <p>No review yet.</p>}
      {data.reviews.map((r) => (
        <div key={r._id} style={{ borderTop: '1px solid #eee', padding: '8px 0' }}>
          <strong>{r.member?.name}</strong> <span style={{ color: '#e70013' }}>{stars(r.rating)}</span>
          {r.comment && <p>{r.comment}</p>}
          {user && (r.member?._id === user._id || user.role !== 'MEMBER') && (
            <button className="btn" onClick={() => handleDelete(r._id)}>Delete</button>
          )}
        </div>
      ))}
      {erreur && <div className="error">{erreur}</div>}
      {user && joined && !already && isOver && (
        <form onSubmit={handleSubmit}>
          <label>My rating</label>
          <select value={rating} onChange={(e) => setRating(e.target.value)}>
            <option value="5">5, excellent</option>
            <option value="4">4, very good</option>
            <option value="3">3, good</option>
            <option value="2">2, not so good</option>
            <option value="1">1, bad</option>
          </select>
          <label>My comment</label>
          <textarea rows="3" value={comment} onChange={(e) => setComment(e.target.value)} />
          <button type="submit" className="btn">Send my review</button>
        </form>
      )}
      {user && joined && !isOver && <p>Reviews open after the event, come back after it to say how it was.</p>}
      {user && !joined && <p>Join the event to give your review.</p>}
    </div>
  );
}