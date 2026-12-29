// Navbar.jsx: the menu at the top of every page
// why: NavLink changes the page without reloading (S7), and it shows Login or Logout from Redux (S8)
import React from 'react'; // React for JSX
import { NavLink, useNavigate } from 'react-router-dom'; // links and redirect
import { useSelector, useDispatch } from 'react-redux'; // read and change the store
import { logout } from '../redux/authSlice'; // the logout action
export default function Navbar() {
  const user = useSelector((state) => state.auth.user); // null if nobody is logged in
  const dispatch = useDispatch(); // to send actions to the store
  const navigate = useNavigate(); // to go to another page from code
  const linkClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link'); // the page I am on is highlighted
  return (
    <header style={{ backgroundColor: '#e70013', color: 'white', padding: '14px 0' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '1.4rem' }}>Zarda</h1>
        <nav style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/events" className={linkClass}>Events</NavLink>
          {user ? (
            <>{/* links only for a logged member */}
              <NavLink to="/my-events" className={linkClass}>My events</NavLink>
              <NavLink to="/my-card" className={linkClass}>My card</NavLink>
              {user.role !== 'MEMBER' && <NavLink to="/admin/events" className={linkClass}>Admin</NavLink>}
              <button className="btn" onClick={() => { dispatch(logout()); navigate('/login'); }}>
                Logout ({user.name})
              </button>
            </>
          ) : (
            <>{/* a fragment: 2 links side by side without an extra div */}
              <NavLink to="/login" className={linkClass}>Login</NavLink>
              <NavLink to="/register" className={linkClass}>Register</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}