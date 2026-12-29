// Login.jsx: the page where a member signs in with his email and password
// why: it sends the login to my api, saves { token, user } in redux with loginSuccess, then goes back home (S8)
import React, { useState } from 'react'; // React and the state hook
import { useNavigate, Link } from 'react-router-dom'; // redirect from code, and a link to the register page
import { useDispatch } from 'react-redux'; // to send the action to the store
import api from '../services/api'; // my axios with the api url
import { loginSuccess } from '../redux/authSlice'; // the action that saves the session
export default function Login() {
  const [email, setEmail] = useState(''); // controlled input for the email
  const [password, setPassword] = useState(''); // controlled input for the password
  const [erreur, setErreur] = useState(''); // the message shown when the login fails
  const [loading, setLoading] = useState(false); // true while we wait for the api
  const dispatch = useDispatch(); // to dispatch loginSuccess
  const navigate = useNavigate(); // to go home after the login
  const handleSubmit = async (e) => {
    e.preventDefault(); // no page reload when the form is sent
    try {
      setErreur(''); // clear the old message
      setLoading(true); // the button shows that we are waiting
      const res = await api.post('/auth/login', { email, password }); // my api checks the password with bcrypt.compare
      dispatch(loginSuccess({ token: res.data.token, user: res.data.user })); // saved in redux and in localStorage
      navigate('/'); // back home, the navbar now shows my name
    } catch (err) {
      setErreur(err.response?.data?.message || 'Invalid credentials'); // the message sent by my api
    } finally {
      setLoading(false); // the button is normal again
    }
  };
  return (
    <div className="card" style={{ maxWidth: '420px', margin: '0 auto' }}>
      <h2>Login</h2>
      <p>Sign in with your Zarda account.</p>
      {erreur && <div className="error">{erreur}</div>}
      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="btn" disabled={loading}>
          {loading ? 'Please wait...' : 'Login'}
        </button>
      </form>
      <p>No account yet? <Link to="/register">Register here</Link></p>
    </div>
  );
}