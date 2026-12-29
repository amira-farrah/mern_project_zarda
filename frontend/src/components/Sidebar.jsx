// Sidebar.jsx: the menu on the left of every page, with my profile at the bottom, like the student space of polysys
// why: it replaces the Navbar, NavLink still changes the page without reloading (S7) and Redux says who is logged (S8)
import React, { useState, useEffect } from 'react'; // state and effect hooks
import { NavLink, useNavigate } from 'react-router-dom'; // links and redirect
import { useSelector, useDispatch } from 'react-redux'; // read and change the store
import { logout } from '../redux/authSlice'; // the logout action
import api from '../services/api'; // my axios, to get the photo of my card
import Avatar from './Avatar'; // the round picture
export default function Sidebar() {
  const user = useSelector((state) => state.auth.user); // null if nobody is logged in
  const dispatch = useDispatch(); // to send actions to the store
  const navigate = useNavigate(); // to go to the login after the logout
  const [photo, setPhoto] = useState(''); // the photo saved in my card
  useEffect(() => {
    async function fetchPhoto() {
      if (!user) {
        setPhoto(''); // a visitor has no photo
        return;
      }
      try {
        const res = await api.get('/cards/me'); // my card, the interceptor adds my token
        setPhoto(res.data.photo || ''); // empty if I did not put one
      } catch {
        setPhoto('');
      }
    }
    fetchPhoto();
  }, [user]); // again when I log in or out
  const linkClass = ({ isActive }) => (isActive ? 'side-link active' : 'side-link'); // the page I am on is highlighted
  return (
    <aside className="sidebar">
      <div className="logo">Zar<span>da</span></div>
      <div className="tile-line"></div>
      <nav className="side-menu">
        <p className="side-title">MAIN</p>
        <NavLink to="/" end className={linkClass}>Home</NavLink>
        <NavLink to="/events" className={linkClass}>Events</NavLink>
        {user && (
          <>{/* links only for a logged member */}
            <NavLink to="/members" className={linkClass}>Members</NavLink>
            <NavLink to="/my-events" className={linkClass}>My events</NavLink>
            <NavLink to="/my-card" className={linkClass}>My card</NavLink>
          </>
        )}
        {user && user.role !== 'MEMBER' && (
          <>{/* links only for ADMIN and SUPER_ADMIN */}
            <p className="side-title">ADMIN</p>
            <NavLink to="/admin/events" className={linkClass}>Events to check</NavLink>
            <NavLink to="/admin/members" className={linkClass}>Manage members</NavLink>
          </>
        )}
        {!user && (
          <>{/* a visitor can only login or register */}
            <NavLink to="/login" className={linkClass}>Login</NavLink>
            <NavLink to="/register" className={linkClass}>Register</NavLink>
          </>
        )}
      </nav>
      {user && (
        <div className="profile-box">
          <Avatar name={user.name} photo={photo} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <strong>{user.name}</strong>
            <small>{user.email}</small>
          </div>
          <button className="logout" onClick={() => { dispatch(logout()); navigate('/login'); }}>Logout</button>
        </div>
      )}
    </aside>
  );
}