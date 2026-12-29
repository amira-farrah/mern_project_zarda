// Register.jsx: the page where a new student joins the club
// why: my api gives back { token, user } after register, so I log the member in directly with loginSuccess (S8 challenge 3)
import React, { useState } from 'react'; // React and the state hook
import { useNavigate, Link } from 'react-router-dom'; // redirect from code, and a link to the login page
import { useDispatch } from 'react-redux'; // to send the action to the store
import api from '../services/api'; // my axios with the api url
import { loginSuccess } from '../redux/authSlice'; // the same action as the login
export default function Register() {
  const [name, setName] = useState(''); // controlled input for the name
  const [email, setEmail] = useState(''); // controlled input for the email
  const [password, setPassword] = useState(''); // controlled input for the password
  const [confirm, setConfirm] = useState(''); // the password a second time, to avoid a typo
  const [erreur, setErreur] = useState(''); // the message shown when something is wrong
  const [loading, setLoading] = useState(false); // true while we wait for the api
  const dispatch = useDispatch(); // to dispatch loginSuccess
  const navigate = useNavigate(); // to go home after the register
  const handleSubmit = async (e) => {
    e.preventDefault(); // no page reload when the form is sent
    if (password !== confirm) {
      setErreur('The two passwords are not the same'); // checked here, no need to call the api for this
      return;
    }
    try {
      setErreur(''); // clear the old message
      setLoading(true); // the button shows that we are waiting
      const res = await api.post('/auth/register', { name, email, password }); // my api hashes the password and makes the card
      dispatch(loginSuccess({ token: res.data.token, user: res.data.user })); // the new member is logged in directly
      navigate('/'); // back home with "Ahla w sahla" and the new name
    } catch (err) {
      setErreur(err.response?.data?.message || 'Registration failed'); // ex: email already used (409)
    } finally {
      setLoading(false); // the button is normal again
    }
  };
  return (
    <div className="card" style={{ maxWidth: '420px', margin: '0 auto' }}>
      <h2>Register</h2>
      <p>Join Zarda, your member card is created with your account.</p>
      {erreur && <div className="error">{erreur}</div>}
      <form onSubmit={handleSubmit}>
        <label>Name</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Password (6 characters at least)</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <label>Confirm password</label>
        <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        <button type="submit" className="btn" disabled={loading}>
          {loading ? 'Please wait...' : 'Register'}
        </button>
      </form>
      <p>Already a member? <Link to="/login">Login here</Link></p>
    </div>
  );
}