// Members.jsx: all the members of the club with their photo, their card number and since when they are members
// why: the club is a community, every logged member can see who is in it (my route /api/members/club, the cards with populate, no email and no phone)
import React, { useState, useEffect } from 'react'; // state and effect hooks
import api from '../services/api'; // my axios with the api url
import Avatar from '../components/Avatar'; // the round picture
const roleLabel = { ADMIN: 'Admin', SUPER_ADMIN: 'President' }; // the words shown for the high roles
export default function Members() {
  const [members, setMembers] = useState([]); // the members from my api
  const [loading, setLoading] = useState(true); // true until the api answers
  const [search, setSearch] = useState(''); // to find a member by his name
  useEffect(() => {
    async function fetchMembers() {
      try {
        const res = await api.get('/members/club'); // each card comes with its member (populate)
        setMembers(res.data);
      } catch {
        setMembers([]);
      } finally {
        setLoading(false);
      }
    }
    fetchMembers();
  }, []);
  const shown = members.filter((m) => m.member.name.toLowerCase().includes(search.toLowerCase())); // filter without a new request
  if (loading) {
    return <p>Loading the members...</p>;
  }
  return (
    <div>
      <h2>Our members ({members.length})</h2>
      <input type="text" placeholder="Search a member..." value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="grid">
        {shown.map((m) => (
          <div className="card member-card" key={m._id}>
            <Avatar name={m.member.name} photo={m.photo} size={72} />
            <h3>{m.member.name}</h3>
            {roleLabel[m.member.role] && <span className="pill" style={{ alignSelf: 'center' }}>{roleLabel[m.member.role]}</span>}
            <p className="muted">{m.cardNumber}</p>
            <p className="muted">Member since {new Date(m.joinDate).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</p>
          </div>
        ))}
      </div>
    </div>
  );
}