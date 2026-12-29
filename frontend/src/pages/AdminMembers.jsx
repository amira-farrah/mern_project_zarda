// AdminMembers.jsx: the list of the members with their card, role and suspension, and the actions of the admins
// why: the roles are a hierarchy (MEMBER < ADMIN < SUPER_ADMIN), so I show a button only if I am higher, like isHigher in my api
import React, { useState, useEffect } from 'react'; // state and effect hooks
import { Link } from 'react-router-dom'; // link to the other admin page
import { useSelector } from 'react-redux'; // to know my role
import api from '../services/api'; // my axios with the api url
const rank = { MEMBER: 1, ADMIN: 2, SUPER_ADMIN: 3 }; // the same numbers as roleHelper.js in my backend
export default function AdminMembers() {
  const me = useSelector((state) => state.auth.user); // the admin who is logged in
  const [members, setMembers] = useState([]); // all the members
  const [cards, setCards] = useState([]); // all the cards, to show the card number of each member
  const [message, setMessage] = useState(''); // green message after an action
  const [erreur, setErreur] = useState(''); // red message from my api
  const [refresh, setRefresh] = useState(0); // +1 after each action, so the list is loaded again
  useEffect(() => {
    async function fetchAll() {
      try {
        const resMembers = await api.get('/members'); // ADMIN and SUPER_ADMIN only
        const resCards = await api.get('/cards'); // same, all the cards with populate
        setMembers(resMembers.data);
        setCards(resCards.data);
      } catch {
        setErreur('Cannot load the members');
      }
    }
    fetchAll();
  }, [refresh]);
  const run = async (request) => { // the same try/catch for every action, request is the axios call
    try {
      setErreur('');
      const res = await request;
      setMessage(res.data.message); // the message of my api, ex: Ines is now ADMIN
      setRefresh(refresh + 1);
    } catch (err) {
      setMessage('');
      setErreur(err.response?.data?.message || 'Action refused');
    }
  };
  const suspend = (m) => {
    const days = Number(window.prompt('Suspend ' + m.name + ' for how many days?', '3')); // a small question, no new form
    const reason = window.prompt('Why?');
    if (!days || !reason) {
      return; // cancel or empty, nothing is sent
    }
    run(api.put(`/members/${m._id}/suspend`, { days, reason }));
  };
  const remove = (m) => {
    if (!window.confirm('Delete ' + m.name + '? It works only if he has no activity in the club.')) {
      return;
    }
    run(api.delete(`/members/${m._id}`));
  };
  const cardOf = (id) => cards.find((c) => c.member?._id === id); // the card of this member (1:1)
  return (
    <div>
      <h2>Admin: members of the club ({members.length})</h2>
      <p><Link to="/admin/events">Go to the events to check</Link></p>
      {message && <p style={{ color: '#1e7b34' }}>{message}</p>}
      {erreur && <div className="error">{erreur}</div>}
      {members.map((m) => {
        const canAct = rank[me.role] > rank[m.role]; // I can act only on someone lower than me
        const suspended = m.isSuspended && new Date(m.suspendedUntil) > new Date(); // still suspended today
        return (
          <div className="card" key={m._id}>
            <h3>{m.name} {m._id === me._id && '(me)'}</h3>
            <p>{m.email}, card {cardOf(m._id)?.cardNumber || 'none'}</p>
            <p>Role: <strong>{m.role}</strong></p>
            {suspended && (
              <p style={{ color: '#e70013' }}>
                Suspended until {new Date(m.suspendedUntil).toLocaleDateString('en-GB')}, reason: {m.suspensionReason}
              </p>
            )}
            {canAct && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {me.role === 'SUPER_ADMIN' && m.role === 'MEMBER' && (
                  <button className="btn" onClick={() => run(api.put(`/members/${m._id}/role`, { role: 'ADMIN' }))}>Make admin</button>
                )}
                {me.role === 'SUPER_ADMIN' && m.role === 'ADMIN' && (
                  <button className="btn" onClick={() => run(api.put(`/members/${m._id}/role`, { role: 'MEMBER' }))}>Make member</button>
                )}
                {!suspended && <button className="btn" onClick={() => suspend(m)}>Suspend</button>}
                {suspended && <button className="btn" onClick={() => run(api.put(`/members/${m._id}/unsuspend`))}>End the suspension</button>}
                <button className="btn" style={{ background: '#e70013' }} onClick={() => remove(m)}>Delete</button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}