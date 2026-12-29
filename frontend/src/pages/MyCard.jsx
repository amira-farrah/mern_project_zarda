// MyCard.jsx: my member card (1:1, created with my account) and the change of my password
// why: a member sees his card number, completes his photo, phone and bio, and can change his password (S4 exercise)
import React, { useState, useEffect } from 'react'; // state and effect hooks
import api from '../services/api'; // my axios with the api url
import Avatar from '../components/Avatar'; // my round picture
export default function MyCard() {
  const [card, setCard] = useState(null); // my card from my api
  const [phone, setPhone] = useState(''); // controlled inputs of the card
  const [bio, setBio] = useState('');
  const [photo, setPhoto] = useState(''); // the link of my photo
  const [oldPassword, setOldPassword] = useState(''); // controlled inputs of the password
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState(''); // green message
  const [erreur, setErreur] = useState(''); // red message
  useEffect(() => {
    async function fetchCard() {
      try {
        const res = await api.get('/cards/me'); // protected, the interceptor adds my token
        setCard(res.data);
        setPhone(res.data.phone || ''); // fill the form with what is already saved
        setBio(res.data.bio || '');
        setPhoto(res.data.photo || '');
      } catch {
        setErreur('Cannot load your card');
      }
    }
    fetchCard();
  }, []);
  const handleCard = async (e) => {
    e.preventDefault(); // no page reload
    try {
      setErreur('');
      setMessage('');
      const res = await api.put('/cards/me', { phone, bio, photo }); // my api checks the 8 digits
      setCard({ ...card, phone: res.data.phone, bio: res.data.bio, photo: res.data.photo }); // keep the member inside, change only what I can change
      setMessage('Card updated');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Cannot update the card');
    }
  };
  const handlePassword = async (e) => {
    e.preventDefault();
    try {
      setErreur('');
      setMessage('');
      const res = await api.put('/auth/update-password', { oldPassword, newPassword }); // my route of 9d
      setMessage(res.data.message); // Password updated successfully
      setOldPassword(''); // empty the 2 fields
      setNewPassword('');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Cannot change the password');
    }
  };
  if (!card && !erreur) {
    return <p>Loading your card...</p>;
  }
  return (
    <div style={{ maxWidth: '520px', margin: '0 auto' }}>
      {message && <p style={{ color: '#1e7b34' }}>{message}</p>}
      {erreur && <div className="error">{erreur}</div>}
      {card && (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
            <Avatar name={card.member?.name} photo={photo} size={80} />
            <div>
              <h2>My member card</h2>
              <p><strong>{card.cardNumber}</strong></p>
            </div>
          </div>
          <p>{card.member?.name}, {card.member?.email}</p>
          <p>Role: {card.member?.role}</p>
          <p>Member since {new Date(card.joinDate).toLocaleDateString('en-GB', { dateStyle: 'long' })}</p>
          <form onSubmit={handleCard}>
            <label>Photo link</label>
            <input type="text" placeholder="https://..." value={photo} onChange={(e) => setPhoto(e.target.value)} />
            <label>Phone (8 digits)</label>
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <label>Bio</label>
            <textarea rows="3" maxLength="200" value={bio} onChange={(e) => setBio(e.target.value)} />
            <small>{bio.length}/200</small>
            <button type="submit" className="btn">Save my card</button>
          </form>
        </div>
      )}
      <div className="card">
        <h3>Change my password</h3>
        <form onSubmit={handlePassword}>
          <label>Old password</label>
          <input type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required />
          <label>New password (6 characters at least)</label>
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          <button type="submit" className="btn">Change my password</button>
        </form>
      </div>
    </div>
  );
}